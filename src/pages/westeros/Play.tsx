import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { AnimatePresence, motion, useAnimationControls, useInView, useReducedMotion } from 'framer-motion';
import { BODY, QUESTIONS, SHOWS, T } from './data';
import { EASE } from './Heraldry';

/*
 * One real question, played the way the app plays it (apps/app/src/fx/answers.ts):
 * right is a gold wax seal struck on the answer; wrong cracks the card from where you touched it and the right answer
 * lights like a candle; time's up grows frost in from the edges. Keys 1 to 4 answer, as in the app.
 */

const SECONDS = 15;
/** Each show has its tincture: Game of Thrones azure, House of the Dragon gules, the Knight vert (dark-theme tones). */
const SHOW_INK = { got: '#8DB0EE', hotd: '#E5534B', knight: '#4CB77E' } as const;
const LETTERS = ['A', 'B', 'C', 'D'];
type Outcome = 'right' | 'wrong' | 'time' | null;

/** Jagged cracks running out from a point, the same for the same point. */
function cracks(x: number, y: number, w: number, h: number) {
  let seed = Math.round(x * 13 + y * 7) || 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const paths: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rnd() * 0.8;
    let px = x, py = y;
    let d = `M${px.toFixed(1)} ${py.toFixed(1)}`;
    const len = 40 + rnd() * Math.max(w, h) * 0.45;
    for (let s = 0; s < 5; s++) {
      const ang = a + (rnd() - 0.5) * 0.9;
      px += Math.cos(ang) * (len / 5);
      py += Math.sin(ang) * (len / 5);
      d += ` L${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    paths.push(d);
  }
  return paths;
}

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
  const [crack, setCrack] = useState<{ paths: string[]; w: number; h: number } | null>(null);
  const [said, setSaid] = useState('');
  const kick = useAnimationControls();
  const q = QUESTIONS[qi];

  // The clock runs only while the card is on screen and unanswered.
  useEffect(() => {
    if (!inView || outcome) return;
    const id = window.setInterval(() => setLeft(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [inView, outcome, qi]);

  useEffect(() => {
    if (outcome) return;
    if (left === 0) {
      setOutcome('time');
      setSaid(`Time's up. The answer was ${q.options[q.answer]}.`);
    } else if ([10, 5, 3].includes(left)) setSaid(`${left} seconds left`);
  }, [left, outcome, q]);

  const answer = useCallback(
    (i: number, at?: { x: number; y: number }) => {
      if (outcome) return;
      setPicked(i);
      const right = i === q.answer;
      setOutcome(right ? 'right' : 'wrong');
      setSaid(right ? `Right. ${q.options[i]}.` : `Wrong. The answer was ${q.options[q.answer]}.`);
      if (reduce) return;
      if (right) kick.start({ y: [0, 6, 0], transition: { duration: 0.32, ease: EASE } });
      else {
        const box = card.current?.getBoundingClientRect();
        const opt = card.current?.querySelector<HTMLElement>(`[data-opt="${i}"]`)?.getBoundingClientRect();
        if (box) {
          const p = at ?? (opt ? { x: opt.left + opt.width * 0.8, y: opt.top + opt.height / 2 } : { x: box.left + box.width / 2, y: box.top + box.height / 2 });
          setCrack({ paths: cracks(p.x - box.left, p.y - box.top, box.width, box.height), w: box.width, h: box.height });
        }
        kick.start({ x: [0, -9, 8, -5, 3, 0], transition: { duration: 0.42 } });
      }
    },
    [outcome, q, reduce, kick],
  );

  const next = useCallback(() => {
    setQi(n => (n + 1) % QUESTIONS.length);
    setW(0);
    setPicked(null);
    setOutcome(null);
    setCrack(null);
    setLeft(SECONDS);
    setSaid('');
  }, []);

  // Keys 1 to 4 answer, Enter moves on, as in the app. Only while this card is on screen and nothing else has focus.
  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answer(n - 1);
      else if (e.key === 'Enter' && outcome && !(el instanceof HTMLButtonElement)) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inView, answer, next, outcome]);

  const ring = useMemo(() => 2 * Math.PI * 18, []);
  const late = left <= 3 && !outcome;

  return (
    <div ref={root} className="mx-auto w-full max-w-[34rem]">
      <motion.div
        ref={card}
        animate={kick}
        className="relative overflow-hidden rounded-[34px] p-5 sm:p-7"
        style={{ background: T.dSurface, color: T.dText, fontFamily: BODY, boxShadow: `0 0 0 1px ${T.dDivider}` }}
      >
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
                  {state === 'candle' && <Flame />}
                  <span className="sr-only">{`, key ${i + 1}`}</span>
                </button>
                <AnimatePresence>
                  {state === 'right' && (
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

        {/* Wrong: the card cracks from where it was touched. */}
        {crack && outcome === 'wrong' && (
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${crack.w} ${crack.h}`} aria-hidden>
            {crack.paths.map((d, i) => (
              <motion.path key={i} d={d} fill="none" stroke="#F3F4F6" strokeWidth={1.4} strokeOpacity={0.75} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.38, delay: i * 0.025, ease: 'easeOut' }} />
            ))}
          </svg>
        )}

        {/* Time's up: frost grows in from the edges. */}
        <AnimatePresence>
          {outcome === 'time' && (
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
      </motion.div>

      <p className="sr-only" aria-live="polite">{said}</p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3" style={{ fontFamily: BODY }}>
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
          {outcome ? 'Next question' : 'Skip this one'}
        </button>
      </div>
      <p className="mt-3 text-sm" style={{ color: '#C9CCD3', fontFamily: BODY }}>
        Question {qi + 1} of {QUESTIONS.length} here, of 1,724 in the game. Keys 1 to 4 answer.
      </p>
    </div>
  );
};
