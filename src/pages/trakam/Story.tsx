import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { PhoneShell, ScreenView, fitPhone } from './Phone';
import { FONT, SCREENS, T, type Screen } from './data';

interface Chapter {
  kicker: string;
  title: string;
  body: string;
  note: string;
  accent: string;
  first: Screen;
  second?: Screen;
  /** 'scroll' scrolls the screen's content; 'reveal' wipes the second screen in as a circle. */
  mode?: 'scroll' | 'reveal' | 'swap';
}

const CHAPTERS: Chapter[] = [
  {
    kicker: 'The alert', accent: '#ffc83d',
    title: 'A debit alert lands. Trakam catches it.',
    body: 'Your bank already emails every debit. Connect that inbox and each payment shows up in Trakam by itself. No bank login, no bank password.',
    note: 'Trade-off: it only sees banks that send email alerts.',
    first: SCREENS.notif, second: SCREENS.activity, mode: 'swap',
  },
  {
    kicker: 'Sort it', accent: '#1fa3bf',
    title: 'One tap, and it is sorted.',
    body: 'A new payment waits as "Needs a category" until you pick one, so every total is one you agreed with. Changing a category never changes the total.',
    note: 'Trade-off: one tap of work for every payment.',
    first: SCREENS.choose, second: SCREENS.payment, mode: 'swap',
  },
  {
    kicker: 'The pace', accent: '#8e97ff',
    title: 'See where the month will end, before it does.',
    body: 'The whole-month card is a tank, and the money left is the water. Spend ahead of the month and a yellow band shows by how much. Go over and the tank turns red.',
    note: 'Trade-off: the water moves, so it settles in a few seconds and stays still when Reduce Motion is on.',
    first: SCREENS.budgets, mode: 'scroll',
  },
  {
    kicker: 'Cash', accent: '#3fa65a',
    title: 'Cash counts too.',
    body: 'Log a withdrawal and a reminder asks how much is left. Take out ₦30,000, count ₦7,500, and ₦22,500 is recorded as spent. The withdrawal itself never counts.',
    note: 'Choosing how often the reminder asks is designed, and the one part not built yet.',
    first: SCREENS.setupCash, second: SCREENS.cash, mode: 'swap',
  },
  {
    kicker: 'Light and dark', accent: '#f3f4fa',
    title: 'Same screens, light or dark.',
    body: 'Every colour token exists in both themes under the same name, so no screen was designed twice.',
    note: '44 colour tokens per theme. 41 screens in each.',
    first: SCREENS.home, second: SCREENS.lightHome, mode: 'reveal',
  },
];

/** Desktop: the phone stays put while the story scrolls past it. */
const Pinned = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const n = CHAPTERS.length;
  const [ch, setCh] = useState(0);
  const [half, setHalf] = useState(false);
  useMotionValueEvent(p, 'change', v => {
    const x = Math.min(n - 0.0001, Math.max(0, v * n));
    const c = Math.floor(x);
    if (c !== ch) setCh(c);
    const h = x - c > 0.5;
    if (h !== half) setHalf(h);
  });
  const local = useTransform(p, v => {
    const x = Math.min(n - 0.0001, Math.max(0, v * n));
    return Math.min(1, Math.max(0, ((x - Math.floor(x)) - 0.12) / 0.76));
  });
  const reveal = useTransform(local, v => `circle(${Math.max(0, (v - 0.15) / 0.6) * 150}% at 50% 45%)`);
  const tilt = useTransform(p, [0, 1], reduce ? [0, 0] : [-6, 6]);
  const c = CHAPTERS[ch];

  return (
    <div ref={ref} className="relative hidden lg:block" style={{ height: `${n * 110}vh` }}>
      <div className="sticky top-0 flex h-screen items-center">
        <div className="container-custom grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,0.7fr)] items-center gap-12">
          {/* Chapter text */}
          <div>
           <div className="relative min-h-[23rem]">
            <AnimatePresence initial={false}>
              <motion.div key={ch} className="absolute inset-x-0 top-0" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] } }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -16, transition: { duration: 0.18 } }}>
                <p className="flex items-center gap-3 text-sm font-semibold" style={{ color: c.accent }}>
                  <span className="tabular-nums">0{ch + 1}</span>
                  <span className="h-px w-10" style={{ background: c.accent }} />
                  {c.kicker}
                </p>
                <h3 className="mt-5 text-[clamp(2.2rem,3.6vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">{c.title}</h3>
                <p className="mt-6 max-w-lg text-lg leading-relaxed" style={{ color: T.muted }}>{c.body}</p>
              </motion.div>
            </AnimatePresence>
           </div>
            {/* Progress */}
            <ol className="mt-12 flex gap-2" aria-label="Chapters">
              {CHAPTERS.map((x, k) => (
                <li key={x.kicker} className="h-1 w-12 overflow-hidden rounded-full" style={{ background: T.line }}>
                  <motion.span className="block h-full rounded-full" style={{ background: x.accent, originX: 0 }} animate={{ scaleX: k < ch ? 1 : k === ch ? 0.5 : 0 }} transition={{ duration: 0.4 }} />
                  <span className="sr-only">{x.kicker}{k === ch ? ' (now)' : ''}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Phone: every screen is mounted (and loaded) up front, so a chapter change is only a fade */}
          <motion.div style={{ rotate: tilt, willChange: 'transform' }}>
            <PhoneShell width={fitPhone(330, 30, 110, 240, 2.2)}>
              {CHAPTERS.map((x, k) => {
                const layers = x.mode === 'swap' && x.second ? [x.first, x.second] : [x.first];
                return layers.map((scr, j) => {
                  const on = k === ch && (layers.length === 1 || (j === 1) === half);
                  return (
                    <motion.div key={`${k}-${j}`} className="absolute inset-0" aria-hidden={!on}
                      initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.3, ease: 'easeOut' }}
                      style={{ zIndex: on ? 2 : 1, willChange: 'opacity' }}>
                      <ScreenView screen={scr} eager progress={x.mode === 'scroll' ? local : undefined} />
                    </motion.div>
                  );
                });
              })}
              {CHAPTERS.map((x, k) => x.mode === 'reveal' && x.second ? (
                <motion.div key={`r-${k}`} className="absolute inset-0" style={{ clipPath: reveal, zIndex: 3, opacity: k === ch ? 1 : 0 }} aria-hidden={k !== ch}>
                  <ScreenView screen={x.second} eager />
                </motion.div>
              ) : null)}
            </PhoneShell>
          </motion.div>

          {/* Note */}
          <div className="relative min-h-[9rem]">
            <AnimatePresence initial={false}>
              <motion.p key={ch} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.35, delay: 0.12 } }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.15 } }}
                className="absolute inset-x-0 top-1/2 max-w-xs rounded-2xl border p-5 text-sm leading-relaxed" style={{ y: '-50%', borderColor: T.line, background: 'rgba(21,26,51,.6)', color: T.text }}>
                <span className="mb-2 block h-1.5 w-8 rounded-full" style={{ background: c.accent }} />
                {c.note}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Phones and small screens: each chapter in turn, the screen scrolling as you pass it. */
const ChapterStack = ({ c, k }: { c: Chapter; k: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const local: MotionValue<number> = useTransform(scrollYProgress, [0.25, 0.75], [0, 1]);
  return (
    <div ref={ref} className="border-t py-16" style={{ borderColor: T.line }}>
      <p className="flex items-center gap-3 text-sm font-semibold" style={{ color: c.accent }}>
        <span className="tabular-nums">0{k + 1}</span><span className="h-px w-8" style={{ background: c.accent }} />{c.kicker}
      </p>
      <h3 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.04em]">{c.title}</h3>
      <p className="mt-4 leading-relaxed" style={{ color: T.muted }}>{c.body}</p>
      <p className="mt-4 text-sm" style={{ color: T.text }}>{c.note}</p>
      <div className="mt-10 flex justify-center gap-4">
        <PhoneShell width={c.second ? fitPhone(200, 42, 140) : fitPhone(260, 70, 140)}>
          <ScreenView screen={c.first} progress={c.mode === 'scroll' ? local : undefined} />
        </PhoneShell>
        {c.second && (
          <PhoneShell width={fitPhone(200, 42, 140)} className="mt-10">
            <ScreenView screen={c.second} />
          </PhoneShell>
        )}
      </div>
    </div>
  );
};

const Story = () => (
  <section aria-labelledby="tk-how" className="relative" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
    <div className="container-custom pt-24 lg:pt-32">
      <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: T.action }}>How it works</p>
      <h2 id="tk-how" className="mt-4 max-w-3xl text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-[1] tracking-[-0.05em]">From an email you ignore to a month you can read.</h2>
    </div>
    <Pinned />
    <div className="container-custom lg:hidden">
      {CHAPTERS.map((c, k) => <ChapterStack key={c.kicker} c={c} k={k} />)}
    </div>
  </section>
);

export default Story;
