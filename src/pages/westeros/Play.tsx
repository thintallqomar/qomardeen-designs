import { createPortal } from 'react-dom';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { BODY, QUESTIONS, SHOWS, T } from './data';
import { EASE } from './Heraldry';
import { attach, rectOf, setScene, stopGroup } from './fx/engine';
import { candleAnswer, crackAnswer, frostCard, sealAnswer } from './fx/answers';
import { ForgedTrophy, METAL, tierFor } from './fx/trophy';
import { setSound, sound, unlockSound } from './fx/feel';
import { Volume2, VolumeX } from 'lucide-react';

/*
 * Real questions, played with the app's own answer moments, ported from apps/app/src/fx and drawn on one canvas over
 * the page: right stamps a gold wax seal and runs a gold edge round the answer (embers at 3 in a row, dragonfire at 5,
 * a dragon's pass at 10); wrong cracks the card from where you touched it and the right answer lights like a candle;
 * time's up grows frost in from the edges. After the last question the trophy is forged for the score.
 * Keys 1 to 4 answer, as in the app. With reduced motion the simple still states show instead.
 */

const SECONDS = 15;
/** Each show has its tincture: Game of Thrones azure, House of the Dragon gules, the Knight vert (dark-theme tones). */
const SHOW_INK = { got: '#8DB0EE', hotd: '#E5534B', knight: '#4CB77E' } as const;
const LETTERS = ['A', 'B', 'C', 'D'];
type Outcome = 'right' | 'wrong' | 'time' | null;

const Seal = () => (
  <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
    <path d="M32 2l5 4 6-1 3 5 6 2 0 6 4 5-3 5 2 6-5 4-1 6-6 1-3 5-6-1-5 4-5-4-6 1-3-5-6-1-1-6-5-4 2-6-3-5 4-5 0-6 6-2 3-5 6 1z" fill={T.or} />
    <circle cx="32" cy="32" r="20" fill="none" stroke={T.orShade} strokeWidth="2" />
    <path d="M20 40h24l2-14-7 6-7-10-7 10-7-6z" fill={T.sable} />
    <rect x="20" y="42" width="24" height="3" rx="1" fill={T.sable} />
  </svg>
);

const Flame = () => (
  <motion.svg viewBox="0 0 12 18" className="h-4 w-3" aria-hidden animate={{ scaleY: [1, 1.12, 0.95, 1.08, 1], rotate: [0, -3, 2, -1, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} style={{ originY: 1 }}>
    <path d="M6 0C8 5 12 7 12 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3C5 6 4 3 6 0z" fill={T.dGold} />
  </motion.svg>
);

export const PlayOne = () => {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.4 });
  const [qi, setQi] = useState(0);
  const [w, setW] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [left, setLeft] = useState(SECONDS);
  const [said, setSaid] = useState('');
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  useEffect(() => setSound(soundOn), [soundOn]);
  const fx = useRef<HTMLCanvasElement>(null);
  const q = QUESTIONS[qi];
  const optRect = (i: number) => rectOf(card.current?.querySelector(`[data-opt="${i}"]`), 24);

  // The effects canvas sits over the page while this section is mounted; the card is what shakes.
  useEffect(() => {
    if (reduce) return;
    attach(fx.current);
    setScene(card.current);
    return () => { stopGroup('answer'); attach(null); setScene(null); };
  }, [reduce]);

  // The clock runs only while the card is on screen and unanswered.
  useEffect(() => {
    if (!inView || outcome || done) return;
    const id = window.setInterval(() => setLeft(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [inView, outcome, qi]);

  useEffect(() => {
    if (outcome) return;
    if (left === 0) {
      setOutcome('time');
      setStreak(0);
      setSaid(`Time's up. The answer was ${q.options[q.answer]}.`);
      if (!reduce) {
        stopGroup('answer');
        const c = rectOf(card.current, 34);
        if (c) frostCard(c);
        const a = optRect(q.answer);
        if (a) candleAnswer(a, 500);
      }
    } else if ([10, 5, 3].includes(left)) setSaid(`${left} seconds left`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, outcome, q]);

  const answer = useCallback(
    (i: number, at?: { x: number; y: number }, run?: number) => {
      if (outcome && run === undefined) return;
      setPicked(i);
      const right = i === q.answer;
      if (!outcome) {
        setOutcome(right ? 'right' : 'wrong');
        if (right) setScore(n => n + 1);
      }
      const nowStreak = run ?? (right ? streak + 1 : 0);
      setStreak(right ? nowStreak : 0);
      setSaid(right ? `Right. ${q.options[i]}.` : `Wrong. The answer was ${q.options[q.answer]}.`);
      if (reduce) { sound(right ? 'correct' : 'wrong'); return; }
      stopGroup('answer');
      const r = optRect(i);
      if (right) { if (r) sealAnswer(r, nowStreak); }
      else {
        if (r) crackAnswer(r, at);
        const a = optRect(q.answer);
        if (a) candleAnswer(a);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [outcome, q, reduce, streak],
  );

  /** What a run of right answers adds in the app, played on this question's right answer. */
  const playRun = (n: number) => answer(q.answer, undefined, n);

  const next = useCallback(() => {
    stopGroup('answer');
    if (qi === QUESTIONS.length - 1 && !done) { setDone(true); return; }
    if (done) { setDone(false); setScore(0); setStreak(0); }
    setQi(n => (n + 1) % QUESTIONS.length);
    setW(0);
    setPicked(null);
    setOutcome(null);
    setLeft(SECONDS);
    setSaid('');
  }, [qi, done]);

  // Keys 1 to 4 answer, Enter moves on, as in the app. Only while this card is on screen and nothing else has focus.
  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && !done) answer(n - 1);
      else if (e.key === 'Enter' && (outcome || done) && !(el instanceof HTMLButtonElement)) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inView, answer, next, outcome, done]);

  const ring = useMemo(() => 2 * Math.PI * 18, []);
  const late = left <= 3 && !outcome;

  return (
    <div ref={root} className="mx-auto w-full max-w-[34rem]">
      {/* The app's effects layer: one canvas over the page, drawn only while a moment plays. Touches pass through. */}
      {!reduce && typeof document !== 'undefined' && createPortal(<canvas ref={fx} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60]" />, document.body)}
      <div
        ref={card}
        onPointerDownCapture={unlockSound}
        className="relative overflow-hidden rounded-[34px] p-5 sm:p-7"
        style={{ background: T.dSurface, color: T.dText, fontFamily: BODY, boxShadow: `0 0 0 1px ${T.dDivider}` }}
      >
        {done ? <Results score={score} onAgain={next} /> : (<>
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-sm" style={{ color: T.dText2 }}>
            <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: SHOW_INK[q.show] }} />
            <span>{SHOWS[q.show]}, <span className="lowercase">{q.difficulty}</span></span>
          </p>
          <div className="relative h-11 w-11 shrink-0" aria-hidden>
            <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke={T.dDivider} strokeWidth="4" />
              <motion.circle
                cx="22" cy="22" r="18" fill="none" strokeWidth="4" strokeLinecap="round"
                strokeDasharray={ring}
                animate={{ strokeDashoffset: ring * (1 - left / SECONDS), stroke: late ? '#E5534B' : T.dGold }}
                transition={{ duration: reduce ? 0 : 1, ease: 'linear' }}
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-sm font-bold tabular-nums">{left}</span>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.h3
            key={`${qi}-${w}`}
            initial={reduce ? false : { opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduce ? undefined : { opacity: 0, y: -8, filter: 'blur(4px)' }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mt-5 min-h-[5.5rem] text-[1.3rem] font-bold leading-snug sm:text-[1.45rem]"
          >
            {q.wordings[w]}
          </motion.h3>
        </AnimatePresence>

        <ul className="mt-5 grid gap-3" aria-label="Answers">
          {q.options.map((o, i) => {
            const isAnswer = i === q.answer;
            const isPicked = i === picked;
            const state = !outcome ? 'idle' : isPicked && isAnswer ? 'right' : isPicked ? 'wrong' : isAnswer ? 'candle' : 'dim';
            const bg = state === 'right' ? '#1F6F4533' : state === 'wrong' ? '#B42B2233' : T.dRaised;
            const border = state === 'right' ? '#3FA46E' : state === 'wrong' ? '#E5534B' : state === 'candle' ? T.dGold : 'transparent';
            return (
              <li key={i} className="relative">
                <button
                  type="button"
                  data-opt={i}
                  disabled={!!outcome}
                  onClick={(e: ReactMouseEvent) => answer(i, e.detail ? { x: e.clientX, y: e.clientY } : undefined)}
                  aria-keyshortcuts={String(i + 1)}
                  className="flex min-h-[56px] w-full items-center gap-3 rounded-[24px] px-4 py-3 text-left text-[1.05rem] font-medium outline-none transition-[background-color,border-color,opacity] duration-300 focus-visible:ring-2 focus-visible:ring-offset-2 enabled:hover:bg-[#33363F] disabled:cursor-default"
                  style={{ background: bg, border: `2px solid ${border}`, opacity: state === 'dim' ? 0.45 : 1, ['--tw-ring-color' as string]: T.dFocus, ['--tw-ring-offset-color' as string]: T.dSurface }}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold" style={{ background: state === 'candle' ? T.dGold : '#3A3E48', color: state === 'candle' ? T.sable : T.dText }}>
                    {LETTERS[i]}
                  </span>
                  <span className="flex-1">{o}</span>
                  {state === 'candle' && reduce && <Flame />}
                  <span className="sr-only">{`, key ${i + 1}`}</span>
                </button>
                <AnimatePresence>
                  {state === 'right' && reduce && (
                    <motion.span
                      className="pointer-events-none absolute -right-2 -top-4 h-16 w-16"
                      initial={reduce ? false : { scale: 2.4, rotate: -40, opacity: 0 }}
                      animate={{ scale: 1, rotate: -10, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 17 }}
                    >
                      <Seal />
                    </motion.span>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        </>)}

        {/* Time's up, with reduced motion: a still frost at the edges. The app's frost draws on the canvas otherwise. */}
        <AnimatePresence>
          {outcome === 'time' && reduce && (
            <motion.div
              className="pointer-events-none absolute inset-0"
              aria-hidden
              initial={reduce ? false : { opacity: 0, scale: 1.25 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: EASE }}
              style={{ background: 'radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(205,225,250,.28) 78%, rgba(225,238,255,.55) 100%)' }}
            >
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {['M0 8 L9 12 L6 20 M9 12 L18 9', 'M100 14 L90 16 L93 26 M90 16 L84 8', 'M0 88 L10 84 L8 76 M10 84 L19 90', 'M100 90 L91 86 L94 78 M91 86 L83 92'].map((d, i) => (
                  <motion.path key={i} d={d} stroke="rgba(235,244,255,.8)" strokeWidth={0.4} fill="none" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.2 + i * 0.08 }} />
                ))}
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="sr-only" aria-live="polite">{said}</p>

      {/* What a run of right answers adds in the game, played on this question's right answer. */}
      {!done && !reduce && (
        <div className="mt-5 flex flex-wrap items-center gap-2" style={{ fontFamily: BODY }}>
          <span className="mr-1 text-[15px]" style={{ color: '#C9CCD3' }}>Play a run:</span>
          {[3, 5, 10].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => { unlockSound(); playRun(n); }}
              className="min-h-[44px] rounded-full border px-4 text-[15px] font-bold outline-none transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-white/10 active:scale-[0.97] focus-visible:ring-2"
              style={{ borderColor: 'rgba(224,165,38,.45)', color: T.argent, ['--tw-ring-color' as string]: T.or }}
            >
              {n} in a row <span style={{ color: T.or }}>{n === 3 ? 'embers' : n === 5 ? 'dragonfire' : 'the dragon'}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => { unlockSound(); setSoundOn(v => !v); }}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Turn the game sounds off' : 'Turn the game sounds on'}
            className="ml-auto grid h-11 w-11 place-items-center rounded-full outline-none transition-colors hover:bg-white/10 focus-visible:ring-2"
            style={{ color: T.argent, ['--tw-ring-color' as string]: T.or }}
          >
            {soundOn ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      )}

      {!done && <div className="mt-4 flex flex-wrap items-center justify-between gap-3" style={{ fontFamily: BODY }}>
        <button
          type="button"
          onClick={() => setW(v => (v + 1) % 3)}
          className="min-h-[44px] rounded-full px-4 text-[15px] font-medium underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2"
          style={{ color: T.argent, ['--tw-ring-color' as string]: T.or }}
        >
          Ask it another way <span style={{ color: '#C9CCD3' }}>({w + 1} of 3)</span>
        </button>
        <button
          type="button"
          onClick={next}
          className="min-h-[52px] rounded-[18px] px-6 text-[16px] font-bold outline-none transition-transform active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{ background: T.or, color: T.sable, ['--tw-ring-color' as string]: T.or, ['--tw-ring-offset-color' as string]: T.sable }}
        >
          {outcome ? (qi === QUESTIONS.length - 1 ? 'See your trophy' : 'Next question') : 'Skip this one'}
        </button>
      </div>}
      <p className="mt-3 text-sm" style={{ color: '#C9CCD3', fontFamily: BODY }}>
        {done ? `The game forges bronze from three in ten right, silver from half and gold from eight in ten.` : `Question ${qi + 1} of ${QUESTIONS.length} here, of 1,724 in the game. Keys 1 to 4 answer.`}
      </p>
    </div>
  );
};

/** The end of a round, as in the game: the score, and the trophy it earns forged in front of you. */
const Results = ({ score, onAgain }: { score: number; onAgain: () => void }) => {
  const tier = tierFor(score / QUESTIONS.length);
  return (
    <div className="flex flex-col items-center py-2 text-center">
      <p className="text-sm uppercase tracking-[0.18em]" style={{ color: tier ? METAL[tier].mid : T.dText2 }}>
        {tier ? `${METAL[tier].name} trophy` : 'No trophy this time'}
      </p>
      <p className="mt-2 text-[1.6rem] font-bold">You got {score} of {QUESTIONS.length}</p>
      <div className="mt-2 grid min-h-[200px] place-items-center">
        {tier ? <ForgedTrophy tier={tier} size={124} delay={250} /> : <p className="max-w-[18rem]" style={{ color: T.dText2 }}>Two right earns bronze.</p>}
      </div>
      <button
        type="button"
        onClick={onAgain}
        className="mt-3 min-h-[52px] rounded-[18px] px-6 text-[16px] font-bold outline-none transition-transform active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{ background: T.or, color: T.sable, ['--tw-ring-color' as string]: T.or, ['--tw-ring-offset-color' as string]: T.dSurface }}
      >
        Play again
      </button>
    </div>
  );
};
