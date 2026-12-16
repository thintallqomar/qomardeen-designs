/*
 * Ported from the Westeros Trivia app (apps/app/src/components/feel.ts): the game's own sound cues. Short cues are
 * synthesised with Web Audio; the dragon's roar and three other big moments are the app's small sound files.
 * Haptics are left out. Nothing plays until the visitor answers in the demo, and the demo has a sound switch.
 */
const WEB = typeof window !== 'undefined';

let soundOn = true;
export function setSound(on: boolean) { soundOn = on; }

export type SoundKind = 'tap' | 'correct' | 'wrong' | 'tick' | 'fanfare' | 'whoosh' | 'streak' | 'impact' | 'strike' | 'crackle' | 'ignite' | 'seal' | 'crack' | 'frost' | 'pour' | 'anvil' | 'roar'
  | SampleKind;
/** Sounds played from files in public/sounds, each with the synthesised cue that stands in until it has loaded. */
export type SampleKind = 'sword' | 'shatter' | 'raven' | 'dragon';
const SAMPLES: Record<SampleKind, { file: string; fallback: SoundKind | null; gain: number }> = {
  sword: { file: 'sword', fallback: 'strike', gain: 0.9 },
  shatter: { file: 'shatter', fallback: 'crack', gain: 0.85 },
  raven: { file: 'raven', fallback: null, gain: 0.75 },
  dragon: { file: 'roar', fallback: 'roar', gain: 0.95 },
};
const buffers = new Map<SampleKind, AudioBuffer>();
let loading = false;
/** Fetches and decodes the sample files once, in the background. A file that fails simply leaves its fallback. */
function loadSamples(a: AudioContext) {
  if (loading) return;
  loading = true;
  for (const [kind, { file }] of Object.entries(SAMPLES) as [SampleKind, (typeof SAMPLES)[SampleKind]][]) {
    fetch(`/westeros/sounds/${file}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => new Promise<AudioBuffer>((ok, fail) => { void a.decodeAudioData(data, ok, fail)?.catch?.(fail); }))
      .then((b) => { buffers.set(kind, b); })
      .catch(() => {});
  }
}
function playSample(a: AudioContext, kind: SampleKind, volume: number): boolean {
  const b = buffers.get(kind);
  if (!b) return false;
  const src = a.createBufferSource();
  src.buffer = b;
  const v = a.createGain();
  v.gain.value = SAMPLES[kind].gain * volume;
  src.connect(v).connect(a.destination);
  src.start(a.currentTime + 0.005);
  return true;
}
let ctx: AudioContext | null = null;
let touched = false;

/** The shared audio context, once the person has touched the screen. Music uses it too, with its own switch. */
export function audioContext(): AudioContext | null {
  if (!WEB || !touched) return null;
  try {
    if (!ctx) {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'ambient';
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function audio(): AudioContext | null {
  return soundOn ? audioContext() : null;
}

const unlockListeners: (() => void)[] = [];
/** Runs once audio is allowed (right away if it already is). */
export function onAudioUnlock(fn: () => void) {
  if (touched) fn();
  else unlockListeners.push(fn);
}

/** A bell-like note: a sine with a soft overtone and an exponential fade. */
function bell(a: AudioContext, out: AudioNode, freq: number, at: number, dur: number, gain: number) {
  for (const [mult, g] of [[1, 1], [2.01, 0.28], [3.02, 0.08]] as const) {
    const o = a.createOscillator();
    const v = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * mult, at);
    v.gain.setValueAtTime(0.0001, at);
    v.gain.exponentialRampToValueAtTime(gain * g, at + 0.012);
    v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(v).connect(out);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
}

function noise(a: AudioContext, seconds: number): AudioBuffer {
  const b = a.createBuffer(1, Math.floor(a.sampleRate * seconds), a.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/** Airy sparkle: high-passed noise that swells and fades, like light on metal. */
function shimmer(a: AudioContext, out: AudioNode, at: number, dur: number, gain: number) {
  const src = a.createBufferSource();
  src.buffer = noise(a, dur + 0.1);
  const hp = a.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6500;
  const v = a.createGain();
  v.gain.setValueAtTime(0.0001, at);
  v.gain.exponentialRampToValueAtTime(gain, at + dur * 0.2);
  v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(hp).connect(v).connect(out);
  src.start(at);
  src.stop(at + dur + 0.1);
}

/** Plays a cue. volume scales the sample sounds (1 is their full level). */
export function sound(kind: SoundKind, volume = 1) {
  const a = audio();
  if (!a) return;
  if (kind in SAMPLES) {
    const sample = kind as SampleKind;
    loadSamples(a);
    if (playSample(a, sample, volume)) return;
    const stand = SAMPLES[sample].fallback;
    if (stand) sound(stand);
    return;
  }
  const now = a.currentTime + 0.01;
  const master = a.createGain();
  master.gain.value = 0.55;
  master.connect(a.destination);
  switch (kind) {
    case 'tap':
      bell(a, master, 880, now, 0.08, 0.05);
      break;
    case 'tick':
      bell(a, master, 1320, now, 0.06, 0.06);
      break;
    case 'correct':
      // A rising major arpeggio that blooms into a held chord, with a bright shimmer on top.
      [659.25, 830.61, 987.77, 1318.51].forEach((f, i) => bell(a, master, f, now + i * 0.055, 0.9 + i * 0.15, 0.2 - i * 0.025));
      shimmer(a, master, now + 0.12, 0.6, 0.05);
      break;
    case 'streak':
      // Laid over the right-answer chime for a run of three or more: two higher bells that climb past it.
      bell(a, master, 1567.98, now + 0.26, 0.9, 0.1);
      bell(a, master, 1975.53, now + 0.34, 1.1, 0.09);
      shimmer(a, master, now + 0.3, 0.8, 0.06);
      break;
    case 'impact': {
      // The trophy landing: a low drum thud, a short knock of noise, then a soft chord ringing out.
      const o = a.createOscillator();
      const v = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(110, now);
      o.frequency.exponentialRampToValueAtTime(42, now + 0.45);
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.7, now + 0.012);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      o.connect(v).connect(master);
      o.start(now);
      o.stop(now + 0.65);
      const src = a.createBufferSource();
      src.buffer = noise(a, 0.2);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const nv = a.createGain();
      nv.gain.setValueAtTime(0.18, now);
      nv.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      src.connect(lp).connect(nv).connect(master);
      src.start(now);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(a, master, f, now + 0.05 + i * 0.02, 2.2, 0.1));
      shimmer(a, master, now + 0.08, 1.4, 0.07);
      break;
    }
    case 'fanfare':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(a, master, f, now + i * 0.11, 1.2, 0.16));
      break;
    case 'wrong': {
      const o = a.createOscillator();
      const v = a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(155, now);
      o.frequency.exponentialRampToValueAtTime(82, now + 0.32);
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      o.connect(v).connect(master);
      o.start(now);
      o.stop(now + 0.5);
      break;
    }
    case 'seal': {
      // Wax pressed home: a soft low thud with a short squelch on top, then a small bright chime.
      const o = a.createOscillator();
      const v = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, now);
      o.frequency.exponentialRampToValueAtTime(55, now + 0.18);
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.5, now + 0.01);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      o.connect(v).connect(master);
      o.start(now);
      o.stop(now + 0.3);
      const src = a.createBufferSource();
      src.buffer = noise(a, 0.2);
      const bp = a.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(700, now);
      bp.frequency.exponentialRampToValueAtTime(260, now + 0.15);
      bp.Q.value = 3;
      const nv = a.createGain();
      nv.gain.setValueAtTime(0.0001, now);
      nv.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
      nv.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
      src.connect(bp).connect(nv).connect(master);
      src.start(now);
      [987.77, 1318.51, 1975.53].forEach((f, i) => bell(a, master, f, now + 0.12 + i * 0.06, 0.9, 0.09 - i * 0.02));
      shimmer(a, master, now + 0.15, 0.7, 0.04);
      break;
    }
    case 'crack': {
      // Glass giving way: a hard snap, then a run of tiny splinters.
      for (let k = 0; k < 9; k++) {
        const at = now + (k === 0 ? 0 : 0.015 + Math.random() * 0.22);
        const src = a.createBufferSource();
        src.buffer = noise(a, 0.05);
        const hp = a.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = k === 0 ? 1800 : 3500 + Math.random() * 4000;
        const v = a.createGain();
        const g = k === 0 ? 0.35 : 0.04 + Math.random() * 0.05;
        v.gain.setValueAtTime(0.0001, at);
        v.gain.exponentialRampToValueAtTime(g, at + 0.002);
        v.gain.exponentialRampToValueAtTime(0.0001, at + (k === 0 ? 0.09 : 0.04));
        src.connect(hp).connect(v).connect(master);
        src.start(at);
      }
      const o = a.createOscillator();
      const ov = a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, now);
      o.frequency.exponentialRampToValueAtTime(70, now + 0.3);
      ov.gain.setValueAtTime(0.0001, now);
      ov.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
      ov.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      o.connect(ov).connect(master);
      o.start(now);
      o.stop(now + 0.4);
      break;
    }
    case 'frost': {
      // Ice creeping in: a cold hiss and high glassy notes, out of tune with each other.
      const src = a.createBufferSource();
      src.buffer = noise(a, 1.3);
      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3000, now);
      hp.frequency.exponentialRampToValueAtTime(9000, now + 1.1);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.06, now + 0.4);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      src.connect(hp).connect(v).connect(master);
      src.start(now);
      [2093, 2637.02, 2959.96, 3520, 2349.32].forEach((f, i) => bell(a, master, f * (1 + (Math.random() - 0.5) * 0.02), now + 0.08 + i * 0.17, 0.7, 0.035));
      break;
    }
    case 'pour': {
      // Molten metal: a low seething rumble with bubbles breaking its surface.
      const src = a.createBufferSource();
      src.buffer = noise(a, 1.4);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, now);
      lp.frequency.linearRampToValueAtTime(700, now + 1.1);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.22, now + 0.15);
      v.gain.setValueAtTime(0.22, now + 1.0);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      src.connect(lp).connect(v).connect(master);
      src.start(now);
      for (let k = 0; k < 10; k++) {
        const at = now + 0.1 + Math.random() * 1.1;
        const o = a.createOscillator();
        const ov = a.createGain();
        o.type = 'sine';
        const f = 180 + Math.random() * 260;
        o.frequency.setValueAtTime(f, at);
        o.frequency.exponentialRampToValueAtTime(f * 2.2, at + 0.05);
        ov.gain.setValueAtTime(0.0001, at);
        ov.gain.exponentialRampToValueAtTime(0.07, at + 0.01);
        ov.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
        o.connect(ov).connect(master);
        o.start(at);
        o.stop(at + 0.09);
      }
      break;
    }
    case 'anvil': {
      // Hammer on anvil: a hard transient, then a ringing, inharmonic metal tone.
      const src = a.createBufferSource();
      src.buffer = noise(a, 0.06);
      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1200;
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.5, now + 0.002);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      src.connect(hp).connect(v).connect(master);
      src.start(now);
      for (const [f, g, d] of [[523, 0.16, 1.6], [1243, 0.1, 1.2], [1907, 0.07, 0.9], [2741, 0.05, 0.7], [3880, 0.03, 0.5]] as const) {
        const o = a.createOscillator();
        const ov = a.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        ov.gain.setValueAtTime(0.0001, now);
        ov.gain.exponentialRampToValueAtTime(g, now + 0.004);
        ov.gain.exponentialRampToValueAtTime(0.0001, now + d);
        o.connect(ov).connect(master);
        o.start(now);
        o.stop(now + d + 0.05);
      }
      const o = a.createOscillator();
      const tv = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(110, now);
      o.frequency.exponentialRampToValueAtTime(45, now + 0.25);
      tv.gain.setValueAtTime(0.0001, now);
      tv.gain.exponentialRampToValueAtTime(0.45, now + 0.006);
      tv.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      o.connect(tv).connect(master);
      o.start(now);
      o.stop(now + 0.35);
      break;
    }
    case 'roar': {
      // A dragon passing overhead: a growl that swells, with the rush of wings.
      const o = a.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(70, now);
      o.frequency.linearRampToValueAtTime(95, now + 0.5);
      o.frequency.linearRampToValueAtTime(55, now + 1.3);
      const lfo = a.createOscillator();
      const lg = a.createGain();
      lfo.frequency.value = 23;
      lg.gain.value = 9;
      lfo.connect(lg).connect(o.frequency);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(300, now);
      lp.frequency.linearRampToValueAtTime(900, now + 0.5);
      lp.frequency.linearRampToValueAtTime(250, now + 1.3);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.2, now + 0.35);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      o.connect(lp).connect(v).connect(master);
      o.start(now);
      lfo.start(now);
      o.stop(now + 1.45);
      lfo.stop(now + 1.45);
      for (let k = 0; k < 3; k++) {
        const at = now + 0.15 + k * 0.38;
        const w = a.createBufferSource();
        w.buffer = noise(a, 0.4);
        const bp = a.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 500;
        bp.Q.value = 0.8;
        const wv = a.createGain();
        wv.gain.setValueAtTime(0.0001, at);
        wv.gain.exponentialRampToValueAtTime(0.1, at + 0.12);
        wv.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
        w.connect(bp).connect(wv).connect(master);
        w.start(at);
      }
      break;
    }
    case 'strike': {
      // A match struck: a short bright scrape, then the soft pop of the head catching.
      const src = a.createBufferSource();
      src.buffer = noise(a, 0.35);
      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2200, now);
      hp.frequency.exponentialRampToValueAtTime(5200, now + 0.12);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      src.connect(hp).connect(v).connect(master);
      src.start(now);
      const pop = a.createBufferSource();
      pop.buffer = noise(a, 0.5);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const pv = a.createGain();
      pv.gain.setValueAtTime(0.0001, now + 0.12);
      pv.gain.exponentialRampToValueAtTime(0.12, now + 0.16);
      pv.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      pop.connect(lp).connect(pv).connect(master);
      pop.start(now + 0.12);
      break;
    }
    case 'crackle': {
      // A handful of dry snaps, as the fire takes hold.
      for (let k = 0; k < 5; k++) {
        const at = now + Math.random() * 0.3;
        const src = a.createBufferSource();
        src.buffer = noise(a, 0.03);
        const bp = a.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 2500;
        const v = a.createGain();
        v.gain.setValueAtTime(0.0001, at);
        v.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.05, at + 0.003);
        v.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
        src.connect(bp).connect(v).connect(master);
        src.start(at);
      }
      break;
    }
    case 'ignite': {
      // The blaze going up: a low roar that swells and rolls away.
      const src = a.createBufferSource();
      src.buffer = noise(a, 1.3);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(200, now);
      lp.frequency.exponentialRampToValueAtTime(1600, now + 0.3);
      lp.frequency.exponentialRampToValueAtTime(400, now + 1.2);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.22, now + 0.18);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      src.connect(lp).connect(v).connect(master);
      src.start(now);
      break;
    }
    case 'whoosh': {
      const src = a.createBufferSource();
      src.buffer = noise(a, 0.6);
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, now);
      f.frequency.exponentialRampToValueAtTime(2400, now + 0.45);
      const v = a.createGain();
      v.gain.setValueAtTime(0.0001, now);
      v.gain.exponentialRampToValueAtTime(0.07, now + 0.15);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      src.connect(f).connect(v).connect(master);
      src.start(now);
      break;
    }
  }
}


/** Called from the visitor's own tap or key in the demo: allows sound and loads the sound files once. */
export function unlockSound() {
  touched = true;
  const a = audioContext();
  if (!a) return;
  const ready = () => { loadSamples(a); unlockListeners.splice(0).forEach((fn) => fn()); };
  if (a.state === 'running') ready(); else a.resume().then(ready, () => {});
}
