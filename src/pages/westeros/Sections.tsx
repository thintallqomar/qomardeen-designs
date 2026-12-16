import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, Check, Pause, Play as PlayIcon, RotateCcw } from 'lucide-react';
import classicWelcome from '@/assets/westeros/classic-welcome.webp';
import newWelcome from '@/assets/westeros/new-welcome.webp';
import classicHome from '@/assets/westeros/classic-home.webp';
import newHome from '@/assets/westeros/new-home.webp';
import { BODY, CAST, DECISIONS, DISPLAY, FACTS, HOUSES, LIVE_URL, MODES, SHOWS, T, TINCTURES, TITLES, contrast, soloHost } from './data';
import { Arms, EASE, SHIELD, diaper } from './Heraldry';
import { Night } from './Night';
import { PlayOne } from './Play';

/*
 * The page is blazoned: every section's field is one of the app's tinctures, and its type obeys the rule of tincture,
 * metal on colour and colour on metal. Two sections follow the scroll (the shield is forged, the old look gives way to
 * the new one); everything else answers the reader's hand. Under reduced motion every moving part rests.
 */

const NIGHT = '#0E0F13';
type MV = number | MotionValue<number>;

const Wrap = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>
);

const H2 = ({ children, color, className = '' }: { children: ReactNode; color: string; className?: string }) => (
  <h2 className={`text-[clamp(2.75rem,6.6vw,6.25rem)] font-bold leading-[0.92] ${className}`} style={{ fontFamily: DISPLAY, color }}>{children}</h2>
);

const Lead = ({ children, color, className = '' }: { children: ReactNode; color: string; className?: string }) => (
  <p className={`max-w-[36rem] text-[1.125rem] leading-[1.65] sm:text-[1.2rem] ${className}`} style={{ color }}>{children}</p>
);

const inkOn = (field: string) => (contrast(field, T.argent) >= contrast(field, T.sable) ? T.argent : T.sable);
const ring = (c: string, offset?: string) =>
  ({ ['--tw-ring-color' as string]: c, ...(offset ? { ['--tw-ring-offset-color' as string]: offset } : {}) }) as CSSProperties;

/** The or button: gold is kept for the one action that moves you on, as in the app. */
const OrButton = ({ href, children, offset }: { href: string; children: ReactNode; offset: string }) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    whileHover={{ y: -2 }}
    whileTap={{ y: 1, scale: 0.98 }}
    className="inline-flex min-h-[56px] items-center gap-2 rounded-[18px] px-7 text-[17px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    style={{ background: T.or, color: T.sable, boxShadow: `inset 0 -3px 0 ${T.orShade}`, ...ring(T.argent, offset) }}
  >
    {children}
  </motion.a>
);

/* A real iPhone: the screen is 393 x 852 pt, the body adds 3% each side, as on the WalPay and
   Trakam pages. Sizes run off the frame's own width (cqw), so it holds at every size. */
const PHONE_ASPECT = '1000 / 2098';
const Phone = ({ src, alt, className = '', style, shadow = true }: { src: string; alt: string; className?: string; style?: CSSProperties; shadow?: boolean }) => (
  <div className={className} style={{ containerType: 'inline-size', aspectRatio: PHONE_ASPECT, ...style }}>
    <div
      className="h-full w-full"
      style={{
        borderRadius: '16.2cqw',
        padding: '3cqw',
        background: 'linear-gradient(150deg,#4a4d57 0%,#1c1d22 30%,#0b0c0f 68%,#33353d 100%)',
        boxShadow: '0 0 0 1px rgba(255,255,255,.16) inset, 0 0 0 2px rgba(0,0,0,.55) inset' + (shadow ? ', 0 60px 100px -40px rgba(0,0,0,.8), 0 24px 40px -24px rgba(0,0,0,.6)' : ''),
      }}
    >
      <div className="relative overflow-hidden bg-black" style={{ borderRadius: '13.2cqw', aspectRatio: '393 / 852', isolation: 'isolate' }}>
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" decoding="async" />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 393 852" fill="#fff">
          <text x="51" y="35" fontSize="17" fontWeight="600" letterSpacing="-0.4" style={{ fontFamily: '-apple-system,"SF Pro Text","Inter",system-ui,sans-serif' }}>9:41</text>
          <rect x="134" y="11" width="125" height="37" rx="18.5" fill="#000" />
          <g transform="translate(285 22)">
            <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="6" width="3" height="6" rx="1" />
            <rect x="10" y="3.5" width="3" height="8.5" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" />
            <path d="M31 3.2a9.6 9.6 0 0 1 13.4 0l1.2-1.2a11.3 11.3 0 0 0-15.8 0zm2.4 2.4a6.2 6.2 0 0 1 8.6 0l1.2-1.2a7.9 7.9 0 0 0-11 0zm2.4 2.4a2.8 2.8 0 0 1 3.8 0l-1.9 1.9z" />
            <rect x="51.5" y="1" width="21" height="11" rx="3.4" fill="none" stroke="#fff" strokeOpacity=".4" />
            <rect x="53.5" y="3" width="17" height="7" rx="1.8" /><rect x="73.5" y="4.5" width="1.5" height="4" rx=".7" fillOpacity=".45" />
          </g>
          <rect x="127" y="838" width="139" height="5" rx="2.5" />
        </svg>
      </div>
    </div>
  </div>
);

/** A word whose letters are struck one at a time, like type set by hand. */
const Struck = ({ text, delay = 0, color }: { text: string; delay?: number; color?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span aria-hidden className="inline-block whitespace-nowrap" style={{ color }}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduce ? false : { opacity: 0, y: '0.32em', filter: 'blur(14px)', scale: 1.25 }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
          transition={{ delay: delay + i * 0.055, type: 'spring', stiffness: 260, damping: 18, mass: 0.9 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
};

/* ───────────────────────── Hero ───────────────────────── */

export const Hero = () => {
  const reduce = useReducedMotion();
  const up = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.9, ease: EASE } });
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28" style={{ background: NIGHT, color: T.argent, fontFamily: BODY }}>
      <Night />
      <Wrap className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <h1 aria-label="Westeros Trivia" className="text-[clamp(4.4rem,14vw,12.5rem)] font-bold leading-[0.8] tracking-[-0.01em]" style={{ fontFamily: DISPLAY }}>
            <Struck text="Westeros" delay={0.2} />
            <br />
            <Struck text="Trivia" delay={0.65} color={T.or} />
          </h1>
          <motion.p {...up(1.15)} className="mt-8 max-w-[34rem] text-[1.15rem] leading-[1.6] sm:text-[1.25rem]" style={{ color: '#D9DCE3' }}>
            A quiz game for all three Westeros shows, 1,724 questions deep, dressed as a roll of arms. I designed it, directed the build with AI, and it is live.
          </motion.p>
          <motion.dl {...up(1.3)} className="mt-9 grid max-w-[40rem] grid-cols-2 gap-x-8 gap-y-5 border-t pt-6 sm:grid-cols-4" style={{ borderColor: 'rgba(224,165,38,.35)' }}>
            {FACTS.map(f => (
              <div key={f.k}>
                <dt className="text-sm" style={{ color: T.or }}>{f.k}</dt>
                <dd className="mt-1 text-[15px] font-bold leading-snug">{f.v}</dd>
              </div>
            ))}
          </motion.dl>
          <motion.div {...up(1.45)} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
            <OrButton href={LIVE_URL} offset={NIGHT}>Play it live <ArrowUpRight className="h-5 w-5" aria-hidden /></OrButton>
            <a href="#play" className="group inline-flex min-h-[44px] items-center text-[17px] font-bold outline-none focus-visible:ring-2" style={ring(T.or)}>
              <span className="bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]" style={{ backgroundImage: `linear-gradient(${T.or},${T.or})` }}>
                Answer a question first
              </span>
            </a>
          </motion.div>
        </div>
        <motion.div
          className="relative mx-auto hidden lg:block"
          // The phone keeps to the screen: never taller than the space the header and padding leave.
          style={{ width: 'min(19rem, calc((100svh - 12rem) * 1000 / 2098))' }}
          initial={reduce ? false : { opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1.4, ease: EASE }}
        >
          <Phone src={newWelcome} alt="The Welcome screen of Westeros Trivia: an azure field with the game's shield, and below it Welcome back with the signed-in player and Continue" />
        </motion.div>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── House words, marching ───────────────────────── */

export const Words = () => {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const x = useMotionValue(0);
  const track = useRef<HTMLDivElement>(null);
  useAnimationFrame((_, dt) => {
    if (paused || reduce || !track.current) return;
    const half = track.current.scrollWidth / 2;
    let v = x.get() - dt * 0.06;
    if (v <= -half) v += half;
    x.set(v);
  });
  const row = (hidden: boolean) =>
    HOUSES.map(h => (
      <span key={h.id} aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-6 pr-10">
        <Arms field={h.field} charge={h.charge} letter={h.name[0]} size={40} />
        <span className="whitespace-nowrap text-[clamp(2rem,4.2vw,3.6rem)] font-bold leading-none">{h.words}</span>
      </span>
    ));
  return (
    <section aria-label="The words of the eight houses a player can swear to" className="relative overflow-hidden py-7" style={{ background: T.or, color: T.sable, fontFamily: DISPLAY }}>
      <motion.div ref={track} style={{ x }} className="flex w-max">
        {row(false)}
        {row(true)}
      </motion.div>
      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused(p => !p)}
          aria-label={paused ? 'Play the house words' : 'Pause the house words'}
          className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{ background: T.sable, color: T.or, fontFamily: BODY, ...ring(T.sable, T.or) }}
        >
          {paused ? <PlayIcon className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </button>
      )}
    </section>
  );
};

/* ───────────────────────── The brief ───────────────────────── */

const SHOW_FIELD = { got: T.azure, hotd: T.gules, knight: T.vert } as const;

const Count = ({ to, className }: { to: number; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen) return;
    if (reduce) { el.textContent = to.toLocaleString('en-GB'); return; }
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: v => { el.textContent = Math.round(v).toLocaleString('en-GB'); } });
    return () => c.stop();
  }, [seen, to, reduce]);
  return <span ref={ref} className={className}>{reduce ? to.toLocaleString('en-GB') : '0'}</span>;
};

export const Brief = () => {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref, { once: true, margin: '-20% 0px' });
  const reduce = useReducedMotion();
  return (
    <section className="py-24 lg:py-32" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
      <Wrap className="grid items-end gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="leading-[0.8]" style={{ fontFamily: DISPLAY }}>
            <span className="sr-only">1,724</span>
            <span aria-hidden>
              <Count to={1724} className="block text-[clamp(6rem,19vw,15rem)] font-bold tabular-nums" />
            </span>
          </p>
          <h2 className="mt-4 max-w-[34rem] text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.02]" style={{ fontFamily: DISPLAY }}>
            questions, each written three ways, across three shows.
          </h2>
          <Lead color={T.ink2} className="mt-7">
            Most quizzes cover the first show and treat the others as an afterthought. This one puts all three in one game, for the fan with a few minutes a day and for the group passing one phone round a watch party.
          </Lead>
        </div>
        <ul ref={ref} className="grid h-[min(62svh,520px)] grid-cols-3 gap-3 sm:gap-5" aria-label="The three shows">
          {(Object.keys(SHOWS) as (keyof typeof SHOWS)[]).map((s, i) => (
            <motion.li
              key={s}
              className="relative flex origin-top flex-col justify-start px-3 pt-10 sm:px-5 sm:pt-14"
              style={{ background: SHOW_FIELD[s], color: T.argent, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 88%,0 100%)' }}
              initial={reduce ? false : { scaleY: 0 }}
              animate={seen || reduce ? { scaleY: 1 } : undefined}
              transition={{ delay: i * 0.14, type: 'spring', stiffness: 90, damping: 14 }}
            >
              <span aria-hidden className="absolute inset-0" style={{ backgroundImage: diaper(T.argent, 0.12, 18) }} />
              <span aria-hidden className="absolute inset-x-0 top-0 h-3" style={{ background: T.or }} />
              <span className="relative text-[clamp(1.25rem,2.4vw,2rem)] font-bold leading-[1.02]" style={{ fontFamily: DISPLAY }}>{SHOWS[s]}</span>
            </motion.li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── Play one ───────────────────────── */

export const Play = () => {
  const x = useMotionValue(-999);
  const y = useMotionValue(-999);
  const sx = useSpring(x, { stiffness: 140, damping: 22 });
  const sy = useSpring(y, { stiffness: 140, damping: 22 });
  const mask = useMotionTemplate`radial-gradient(380px circle at ${sx}px ${sy}px, #000 0%, transparent 70%)`;
  const glow = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgba(224,165,38,.13), transparent 65%)`;
  return (
    <section
      id="play"
      className="relative scroll-mt-16 overflow-hidden py-24"
      style={{ background: NIGHT, color: T.argent, fontFamily: BODY }}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top); }}
      onPointerLeave={() => { x.set(-999); y.set(-999); }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: diaper(T.or, 0.05, 30) }} />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: diaper(T.or, 0.5, 30), WebkitMaskImage: mask, maskImage: mask }} />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glow }} />
      {/* The two columns share a top and a bottom edge: the heading starts level with the card, and the list of
          moments ends level with the card's controls. */}
      <Wrap className="relative grid items-start gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-stretch">
        <div className="flex flex-col">
          <H2 color={T.argent} className="lg:-mt-[0.2em]">Answer one before you read on.</H2>
          <Lead color="#C9CCD3" className="mt-6">
            Real questions from the game, in its sable theme. Each is written three ways, so a player who meets it again still has to read it.
          </Lead>
          <dl className="mt-9 grid max-w-[30rem] gap-3 lg:mt-auto lg:pt-6">
            {[
              { k: 'Right', v: 'A gold wax seal is stamped on your answer and a gold edge runs round it.', c: '#3FA46E' },
              { k: 'Wrong', v: 'The card cracks where you touched it, and the right answer lights like a candle.', c: '#E5534B' },
              { k: 'Time’s up', v: 'Frost creeps in from the edges.', c: T.dFocus },
              { k: 'A run', v: 'Embers at three in a row, dragonfire at five, a dragon’s pass at ten.', c: T.or },
              { k: 'The end', v: 'The trophy your score earns is forged in front of you.', c: '#E8C677' },
            ].map(r => (
              <div key={r.k} className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-t pt-3" style={{ borderColor: '#2A2D35' }}>
                <dt className="text-[1.5rem] font-bold leading-none" style={{ fontFamily: DISPLAY, color: r.c }}>{r.k}</dt>
                <dd className="text-[15px] leading-snug" style={{ color: '#D9DCE3' }}>{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="w-full max-w-[34rem] lg:justify-self-end">
          <PlayOne />
        </div>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── The shield, forged as you scroll ───────────────────────── */

const CHAPTERS = [
  { h: 'Draw the shield.', p: 'Every player and every house gets arms. One outline carries a house, a title and a score, from a list row to the Welcome screen.' },
  { h: 'Lay the field.', p: 'Azure is the welcome field and marks whatever is selected. The look is light first, with colour used flat and no glow.' },
  { h: 'Set the chief in or.', p: 'Gold is kept for one thing: the main action on each screen. If it is gold, it moves you on.' },
  { h: 'Strike the charge.', p: 'Grenze Gotisch is for names and titles only. Everything you read to play is set in Atkinson Hyperlegible Next.' },
  { h: 'Earn the roundels.', p: 'Right answers raise a player from Smallfolk to Ruler of the Seven Kingdoms, and each title fills a roundel on the chief.' },
] as const;

const SLOTS = TITLES.length - 1;
const GAP = 84 / SLOTS;

const ShieldArt = ({ outline, field, chiefY, chiefO, charge, chargeS, earned }: { outline: MV; field: MV; chiefY: MV; chiefO: MV; charge: MV; chargeS: MV; earned: number }) => (
  <svg viewBox="-6 2 112 111" className="h-full w-full overflow-visible" aria-hidden>
    <defs>
      <clipPath id="forge-clip"><path d={SHIELD} /></clipPath>
      <pattern id="forge-diaper" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M5 0L10 5L5 10L0 5Z" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth=".5" />
        <circle cx="5" cy="5" r=".6" fill="#fff" fillOpacity=".18" />
      </pattern>
    </defs>
    <path d={SHIELD} fill="none" stroke={T.argent} strokeOpacity={0.28} strokeWidth={1} strokeDasharray="2 3" />
    <g clipPath="url(#forge-clip)">
      <motion.g style={{ opacity: field }}>
        <rect width={100} height={116} fill={T.azure} />
        <rect width={100} height={116} fill="url(#forge-diaper)" />
      </motion.g>
      <motion.g style={{ y: chiefY, opacity: chiefO }}>
        <rect width={100} height={26} fill={T.or} />
        {Array.from({ length: SLOTS }, (_, i) => (
          <motion.circle
            key={i}
            cx={8 + GAP / 2 + i * GAP}
            cy={15}
            r={3.6}
            stroke={T.sable}
            strokeWidth={1.4}
            initial={false}
            animate={{ fill: i < earned ? T.sable : 'rgba(22,23,27,0)', strokeOpacity: i < earned ? 1 : 0.55, scale: i < earned ? 1 : 0.85 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            transition={{ type: 'spring', stiffness: 600, damping: 14 }}
          />
        ))}
      </motion.g>
      <motion.text
        x={50}
        y={86}
        textAnchor="middle"
        fontSize={50}
        fontWeight={700}
        fontFamily={DISPLAY}
        fill={T.argent}
        style={{ opacity: charge, scale: chargeS, transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        W
      </motion.text>
      <motion.path d={SHIELD} fill="none" stroke={T.or} strokeWidth={8} strokeLinejoin="round" style={{ pathLength: outline as MotionValue<number> }} />
    </g>
    <motion.path d={SHIELD} fill="none" stroke={T.argent} strokeWidth={1.6} strokeLinejoin="round" style={{ pathLength: outline as MotionValue<number> }} />
  </svg>
);

export const Forge = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const outline = useTransform(p, [0.02, 0.17], [0, 1]);
  const field = useTransform(p, [0.19, 0.3], [0, 1]);
  const chiefY = useTransform(p, [0.36, 0.46], [-30, 0]);
  const chiefO = useTransform(p, [0.36, 0.4], [0, 1]);
  const charge = useTransform(p, [0.52, 0.58], [0, 1]);
  const chargeS = useTransform(p, [0.52, 0.6], [2.4, 1]);
  const [chapter, setChapter] = useState(0);
  const [earned, setEarned] = useState(0);
  useMotionValueEvent(p, 'change', v => {
    setChapter(v < 0.18 ? 0 : v < 0.33 ? 1 : v < 0.5 ? 2 : v < 0.63 ? 3 : 4);
    setEarned(Math.max(0, Math.min(SLOTS, Math.floor((v - 0.64) / 0.036) + 1)));
  });

  if (reduce) {
    return (
      <section className="py-24" style={{ background: T.azure, backgroundImage: diaper(T.argent, 0.08), color: T.argent, fontFamily: BODY }}>
        <Wrap className="grid items-center gap-12 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <H2 color={T.argent}>A shield in five strokes.</H2>
            <ol className="mt-10 grid gap-6">
              {CHAPTERS.map(c => (
                <li key={c.h}>
                  <h3 className="text-[1.8rem] font-bold" style={{ fontFamily: DISPLAY, color: T.or }}>{c.h}</h3>
                  <p className="mt-2 max-w-[34rem] text-[1.05rem] leading-[1.6]" style={{ color: T.azureTint }}>{c.p}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto w-full max-w-[22rem]"><ShieldArt outline={1} field={1} chiefY={0} chiefO={1} charge={1} chargeS={1} earned={SLOTS} /></div>
        </Wrap>
      </section>
    );
  }

  const c = CHAPTERS[chapter];
  return (
    <section ref={ref} className="relative h-[480svh]" style={{ background: T.azure, color: T.argent, fontFamily: BODY }} aria-label="A shield in five strokes">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden" style={{ backgroundImage: diaper(T.argent, 0.07) }}>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 55% at 70% 50%, rgba(255,255,255,.12), transparent 70%)' }} />
        {/* On a wide screen the text and the shield share one stage: the heading starts level with the shield's top
            and the stroke bar ends level with its point. The stage sits in the space below the site header. */}
        <Wrap className="relative grid h-full grid-rows-[minmax(0,1fr)_auto] items-center gap-4 pb-10 pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:grid-rows-1 lg:gap-12 lg:pb-0 lg:pt-[4.5rem]">
          <div className="order-2 lg:order-1 lg:flex lg:h-[min(66svh,600px)] lg:flex-col">
            <h2 className="text-[clamp(2.2rem,4.6vw,4.2rem)] font-bold leading-[0.95]" style={{ fontFamily: DISPLAY }}>A shield in five strokes.</h2>
            <div className="relative mt-5 min-h-[10.5rem] sm:mt-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={chapter} initial={{ opacity: 0, y: 26, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -18, filter: 'blur(8px)' }} transition={{ duration: 0.45, ease: EASE }}>
                  <h3 className="text-[clamp(1.9rem,3.4vw,3rem)] font-bold leading-none" style={{ fontFamily: DISPLAY, color: T.or }}>{c.h}</h3>
                  <p className="mt-4 max-w-[30rem] text-[1.05rem] leading-[1.6] sm:text-[1.15rem]" style={{ color: T.azureTint }}>{c.p}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <ol className="mt-4 flex gap-2 lg:mt-auto" aria-label="Strokes">
              {CHAPTERS.map((ch, i) => (
                <li key={ch.h} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,.22)' }}>
                  <motion.span className="block h-full rounded-full" style={{ background: T.or }} initial={false} animate={{ width: i <= chapter ? '100%' : '0%' }} transition={{ duration: 0.5, ease: EASE }} />
                  <span className="sr-only">{ch.h}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative order-1 flex h-full min-h-0 flex-col items-center justify-center lg:order-2 lg:h-[min(66svh,600px)]">
            <div className="aspect-[112/111] min-h-0 w-auto flex-1 lg:h-full lg:flex-none">
              <ShieldArt outline={outline} field={field} chiefY={chiefY} chiefO={chiefO} charge={charge} chargeS={chargeS} earned={earned} />
            </div>
            <div className="mt-3 h-[2.6rem] text-center lg:absolute lg:inset-x-0 lg:top-full">
              <AnimatePresence mode="wait" initial={false}>
                {chapter === 4 && (
                  <motion.p key={earned} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }} className="text-[clamp(1.6rem,2.6vw,2.3rem)] font-bold leading-none" style={{ fontFamily: DISPLAY }}>
                    {TITLES[earned].name}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
};

/* ───────────────────────── Two looks, one giving way to the other ───────────────────────── */

const SCREENS = {
  welcome: { label: 'Welcome', heraldry: newWelcome, classic: classicWelcome },
  home: { label: 'Home', heraldry: newHome, classic: classicHome },
} as const;
type ScreenId = keyof typeof SCREENS;

const LOOK_TEXT = {
  classic: { h: 'Dark fantasy.', p: 'The first look was the category default: filming-location photos at night, drifting embers, gold glow, glass panels and Playfair Display.' },
  heraldry: { h: 'A roll of arms.', p: 'In December I rebuilt it on heraldry, which has kept marks readable at a distance for centuries with one rule: never metal on metal, never colour on colour. The old look stays under Profile, Look.' },
} as const;

const ScreenToggle = ({ screen, set }: { screen: ScreenId; set: (s: ScreenId) => void }) => (
  <div role="group" aria-label="Screen" className="inline-flex gap-1 rounded-full p-1" style={{ background: 'rgba(255,255,255,.12)' }}>
    {(Object.keys(SCREENS) as ScreenId[]).map(k => (
      <button
        key={k}
        type="button"
        aria-pressed={screen === k}
        onClick={() => set(k)}
        className="relative min-h-[44px] rounded-full px-5 text-[15px] font-bold outline-none focus-visible:ring-2"
        style={{ color: screen === k ? T.sable : T.argent, ...ring(T.or) }}
      >
        {screen === k && <motion.span layoutId="screen-pill" className="absolute inset-0 rounded-full" style={{ background: T.argent }} transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
        <span className="relative">{SCREENS[k].label}</span>
      </button>
    ))}
  </div>
);

export const TwoLooks = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bg = useTransform(p, [0.3, 0.7], ['#0B0C10', T.azure]);
  const cut = useTransform(p, [0.18, 0.82], [100, 0]);
  const clip = useMotionTemplate`inset(0 0 0 ${cut}%)`;
  const seam = useMotionTemplate`${cut}%`;
  const [look, setLook] = useState<'classic' | 'heraldry'>('classic');
  useMotionValueEvent(p, 'change', v => setLook(v < 0.5 ? 'classic' : 'heraldry'));
  const s = SCREENS[screen];

  if (reduce) {
    return (
      <section className="py-24" style={{ background: T.azure, color: T.argent, fontFamily: BODY }}>
        <Wrap>
          <H2 color={T.argent}>From dark fantasy to a roll of arms.</H2>
          <Lead color={T.azureTint} className="mt-6">{LOOK_TEXT.classic.p} {LOOK_TEXT.heraldry.p}</Lead>
          <div className="mt-8"><ScreenToggle screen={screen} set={setScreen} /></div>
          <div className="mt-10 grid max-w-[36rem] grid-cols-2 gap-6">
            <Phone src={s.classic} alt={`The ${s.label} screen in the Classic look`} />
            <Phone src={s.heraldry} alt={`The ${s.label} screen in the heraldry look`} />
          </div>
        </Wrap>
      </section>
    );
  }

  return (
    <motion.section ref={ref} className="relative h-[300svh]" style={{ background: bg, color: T.argent, fontFamily: BODY }} aria-label="From dark fantasy to a roll of arms">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <Wrap className="grid h-full grid-rows-[auto_minmax(0,1fr)] items-center gap-6 pb-8 pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:grid-rows-1 lg:gap-14 lg:py-0">
          <div>
            <h2 className="text-[clamp(2.4rem,5.4vw,5rem)] font-bold leading-[0.92]" style={{ fontFamily: DISPLAY }}>From dark fantasy to a roll of arms.</h2>
            <div className="relative mt-6 hidden min-h-[9.5rem] sm:block">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={look} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.4, ease: EASE }}>
                  <p className="text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-none" style={{ fontFamily: DISPLAY, color: T.or }}>{LOOK_TEXT[look].h}</p>
                  <p className="mt-3 max-w-[32rem] text-[1.08rem] leading-[1.6]" style={{ color: '#DCE3F0' }}>{LOOK_TEXT[look].p}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-6"><ScreenToggle screen={screen} set={setScreen} /></div>
          </div>
          <div className="flex h-full min-h-0 items-center justify-center">
            <div className="relative h-full max-h-[min(80svh,720px)]" style={{ aspectRatio: PHONE_ASPECT }}>
              <Phone src={s.classic} alt={`The ${s.label} screen in the Classic look`} className="absolute inset-0" />
              <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
                <Phone src={s.heraldry} alt={`The ${s.label} screen in the heraldry look`} className="absolute inset-0" shadow={false} />
              </motion.div>
              <motion.div aria-hidden className="absolute -bottom-3 -top-3 w-[3px] -translate-x-1/2" style={{ left: seam, background: T.or }}>
                <span className="absolute left-1/2 top-1/2 grid h-10 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center">
                  <svg viewBox="0 0 100 116" className="h-full w-full"><path d={SHIELD} fill={T.or} stroke={T.sable} strokeWidth={6} /></svg>
                </span>
              </motion.div>
            </div>
          </div>
        </Wrap>
      </div>
    </motion.section>
  );
};

/* ───────────────────────── The rule of tincture, live ───────────────────────── */

const Swatches = ({ label, value, set, on }: { label: string; value: string; set: (v: string) => void; on: string }) => {
  const ink = inkOn(on);
  return (
    <fieldset>
      <legend className="text-[15px] font-bold" style={{ color: ink }}>{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {TINCTURES.map(t => {
          const on2 = value === t.hex;
          return (
            <label key={t.hex} className="cursor-pointer">
              <input type="radio" name={label} value={t.hex} checked={on2} onChange={() => set(t.hex)} className="peer sr-only" />
              <motion.span
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex min-h-[44px] items-center gap-2 rounded-full py-1 pl-1 pr-4 text-[15px] font-bold peer-focus-visible:ring-2"
                style={{ background: on2 ? T.argent : 'transparent', color: on2 ? T.sable : ink, boxShadow: on2 ? `0 0 0 2px ${T.sable}` : `inset 0 0 0 1.5px ${ink}`, ...ring(ink) }}
              >
                <span aria-hidden className="h-8 w-8 rounded-full" style={{ background: t.hex, boxShadow: `inset 0 0 0 1.5px ${T.line}` }} />
                {t.name}
              </motion.span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export const Tincture = () => {
  const reduce = useReducedMotion();
  const [field, setField] = useState<string>(T.vert);
  const [ink, setInk] = useState<string>(T.argent);
  const f = TINCTURES.find(t => t.hex === field)!;
  const i = TINCTURES.find(t => t.hex === ink)!;
  const ratio = contrast(field, ink);
  const lawful = f.kind !== i.kind;
  const verdict = lawful && ratio >= 4.5 ? 'Lawful and readable' : lawful ? 'Lawful, but too faint for text' : 'Breaks the rule';
  const chrome = inkOn(field);
  const num = useRef<HTMLSpanElement>(null);
  const shown = useRef(ratio);
  useEffect(() => {
    const el = num.current;
    if (!el) return;
    const c = animate(shown.current, ratio, { duration: reduce ? 0 : 0.6, ease: EASE, onUpdate: v => { el.textContent = v.toFixed(2); shown.current = v; } });
    return () => c.stop();
  }, [ratio, reduce]);
  return (
    <motion.section className="relative overflow-hidden py-24 lg:py-32" initial={false} animate={{ backgroundColor: field }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} style={{ fontFamily: BODY }}>
      <Wrap>
        <H2 color={chrome}>Metal on colour. Colour on metal.</H2>
        <Lead color={chrome} className="mt-6">
          Two metals and four colours, each used flat. Every pair in the app was chosen by its measured contrast, 4.5 to 1 for text. Pick a field and an ink.
        </Lead>
        <div className="mt-12 min-h-[8rem] sm:min-h-[11rem]" aria-hidden>
          <motion.p
            key={`${field}${ink}`}
            initial={reduce ? false : lawful ? { opacity: 0, y: 30 } : { x: 0 }}
            animate={lawful ? { opacity: 1, y: 0 } : { x: reduce ? 0 : [0, -14, 12, -8, 6, 0] }}
            transition={{ duration: lawful ? 0.5 : 0.45, ease: EASE }}
            className="relative inline-block text-[clamp(3rem,9.5vw,8.5rem)] font-bold leading-[0.95]"
            style={{ fontFamily: DISPLAY, color: ink }}
          >
            {i.name} on {f.name.toLowerCase()}
            {!lawful && (
              <motion.span className="absolute left-0 right-0 top-1/2 h-[6px] origin-left" style={{ background: chrome }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.25, duration: 0.4, ease: EASE }} />
            )}
          </motion.p>
        </div>
        <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3" style={{ color: chrome }} aria-live="polite">
          <p className="text-[clamp(3rem,6vw,5rem)] font-bold leading-none tabular-nums">
            <span className="sr-only">{i.name} on {f.name.toLowerCase()}: </span>
            <span ref={num}>{ratio.toFixed(2)}</span><span className="text-[0.45em]"> to 1</span>
          </p>
          <p className="flex items-center gap-2 pb-2 text-[1.2rem] font-bold">
            {lawful && ratio >= 4.5 ? <Check className="h-6 w-6" aria-hidden /> : null}
            {verdict}
          </p>
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <Swatches label="Field" value={field} set={setField} on={field} />
          <Swatches label="Ink" value={ink} set={setInk} on={field} />
        </div>
      </Wrap>
    </motion.section>
  );
};

/* ───────────────────────── Houses, hung as banners ───────────────────────── */

const BANNER = 'M0 0H100V100L50 86L0 100Z';

export const Houses = () => {
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(0);
  const h = HOUSES[pick];
  const ink = inkOn(h.field);
  const rack = useRef<HTMLDivElement>(null);
  const seen = useInView(rack, { once: true, margin: '-20% 0px' });
  const move = (to: number) => {
    const n = (to + HOUSES.length) % HOUSES.length;
    setPick(n);
    rack.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <motion.section className="relative overflow-hidden py-24 lg:py-28" initial={false} animate={{ backgroundColor: h.field }} transition={{ duration: reduce ? 0 : 0.7, ease: EASE }} style={{ fontFamily: BODY }}>
      <Wrap>
        <H2 color={ink}>Swear to a house.</H2>
        <Lead color={ink} className="mt-6">A player picks one of eight houses. Their shield takes its tinctures, and the ink on it is chosen by measured contrast, so every house stays readable.</Lead>
        <div
          ref={rack}
          role="radiogroup"
          aria-label="House"
          className="mt-12 grid grid-cols-4 items-start gap-2 sm:gap-3 lg:grid-cols-8"
          onKeyDown={e => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(pick + 1); }
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(pick - 1); }
          }}
        >
          {HOUSES.map((house, n) => {
            const on = n === pick;
            return (
              <motion.button
                key={house.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`${house.name}, ${house.words}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setPick(n)}
                className="group relative origin-top rounded-md outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                style={ring(ink, h.field)}
                initial={reduce ? false : { scaleY: 0, opacity: 0 }}
                animate={seen || reduce ? { scaleY: 1, opacity: 1 } : undefined}
                transition={{ delay: n * 0.07, type: 'spring', stiffness: 110, damping: 13 }}
              >
                <span aria-hidden className="block h-2 rounded-full" style={{ background: inkOn(h.field) === T.argent ? 'rgba(255,255,255,.7)' : T.sable }} />
                <motion.span
                  aria-hidden
                  className="relative mx-auto flex h-[clamp(8rem,19vw,14.5rem)] w-[88%] flex-col items-center pt-[34%]"
                  whileHover={reduce ? undefined : { y: 4 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                >
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
                    <path d={BANNER} fill={house.field} stroke="rgba(0,0,0,.28)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    {on && (
                      <motion.path
                        key={house.id}
                        d={BANNER}
                        fill="none"
                        stroke={ink}
                        strokeWidth={3}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6, ease: EASE }}
                      />
                    )}
                  </svg>
                  <span className="relative text-[clamp(2.2rem,5vw,4rem)] font-bold leading-none" style={{ fontFamily: DISPLAY, color: house.charge }}>{house.name[0]}</span>
                </motion.span>
                <span className="mx-auto mt-2 block w-fit text-center text-[14px] font-bold sm:text-[15px]" style={{ color: ink, boxShadow: on ? `inset 0 -2px 0 ${ink}` : undefined }}>{house.name}</span>
              </motion.button>
            );
          })}
        </div>
        <div className="mt-10 min-h-[7rem]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={h.id} initial={reduce ? false : { opacity: 0, y: 20, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={reduce ? undefined : { opacity: 0, y: -14, filter: 'blur(10px)' }} transition={{ duration: 0.4, ease: EASE }} style={{ color: ink }}>
              <p className="text-[clamp(2.4rem,6vw,5.2rem)] font-bold leading-[0.95]" style={{ fontFamily: DISPLAY }}>{h.words}</p>
              <p className="mt-3 text-[1.05rem]">House {h.name}. Its charge: {h.sigil.toLowerCase()}.</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </Wrap>
    </motion.section>
  );
};

/* ───────────────────────── The cast ───────────────────────── */

export const Cast = () => {
  const reduce = useReducedMotion();
  const [score, setScore] = useState(7);
  const host = soloHost(score, 10);
  const who = CAST.find(c => c.id === host.id)!;
  return (
    <section className="relative overflow-hidden py-24 lg:py-32" style={{ background: NIGHT, color: T.argent, fontFamily: BODY }}>
      <Wrap>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.8fr]">
          <H2 color={T.argent}>Six people to play with.</H2>
          <Lead color="#C9CCD3">Drawn in code as SVG and framed in an arched window that nothing else in the app uses. None is based on an actor. Move your score and see who answers.</Lead>
        </div>
        <ul className="mt-14 grid grid-cols-3 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-6">
          {CAST.map(c => {
            const on = c.id === host.id;
            return (
              <li key={c.id} className="text-center">
                <motion.div
                  aria-hidden
                  className="relative mx-auto w-full max-w-[11rem] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                  initial={false}
                  animate={{ opacity: on ? 1 : 0.42, scale: on ? 1.06 : 0.96, y: on && !reduce ? -10 : 0, filter: on ? 'grayscale(0)' : 'grayscale(0.7)' }}
                  transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                  dangerouslySetInnerHTML={{ __html: c.svg }}
                />
                <p className="mt-3 text-[1.35rem] font-bold leading-none" style={{ fontFamily: DISPLAY, color: on ? T.or : T.argent }}>{c.name}</p>
                <p className="mt-1 text-[14px]" style={{ color: '#9EA3AE' }}>{c.role}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <label htmlFor="solo-score" className="flex items-baseline justify-between gap-4 text-[15px] font-bold">
              <span>Your Solo score</span>
              <span className="text-[2.6rem] leading-none tabular-nums" style={{ fontFamily: DISPLAY, color: T.or }}>{score} of 10</span>
            </label>
            <input id="solo-score" type="range" min={0} max={10} value={score} onChange={e => setScore(Number(e.target.value))} className="mt-4 h-11 w-full cursor-pointer accent-[#E0A526]" />
            <p className="mt-2 text-[14px]" style={{ color: '#9EA3AE' }}>{who.name} {who.when.charAt(0).toLowerCase() + who.when.slice(1)}</p>
          </div>
          <div className="min-h-[9rem]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.blockquote key={host.id} initial={reduce ? false : { opacity: 0, y: 18, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={reduce ? undefined : { opacity: 0, y: -12, filter: 'blur(8px)' }} transition={{ duration: 0.4, ease: EASE }}>
                <p className="text-[clamp(1.9rem,3.8vw,3.3rem)] font-bold leading-[1.02]" style={{ fontFamily: DISPLAY }}>“{host.line}”</p>
                <footer className="mt-3 text-[15px]" style={{ color: '#9EA3AE' }}>{who.name}, {who.role.toLowerCase()}</footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>
        </div>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── Modes, and the pass ───────────────────────── */

const PASSERS = [
  { n: 'Ada', field: T.azure },
  { n: 'Ben', field: T.vert },
  { n: 'Cal', field: T.sable },
] as const;

/** The pass rule, acted out once: Ada passes, Ben answers right, and Ada earns a point for the pass. */
const Pass = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-25% 0px' });
  const [stage, setStage] = useState(reduce ? 3 : 0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduce) { setStage(3); return; }
    if (!seen) return;
    setStage(0);
    const ts = [700, 1800, 2800].map((ms, n) => window.setTimeout(() => setStage(n + 1), ms));
    return () => ts.forEach(clearTimeout);
  }, [seen, run, reduce]);
  const lines = ['Ada has the question.', 'Ada passes it to Ben.', 'Ben answers right.', 'Ada earns a point for the pass.'];
  return (
    <div ref={ref} className="rounded-[28px] p-6 sm:p-8" style={{ background: 'rgba(0,0,0,.2)' }}>
      <div className="relative grid grid-cols-3 items-end gap-4 pt-12">
        {PASSERS.map((p, n) => (
          <div key={p.n} className="relative flex flex-col items-center">
            <AnimatePresence>
              {n === 0 && stage >= 3 && (
                <motion.span key="plus" initial={reduce ? false : { opacity: 0, y: 10, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }} className="absolute -top-11 text-[2rem] font-bold leading-none" style={{ fontFamily: DISPLAY, color: T.or }}>+1</motion.span>
              )}
              {n === 1 && stage >= 2 && (
                <motion.span key="tick" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 15 }} className="absolute -top-10 grid h-8 w-8 place-items-center rounded-full" style={{ background: T.vert, color: T.argent, boxShadow: `0 0 0 2px ${T.argent}` }}><Check className="h-5 w-5" aria-hidden /></motion.span>
              )}
            </AnimatePresence>
            <Arms field={p.field} charge={T.argent} letter={p.n[0]} size={64} />
            <span className="mt-2 text-[15px] font-bold">{p.n}</span>
          </div>
        ))}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-0 h-7 w-10 rounded-md"
          style={{ background: T.argent, boxShadow: `inset 0 -3px 0 ${T.or}` }}
          initial={false}
          animate={{ left: stage >= 1 ? '50%' : '16.67%', x: '-50%', opacity: stage >= 2 ? 0 : 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
        />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[1.05rem] font-bold" aria-live="polite">{lines[stage]}</p>
        {!reduce && (
          <button type="button" onClick={() => setRun(r => r + 1)} className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-bold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2" style={{ boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.6)', ...ring(T.argent) }}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Play the pass again
          </button>
        )}
      </div>
    </div>
  );
};

export const Modes = () => (
  <section className="relative overflow-hidden py-24 lg:py-32" style={{ background: T.gules, backgroundImage: diaper(T.argent, 0.07, 26), color: T.argent, fontFamily: BODY }}>
    <Wrap>
      <H2 color={T.argent} className="max-w-[60rem]">Alone on the bus, or passed round the room.</H2>
      <div className="mt-14 grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <ul className="border-t" style={{ borderColor: 'rgba(255,255,255,.3)' }}>
          {MODES.map(m => (
            <li key={m.name} className="group grid gap-2 border-b py-5 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8" style={{ borderColor: 'rgba(255,255,255,.3)' }}>
              <h3 className="text-[clamp(1.7rem,2.8vw,2.4rem)] font-bold leading-none transition-transform duration-300 group-hover:translate-x-2" style={{ fontFamily: DISPLAY }}>{m.name}</h3>
              <p className="text-[1.02rem] leading-[1.55]" style={{ color: '#FBE3E0' }}>{m.line}</p>
            </li>
          ))}
        </ul>
        {/* Starts on the same rule as the list, so "The pass" sits level with "Solo". */}
        <div className="border-t pt-5 lg:sticky lg:top-28 lg:self-start" style={{ borderColor: 'rgba(255,255,255,.3)' }}>
          <h3 className="text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-none" style={{ fontFamily: DISPLAY }}>The pass.</h3>
          <p className="mt-3 max-w-[28rem] text-[1.02rem] leading-[1.55]" style={{ color: '#FBE3E0' }}>
            In Party and Online a player can pass instead of guessing. They earn a point if a later player gets it right, and only an unpassed wrong answer costs a point. Solo never takes points away.
          </p>
          <div className="mt-8"><Pass /></div>
        </div>
      </div>
    </Wrap>
  </section>
);

/* ───────────────────────── Decisions ───────────────────────── */

const DECISION_FIELDS = [T.azure, T.gules, T.vert, T.sable, T.azure];

export const Decisions = () => (
  <section className="py-24 lg:py-32" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
    <Wrap className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <H2 color={T.sable}>The calls behind it.</H2>
      </div>
      <ul>
        {DECISIONS.map((d, n) => (
          <li key={d.h} className="grid grid-cols-[3.5rem_1fr] gap-5 border-t py-8 sm:grid-cols-[4.5rem_1fr] lg:first:border-t-0 lg:first:pt-0" style={{ borderColor: '#C9CDD4' }}>
            <Arms field={DECISION_FIELDS[n]} charge={T.argent} letter={String(n + 1)} size={52} />
            <div>
              <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-[1.02]" style={{ fontFamily: DISPLAY }}>{d.h}</h3>
              <p className="mt-3 max-w-[36rem] text-[1.05rem] leading-[1.65]" style={{ color: T.ink2 }}>{d.p}</p>
            </div>
          </li>
        ))}
      </ul>
    </Wrap>
  </section>
);

/* ───────────────────────── The close ───────────────────────── */

export const Close = () => (
  <section className="relative isolate flex min-h-[88svh] items-center overflow-hidden py-24" style={{ background: NIGHT, color: T.argent, fontFamily: BODY }}>
    <Night />
    <Wrap className="relative text-center">
      <p className="text-[clamp(3.2rem,10vw,9.5rem)] font-bold leading-[0.86]" style={{ fontFamily: DISPLAY }}>
        Know the stories.<br /><span style={{ color: T.or }}>Claim your throne.</span>
      </p>
      <p className="mx-auto mt-8 max-w-[30rem] text-[1.15rem] leading-[1.6]" style={{ color: '#D9DCE3' }}>The game opens from a link, with one free game before any account.</p>
      <div className="mt-10 flex justify-center"><OrButton href={LIVE_URL} offset={NIGHT}>Play Westeros Trivia <ArrowUpRight className="h-5 w-5" aria-hidden /></OrButton></div>
      <p className="mx-auto mt-14 max-w-[44rem] text-[13px] leading-[1.6]" style={{ color: '#8A8F9A' }}>
        Game of Thrones, House of the Dragon and A Knight of the Seven Kingdoms belong to their owners. This is a fan game with no official artwork, sigils or likenesses. The Classic look’s photos are filming locations from Wikimedia Commons, credited in the app.
      </p>
    </Wrap>
  </section>
);
