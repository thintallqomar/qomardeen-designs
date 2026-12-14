import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import ImageViewer from '@/components/ImageViewer';
import audit from '@/assets/gtbank/audit.webp';
import ideation from '@/assets/gtbank/ideation.webp';
import dark from '@/assets/gtbank/dark.webp';
import light from '@/assets/gtbank/light.webp';
import { FINDINGS, G, MONO, POST_URL, SANS, SCREENS, SERIF, VERDICT } from './data';

const EASE = [0.16, 1, 0.3, 1] as const;

/*
 * Phone sizes that never outgrow the screen height. A phone image is 520 x 1203, so its width is 0.432 of its height.
 * Each reserve is the height kept free for the menu bar, labels and buttons around that phone.
 */
const fit = (maxPx: number, vw: number, reservePx: number, ratio = 0.432) => `min(${maxPx}px, ${vw}vw, calc((100svh - ${reservePx}px) * ${ratio}))`;
/** Hero: the redesign phone is 54% of this box and 1.25 times the box's width tall. */
const HERO_W = fit(560, 92, 150, 0.8);
/** Audit: the toggle sits above the phone, and on wide screens the phone stays in view while the list scrolls. */
const AUDIT_W = fit(360, 82, 170);
const MODES_W = fit(360, 82, 140);

const Kicker = ({ children, color = G.orangeText }: { children: ReactNode; color?: string }) => (
  <p className="text-xs font-medium uppercase tracking-[0.22em]" style={{ fontFamily: MONO, color }}>{children}</p>
);

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-4 max-w-4xl text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] tracking-[-0.02em]" style={{ fontFamily: SERIF }}>{children}</h2>
);

const Rise = ({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
};

/* ───────────────────────── Hero ───────────────────────── */

export const Hero = () => {
  const reduce = useReducedMotion();
  const facts = [
    ['Role', 'UI/UX Designer'],
    ['Scope', 'Home dashboard'],
    ['Platform', 'Mobile banking app'],
    ['Type', 'Practice redesign'],
  ];
  return (
    <section className="relative overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28" style={{ background: G.paper, color: G.ink, fontFamily: SANS }}>
      <div className="container-custom grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div>
          <Kicker>Practice redesign · GTBank mobile app</Kicker>
          <motion.h1
            className="mt-5 text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.9] tracking-[-0.025em]"
            style={{ fontFamily: SERIF }}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            Same features.<br />
            <em style={{ color: G.orange }}>Easier to find.</em>
          </motion.h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed" style={{ color: G.body }}>
            I audited the home screen of the GTBank app, found five points of friction, and redrew it around clear hierarchy, cards and a leaner bottom bar.
          </p>
          <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-8 gap-y-5 border-t pt-6 sm:grid-cols-4" style={{ borderColor: G.line }}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[11px] uppercase tracking-[0.18em]" style={{ fontFamily: MONO, color: G.muted }}>{k}</dt>
                <dd className="mt-1.5 text-sm font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#audit" className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: G.ink }}>
              Walk through the audit
            </a>
            <a href={POST_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline" style={{ color: G.orangeText }}>
              See the LinkedIn post <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-8 text-xs" style={{ color: G.muted }}>A self-initiated concept, not work for GTBank.</p>
        </div>

        {/* Before, faded and tilted, behind the redesign on GTCO orange. */}
        <div className="relative mx-auto flex w-full items-center justify-center py-6" style={{ maxWidth: HERO_W }} aria-hidden="true">
          <span className="absolute right-[-12%] top-1/2 aspect-square w-[95%] -translate-y-1/2 rounded-full" style={{ background: G.orange }} />
          <motion.figure
            className="relative z-0 -mr-[14%] w-[46%] -rotate-[5deg]"
            initial={reduce ? false : { opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
          >
            <img src={SCREENS.before.src} alt="" width={SCREENS.before.w} height={SCREENS.before.h} className="w-full grayscale-[70%] opacity-80 drop-shadow-xl" />
            <figcaption className="mt-3 text-center text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: MONO, color: G.muted }}>Before</figcaption>
          </motion.figure>
          <motion.figure
            className="relative z-10 w-[54%] rotate-[3deg]"
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: EASE }}
          >
            <img src={SCREENS.after.src} alt="" width={SCREENS.after.w} height={SCREENS.after.h} className="w-full drop-shadow-2xl" />
            <figcaption className="mt-3 text-center text-[11px] uppercase tracking-[0.2em] text-white" style={{ fontFamily: MONO }}>After</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
};

/* ───────────────────────── The audit, finding by finding ───────────────────────── */

type Mode = 'before' | 'after';

const Pin = ({ n, x, y, active, mode, onClick }: { n: number; x: number; y: number; active: boolean; mode: Mode; onClick: () => void }) => {
  const reduce = useReducedMotion();
  const fill = mode === 'after' ? G.orange : G.ink;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Finding ${n}`}
      aria-pressed={active}
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {active && !reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{ background: fill }}
          initial={{ opacity: 0.5, scale: 1 }}
          animate={{ opacity: 0, scale: 2.4 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <span
        className="relative grid h-8 w-8 place-items-center rounded-full text-xs font-semibold shadow-lg transition-transform"
        style={{
          fontFamily: MONO,
          background: active ? fill : '#fff',
          color: active ? '#fff' : fill,
          border: `2px solid ${fill}`,
          transform: active ? 'scale(1.12)' : 'scale(1)',
        }}
      >
        {n}
      </span>
    </button>
  );
};

export const Audit = () => {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>('before');
  const [active, setActive] = useState(0);
  const screen = SCREENS[mode];
  const f = FINDINGS[active];
  const title = (x: typeof f) => (mode === 'before' ? x.problem : x.fix);
  const body = (x: typeof f) => (mode === 'before' ? x.problemBody : x.fixBody);

  const toggle = (
    <div role="group" aria-label="Show the screen" className="inline-flex rounded-full border p-1" style={{ borderColor: G.line, background: G.card }}>
      {(['before', 'after'] as const).map(m => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => setMode(m)}
          className="relative rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition-colors focus:outline-none focus-visible:ring-2"
          style={{ color: mode === m ? '#fff' : G.body }}
        >
          {mode === m && (
            <motion.span layoutId="gtb-mode" className="absolute inset-0 rounded-full" style={{ background: m === 'after' ? G.orange : G.ink }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
          )}
          <span className="relative">{m === 'before' ? 'The problem' : 'The fix'}</span>
        </button>
      ))}
    </div>
  );

  return (
    <section id="audit" className="scroll-mt-16 py-24 lg:py-36" style={{ background: G.paperDeep, color: G.ink, fontFamily: SANS }}>
      <div className="container-custom">
        <Rise>
          <Kicker>The audit</Kicker>
          <H2>Five problems. <em style={{ color: G.orangeText }}>Five fixes.</em></H2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: G.body }}>
            Pick a number to see a problem on the old screen. Then switch to the fix and the same number shows where the redesign answers it.
          </p>
        </Rise>

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-20">
          {/* The phone, with a pin on each finding. Same frame height in both modes, so the page doesn't jump. */}
          <div className="mx-auto w-full lg:sticky lg:top-20" style={{ maxWidth: AUDIT_W, width: AUDIT_W }}>
            <div className="mb-6 flex justify-center lg:justify-start">{toggle}</div>
            <div className="relative" style={{ aspectRatio: `${SCREENS.after.w} / ${SCREENS.after.h}` }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  className="absolute inset-x-0 top-0"
                  style={{ aspectRatio: `${screen.w} / ${screen.h}` }}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: mode === 'after' ? -12 : 12, scale: 0.97 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: mode === 'after' ? 12 : -12, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <img src={screen.src} alt={screen.alt} width={screen.w} height={screen.h} className="h-full w-full drop-shadow-2xl" />
                  {FINDINGS.map((x, i) => {
                    const p = mode === 'before' ? x.pinBefore : x.pinAfter;
                    return <Pin key={i} n={i + 1} x={p.x} y={p.y} active={i === active} mode={mode} onClick={() => setActive(i)} />;
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div>
            {/* Phones: numbers in a row and one finding at a time, so the answer stays next to the screen. */}
            <div className="lg:hidden">
              <div className="flex justify-between gap-2">
                {FINDINGS.map((x, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={i === active}
                    aria-label={`Finding ${i + 1}: ${title(x)}`}
                    className="grid h-12 flex-1 place-items-center rounded-2xl border text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2"
                    style={{ fontFamily: MONO, borderColor: i === active ? 'transparent' : G.line, background: i === active ? (mode === 'after' ? G.orange : G.ink) : G.card, color: i === active ? '#fff' : G.ink }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-4 rounded-3xl p-6" style={{ background: G.card }}>
                <p className="text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: MONO, color: mode === 'after' ? G.orangeText : G.muted }}>
                  {mode === 'before' ? 'Problem' : 'Fix'} {String(active + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 text-3xl leading-tight" style={{ fontFamily: SERIF }}>{title(f)}</h3>
                <p className="mt-3 leading-relaxed" style={{ color: G.body }}>{body(f)}</p>
              </div>
            </div>

            {/* Larger screens: the whole list, with the picked finding opened up. */}
            <ol className="hidden border-t lg:block" style={{ borderColor: G.line }}>
              {FINDINGS.map((x, i) => {
                const on = i === active;
                return (
                  <li key={i} className="border-b" style={{ borderColor: G.line }}>
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-expanded={on}
                      className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-4 py-7 text-left focus:outline-none focus-visible:ring-2"
                    >
                      <span className="text-sm" style={{ fontFamily: MONO, color: on ? (mode === 'after' ? G.orangeText : G.ink) : G.muted }}>{String(i + 1).padStart(2, '0')}</span>
                      <span>
                        <span className="block text-[clamp(1.6rem,2.4vw,2.25rem)] leading-tight transition-colors" style={{ fontFamily: SERIF, color: on ? G.ink : G.muted }}>{title(x)}</span>
                        <AnimatePresence initial={false}>
                          {on && (
                            <motion.span
                              key={mode}
                              className="block overflow-hidden"
                              initial={reduce ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                              transition={{ duration: 0.35, ease: EASE }}
                            >
                              <span className="block max-w-xl pt-3 text-lg leading-relaxed" style={{ color: G.body }}>{body(x)}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <p className="mt-10 border-l-4 pl-5 text-xl leading-snug" style={{ fontFamily: SERIF, borderColor: mode === 'after' ? G.orange : G.ink }}>
              {VERDICT[mode]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ───────────────────────── The two boards ───────────────────────── */

const BOARDS = [
  { src: audit, alt: 'Discovery board, UX audit: the old GTBank dashboard on a phone with its five problems numbered and explained around it', label: 'Discovery: the audit' },
  { src: ideation, alt: 'Ideation board, UX redesign: an early pass of the new dashboard with its five fixes numbered and explained around it', label: 'Ideation: the redesign' },
];

export const Boards = () => {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <section className="py-24 lg:py-36" style={{ background: G.paper, color: G.ink, fontFamily: SANS }}>
      <div className="container-custom">
        <Rise>
          <Kicker>The working boards</Kicker>
          <H2>One board to find it. <em style={{ color: G.orangeText }}>One to fix it.</em></H2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: G.body }}>
            Each stage fits on one board, numbered the same way, so every fix points back to the problem it answers. Tap a board to see it full screen.
          </p>
        </Rise>
        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {BOARDS.map((b, i) => (
            <Rise key={b.label} delay={i * 0.12}>
              <figure>
                <button
                  type="button"
                  onClick={() => { setIndex(i); setOpen(true); }}
                  aria-label={`${b.alt}: open full screen`}
                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl border text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{ borderColor: G.line, background: '#fff' }}
                >
                  <img src={b.src} alt={b.alt} width={1672} height={941} loading="lazy" decoding="async" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full text-white opacity-90" style={{ background: G.ink }} aria-hidden="true">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </button>
                <figcaption className="mt-4 flex items-baseline gap-3 text-sm">
                  <span style={{ fontFamily: MONO, color: G.orangeText }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-medium" style={{ color: G.body }}>{b.label}</span>
                </figcaption>
              </figure>
            </Rise>
          ))}
        </div>
        <Rise>
          <p className="mt-10 max-w-2xl" style={{ color: G.muted }}>
            The redesign board shows an earlier pass. On the final screen, Quick Actions went from four buttons to three and Services grew to six tiles.
          </p>
        </Rise>
      </div>
      <ImageViewer images={BOARDS.map(b => ({ src: b.src, alt: b.alt }))} currentIndex={index} isOpen={open} onClose={() => setOpen(false)} onNavigate={setIndex} />
    </section>
  );
};

/* ───────────────────────── Light and dark ───────────────────────── */

export const Modes = () => {
  const [split, setSplit] = useState(50);
  return (
    <section className="py-24 lg:py-36" style={{ background: G.night, color: G.nightText, fontFamily: SANS }}>
      <div className="container-custom grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-20">
        <Rise>
          <Kicker color={G.orange}>Light and dark</Kicker>
          <H2>Built for both modes.</H2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: G.nightMuted }}>
            The same dashboard in dark and light. The orange balance card stays put, and the cards, lines and text switch around it. Drag across the phone to compare.
          </p>
        </Rise>

        <div className="mx-auto w-full" style={{ maxWidth: MODES_W }}>
          <div className="relative select-none" style={{ aspectRatio: '520 / 1203' }}>
            <img src={light} alt="The redesigned dashboard in light mode" width={520} height={1203} loading="lazy" className="absolute inset-0 h-full w-full" draggable={false} />
            <img
              src={dark}
              alt="The redesigned dashboard in dark mode"
              width={520}
              height={1203}
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5" style={{ left: `${split}%`, background: G.orange }}>
              <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-semibold text-white shadow-xl" style={{ background: G.orange, fontFamily: MONO }}>
                ⟷
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={e => setSplit(Number(e.target.value))}
              aria-label="Compare dark mode and light mode"
              aria-valuetext={`${split}% dark mode`}
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              style={{ touchAction: 'pan-y' }}
            />
          </div>
          <div className="mt-5 flex justify-between text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: MONO, color: G.nightMuted }}>
            <span>Dark</span>
            <span>Light</span>
          </div>
        </div>
      </div>
    </section>
  );
};
