import { setAtlasVoiceLevel } from './AtlasOrb';

/**
 * Atlas's voice: speaks an answer sentence by sentence while it streams in.
 *
 * Phones (iOS above all) only let a page play sound that a tap started. So there is ONE audio element for the
 * whole visit, "unlocked" by a silent clip on the visitor's tap (opening Atlas, sending a message, the voice
 * button). Later clips play through that same element, so the second and tenth answer speak like the first.
 *
 * The answer is cut at sentence ends: the first sentence goes out on its own so the voice starts quickly, later
 * ones are grouped into larger pieces so an answer costs a few speech requests, not one per sentence.
 * Pieces are fetched ahead in parallel and played strictly in order.
 *
 * The orb's loudness comes from the decoded clip (no Web Audio routing of the element, which can mute the sound
 * on iPhones when the audio context is suspended).
 */

const TTS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`;
const FIRST_PIECE = 30;   // characters: the first piece is just the first sentence (or two very short ones)
const LATER_PIECE = 220;  // later pieces gather sentences up to about this size
const MAX_PIECE = 1800;   // the speech service takes up to 2000 characters

/** A tiny silent WAV, built here so no file is needed. Playing it inside a tap unlocks the element. */
const silentWav = (() => {
  const samples = 800;
  const bytes = new Uint8Array(44 + samples * 2);
  const v = new DataView(bytes.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + samples * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, samples * 2, true);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return `data:audio/wav;base64,${btoa(bin)}`;
})();

/** What the voice should read: no links, markdown symbols or Atlas's hidden commands. */
export const speakable = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\((?:[^)]*)\)/g, '$1') // [label](url) -> label
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^\s*[-*•]\s+/gm, '')                 // list bullets
    .replace(/[#*_`~>|[\]]/g, '')
    .replace(/[ \t]+/g, ' ');

/** The index just after the last sentence end in `text` (a . ! ? … followed by a space, or a line break), or -1. */
const lastSentenceEnd = (text: string) => {
  let end = -1;
  for (const m of text.matchAll(/[.!?…](?=["')\]]?\s)["')\]]?|\n/g)) end = (m.index ?? 0) + m[0].length;
  return end;
};

type Piece = { audio: Promise<{ url: string; levels: Float32Array | null } | null> };

export type AtlasVoice = ReturnType<typeof createAtlasVoice>;

export function createAtlasVoice(onSpeaking: (speaking: boolean) => void) {
  let el: HTMLAudioElement | null = null;
  let queue: Piece[] = [];
  let playing = false;
  let generation = 0;
  let aborters: AbortController[] = [];
  let urls: string[] = [];
  // Streaming state for the current answer.
  let taken = 0;      // characters of the cleaned answer already sent to be spoken
  let pieces = 0;
  let speaking = false;
  let levels: Float32Array | null = null;
  let raf = 0;

  const setSpeaking = (s: boolean) => { if (s !== speaking) { speaking = s; onSpeaking(s); } };
  const element = () => {
    if (!el) {
      el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      el.addEventListener('ended', () => { playing = false; void next(); });
      el.addEventListener('error', () => { if (el?.src.startsWith('blob:')) { playing = false; void next(); } });
    }
    return el;
  };

  /** Call from inside a tap. Harmless to call often; it never cuts off a clip that is playing. */
  const unlock = () => {
    try {
      const a = element();
      if (playing) return;
      a.src = silentWav;
      a.volume = 0;
      const p = a.play();
      p?.then(() => { if (!playing) a.pause(); a.volume = 1; }).catch(() => { a.volume = 1; });
    } catch { /* nothing to unlock */ }
  };

  const decodeLevels = async (buf: ArrayBuffer): Promise<Float32Array | null> => {
    try {
      const Offline = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
      if (!Offline) return null;
      const ctx = new Offline(1, 1, 44100);
      const audio = await ctx.decodeAudioData(buf);
      const data = audio.getChannelData(0);
      const step = Math.round(audio.sampleRate / 30); // 30 readings a second
      const out = new Float32Array(Math.ceil(data.length / step));
      for (let i = 0; i < out.length; i++) {
        let sum = 0;
        const end = Math.min(data.length, (i + 1) * step);
        for (let j = i * step; j < end; j++) sum += data[j] * data[j];
        out[i] = Math.min(1, Math.sqrt(sum / Math.max(1, end - i * step)) * 3.2);
      }
      return out;
    } catch { return null; }
  };

  const fetchPiece = (text: string, gen: number): Piece => {
    const ctrl = new AbortController();
    aborters.push(ctrl);
    const audio = (async () => {
      try {
        const res = await fetch(TTS_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
          body: JSON.stringify({ text }),
          signal: ctrl.signal,
        });
        if (!res.ok) return null;
        const { audioContent } = await res.json() as { audioContent?: string };
        if (!audioContent || gen !== generation) return null;
        const bin = atob(audioContent);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        urls.push(url);
        return { url, levels: await decodeLevels(bytes.buffer.slice(0)) };
      } catch { return null; }
    })();
    return { audio };
  };

  const meter = () => {
    cancelAnimationFrame(raf);
    const tick = () => {
      if (!el || !playing) { setAtlasVoiceLevel(0); return; }
      const i = Math.floor(el.currentTime * 30);
      setAtlasVoiceLevel(levels ? levels[Math.min(levels.length - 1, i)] ?? 0 : 0.35 + 0.25 * Math.sin(performance.now() / 120));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  let streamDone = true;
  const next = async () => {
    if (playing) return;
    const piece = queue.shift();
    if (!piece) {
      setAtlasVoiceLevel(0);
      if (streamDone) setSpeaking(false);
      return;
    }
    playing = true; // hold the slot while this piece downloads
    setSpeaking(true);
    const gen = generation;
    const clip = await piece.audio;
    if (gen !== generation) return;
    if (!clip) { playing = false; void next(); return; }
    const a = element();
    levels = clip.levels;
    a.volume = 1;
    a.src = clip.url;
    try {
      await a.play();
      meter();
    } catch {
      // Blocked (no tap has unlocked sound yet) or failed: skip quietly.
      playing = false;
      queue = [];
      setAtlasVoiceLevel(0);
      setSpeaking(false);
    }
  };

  const enqueue = (text: string) => {
    const t = text.trim();
    if (!/[\p{L}\p{N}]/u.test(t)) return;
    for (let i = 0; i < t.length; i += MAX_PIECE) queue.push(fetchPiece(t.slice(i, i + MAX_PIECE), generation));
    pieces++;
    void next();
  };

  /** Stop talking and forget the current answer. */
  const stop = () => {
    generation++;
    aborters.forEach(a => a.abort());
    aborters = [];
    queue = [];
    playing = false;
    streamDone = true;
    taken = 0;
    pieces = 0;
    cancelAnimationFrame(raf);
    if (el && !el.paused) el.pause();
    urls.forEach(u => URL.revokeObjectURL(u));
    urls = [];
    setAtlasVoiceLevel(0);
    setSpeaking(false);
  };

  /** Start a new answer. */
  const begin = () => { stop(); streamDone = false; };

  /** Feed the answer so far (already cleaned of hidden commands). Speaks every finished sentence not yet spoken. */
  const update = (answerSoFar: string) => {
    const text = speakable(answerSoFar);
    if (text.length <= taken) return;
    const rest = text.slice(taken);
    const end = lastSentenceEnd(rest);
    if (end <= 0) return;
    const min = pieces === 0 ? FIRST_PIECE : LATER_PIECE;
    if (end < min && rest.length < MAX_PIECE) return;
    enqueue(rest.slice(0, end));
    taken += end;
  };

  /** The answer has finished streaming: speak whatever is left. */
  const finish = (answer: string) => {
    const text = speakable(answer);
    if (text.length > taken) enqueue(text.slice(taken));
    taken = text.length;
    streamDone = true;
    if (!playing && !queue.length) setSpeaking(false);
  };

  return { unlock, begin, update, finish, stop, isSpeaking: () => speaking };
}
