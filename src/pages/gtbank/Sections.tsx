import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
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
/** Hero: the redesign phone is 54% of this box, and the phone with its label is about 1.25 times the box's width tall. */
const HERO_W = fit(540, 92, 200, 0.8);
const MODES_W = fit(360, 82, 140);

const Kicker = ({ children, color = G.orangeText }: { children: ReactNode; color?: string }) => (
  <p className="text-xs font-medium uppercase tracking-[0.22em]" style={{ fontFamily: MONO, color }}>{children}</p>
);

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-4 max-w-4xl text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] tracking-[-0.02em]" style={{ fontFamily: SERIF }}>{children}</h2>
);

const TAG_TONES = {
  ink: { background: G.ink, color: '#fff' },
  orange: { background: G.orange, color: '#fff' },
  light: { background: '#fff', color: G.ink },
};

const Tag = ({ children, tone }: { children: ReactNode; tone: keyof typeof TAG_TONES }) => (
  <span
    className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em]"
    style={{ fontFamily: MONO, ...TAG_TONES[tone] }}
  >
    {children}
  </span>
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
    <section className="relative overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-24" style={{ background: G.paper, color: G.ink, fontFamily: SANS }}>
      <div className="container-custom grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
        <div>
          <Kicker>Practice redesign · GTBank mobile app</Kicker>
          <motion.h1
            className="mt-5 text-[clamp(3.25rem,6.4vw,6.5rem)] leading-[0.92] tracking-[-0.025em]"
            style={{ fontFamily: SERIF }}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="block lg:whitespace-nowrap">Same features.</span>
            <em className="block lg:whitespace-nowrap" style={{ color: G.orange }}>Easier to find.</em>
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

        {/* Before, faded and tilted, behind the redesign on GTCO orange. On wide screens the redesign's top lines up with the headline. */}
        <div className="relative mx-auto flex w-full items-start justify-center lg:mx-0 lg:ml-auto lg:pt-10" style={{ maxWidth: HERO_W }} aria-hidden="true">
          <span className="absolute right-[-10%] top-[46%] aspect-square w-[92%] -translate-y-1/2 rounded-full" style={{ background: G.orange }} />
          <motion.figure
            className="relative z-0 -mr-[14%] mt-[14%] w-[46%] -rotate-[5deg]"
            initial={reduce ? false : { opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
          >
            <img src={SCREENS.before.src} alt="" width={SCREENS.before.w} height={SCREENS.before.h} className="w-full grayscale-[70%] opacity-80 drop-shadow-xl" />
            <figcaption className="mt-4 flex justify-center"><Tag tone="light">Before</Tag></figcaption>
          </motion.figure>
          <motion.figure
            className="relative z-10 w-[54%] rotate-[3deg]"
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: EASE }}
          >
            <img src={SCREENS.after.src} alt="" width={SCREENS.after.w} height={SCREENS.after.h} className="w-full drop-shadow-2xl" />
            <figcaption className="mt-4 flex justify-center"><Tag tone="ink">After</Tag></figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
};

/* ───────────────────────── The audit, finding by finding ───────────────────────── */

type Screen = (typeof SCREENS)[keyof typeof SCREENS];

/** Width over height of a close-up strip, without the phone frame. */
const stripAspect = (screen: Screen, crop: { y: number; h: number }) => (screen.w * screen.inner.w) / (screen.h * crop.h);

/**
 * A close-up of one strip of a phone screen, cut from the full image with CSS, without the phone frame.
 * It sits on a tinted panel and scales to fit it. Both panels of a finding share one shape (`box`),
 * taken from the taller strip, so the strips fill their panels and sit level with each other.
 */
const CloseUp = ({ screen, crop, alt, tint, box }: { screen: Screen; crop: { y: number; h: number }; alt: string; tint: string; box: number }) => {
  const aspect = stripAspect(screen, crop);
  return (
    <div className="relative overflow-hidden rounded-[1.5rem]" style={{ background: tint, aspectRatio: box.toFixed(3) }}>
      <div className="absolute inset-4 flex items-center justify-center sm:inset-7" style={{ containerType: 'size' }}>
        <div
          role="img"
          aria-label={alt}
          className="relative overflow-hidden rounded-xl"
          style={{
            width: `min(100cqw, calc(100cqh * ${aspect.toFixed(4)}))`,
            aspectRatio: aspect.toFixed(4),
            background: screen.bg,
            boxShadow: '0 1px 2px rgba(26,20,16,0.08), 0 18px 40px -18px rgba(26,20,16,0.35)',
          }}
        >
          <img
            src={screen.src}
            alt=""
            width={screen.w}
            height={screen.h}
            loading="lazy"
            decoding="async"
            className="absolute"
            style={{
              maxWidth: 'none',
              width: `${10000 / screen.inner.w}%`,
              height: `${10000 / crop.h}%`,
              left: `${(-screen.inner.x * 100) / screen.inner.w}%`,
              top: `${(-crop.y * 100) / crop.h}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

const pad = (n: number) => String(n).padStart(2, '0');

export const Audit = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const f = FINDINGS[active];
  /* The panel shape follows the taller of the two strips, kept between a square-ish and a wide panel. */
  const box = Math.min(2.6, Math.max(1.15, Math.min(stripAspect(SCREENS.before, f.cropBefore), stripAspect(SCREENS.after, f.cropAfter)) * 1.06));
  const last = FINDINGS.length - 1;
  const go = (i: number) => setActive(Math.min(last, Math.max(0, i)));
  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = Math.min(last, Math.max(0, active + (e.key === 'ArrowRight' ? 1 : -1)));
      setActive(next);
      (e.currentTarget.querySelectorAll('[role="tab"]')[next] as HTMLElement | undefined)?.focus();
    }
  };

  return (
    <section id="audit" className="scroll-mt-16 py-20 lg:py-32" style={{ background: G.paperDeep, color: G.ink, fontFamily: SANS }}>
      <div className="container-custom">
        <Rise className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <Kicker>The audit</Kicker>
            <H2>Five problems. <em style={{ color: G.orangeText }}>Five fixes.</em></H2>
          </div>
          <p className="max-w-xl text-lg leading-relaxed lg:pb-2" style={{ color: G.body }}>
            {VERDICT.before} Each problem below sits next to the part of the redesign that answers it.
          </p>
        </Rise>

        {/* One tab per finding. Phones scroll the row sideways; wide screens show all five. */}
        <div
          role="tablist"
          aria-label="Findings"
          onKeyDown={onKey}
          className="-mx-4 mt-12 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:mt-14 lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0"
          style={{ scrollbarWidth: 'none' }}
        >
          {FINDINGS.map((x, i) => {
            const on = i === active;
            return (
              <button
                key={x.problem}
                type="button"
                role="tab"
                id={`gtb-tab-${i}`}
                aria-selected={on}
                aria-controls="gtb-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className="relative flex min-w-[10.5rem] shrink-0 snap-start flex-col items-start gap-2 rounded-2xl border px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:min-w-0"
                style={{ borderColor: on ? G.ink : G.line, background: on ? G.ink : G.card, color: on ? '#fff' : G.ink }}
              >
                <span className="text-xs" style={{ fontFamily: MONO, color: on ? G.orange : G.muted }}>{pad(i + 1)}</span>
                <span className="text-sm font-semibold leading-snug">{x.problem}</span>
              </button>
            );
          })}
        </div>

        {/* The finding: the old screen beside the new one, each with its words underneath. */}
        <div
          id="gtb-panel"
          role="tabpanel"
          aria-labelledby={`gtb-tab-${active}`}
          className="mt-4 rounded-[2rem] p-4 sm:p-6 lg:p-10"
          style={{ background: G.card, boxShadow: '0 1px 0 rgba(26,20,16,0.04), 0 30px 60px -40px rgba(26,20,16,0.35)' }}
        >
          {/* A new key on each finding replays the fade in, with no exit step, so the panel never collapses between findings. */}
          <motion.div key={active} {...fade} transition={{ duration: 0.35, ease: EASE }} className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
              <div className="lg:col-start-1 lg:row-start-1">
                <div className="mb-3 flex items-center justify-between">
                  <Tag tone="ink">Before</Tag>
                  <span className="text-xs" style={{ fontFamily: MONO, color: G.muted }}>Problem {pad(active + 1)}</span>
                </div>
                <CloseUp screen={SCREENS.before} crop={f.cropBefore} tint="#e4ddd2" box={box} alt={`The old GTBank dashboard, close up: ${f.problem.toLowerCase()}`} />
              </div>
              <div className="pb-6 lg:col-start-1 lg:row-start-2 lg:pb-0">
                <h3 className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.05]" style={{ fontFamily: SERIF }}>{f.problem}</h3>
                <p className="mt-3 max-w-md leading-relaxed" style={{ color: G.body }}>{f.problemBody}</p>
              </div>

              <div className="relative lg:col-start-2 lg:row-start-1">
                {/* The arrow from problem to fix sits in the gap between the two close-ups. */}
                <span
                  aria-hidden="true"
                  className="absolute -left-8 top-[calc(50%+1.25rem)] z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-lg lg:grid"
                  style={{ background: G.orange }}
                >
                  <ArrowRight className="h-5 w-5" />
                </span>
                <div className="mb-3 flex items-center justify-between">
                  <Tag tone="orange">After</Tag>
                  <span className="text-xs" style={{ fontFamily: MONO, color: G.orangeText }}>Fix {pad(active + 1)}</span>
                </div>
                <CloseUp screen={SCREENS.after} crop={f.cropAfter} tint={G.orangeSoft} box={box} alt={`The redesigned dashboard, close up: ${f.fix.toLowerCase()}`} />
              </div>
              <div className="lg:col-start-2 lg:row-start-2">
                <h3 className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.05]" style={{ fontFamily: SERIF }}>
                  <em style={{ color: G.orangeText }}>{f.fix}</em>
                </h3>
                <p className="mt-3 max-w-md leading-relaxed" style={{ color: G.body }}>{f.fixBody}</p>
              </div>
          </motion.div>

          <div className="mt-8 flex items-center justify-between border-t pt-5" style={{ borderColor: G.line }}>
            <p className="text-sm" style={{ fontFamily: MONO, color: G.muted }}>
              <span style={{ color: G.ink }}>{pad(active + 1)}</span> / {pad(FINDINGS.length)}
            </p>
            <div className="flex gap-2">
              {[
                { label: 'Previous finding', to: active - 1, off: active === 0, Icon: ArrowLeft },
                { label: 'Next finding', to: active + 1, off: active === last, Icon: ArrowRight },
              ].map(({ label, to, off, Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(to)}
                  disabled={off}
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-35"
                  style={{ borderColor: G.line, color: G.ink }}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <Rise>
          <p className="mx-auto mt-14 max-w-3xl text-center text-[clamp(1.5rem,2.6vw,2.25rem)] leading-snug" style={{ fontFamily: SERIF }}>
            “{VERDICT.after}”
          </p>
        </Rise>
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
