import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import classicWelcome from '@/assets/westeros/classic-welcome.webp';
import newWelcome from '@/assets/westeros/new-welcome.webp';
import classicHome from '@/assets/westeros/classic-home.webp';
import newHome from '@/assets/westeros/new-home.webp';
import { BODY, CAST, DECISIONS, DISPLAY, FACTS, HOUSES, LIVE_URL, MODES, SHOWS, T, TINCTURES, TITLES, contrast, soloHost } from './data';
import { Arms, EASE, Embattled, ForgedShield, diaper } from './Heraldry';
import { PlayOne } from './Play';

/*
 * The page is blazoned: every section's field is one of the app's tinctures and its type obeys the rule of tincture,
 * metal on colour and colour on metal. Fields meet on an embattled line, as they do in the app.
 */

const H2 = ({ children, color }: { children: ReactNode; color: string }) => (
  <h2 className="max-w-3xl text-[clamp(2.5rem,5.6vw,4.6rem)] font-bold leading-[0.98]" style={{ fontFamily: DISPLAY, color }}>{children}</h2>
);

const Lead = ({ children, color, className = '' }: { children: ReactNode; color: string; className?: string }) => (
  <p className={`mt-6 max-w-[38rem] text-[1.125rem] leading-[1.65] ${className}`} style={{ color }}>{children}</p>
);

const Wrap = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
);

const inkOn = (field: string) => (contrast(field, T.argent) >= contrast(field, T.sable) ? T.argent : T.sable);

/* ───────────────────────── Hero ───────────────────────── */

export const Hero = () => {
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(reduce ? TITLES.length - 1 : 0);

  // After the shield is forged, a roundel fills for each title, Squire to Ruler of the Seven Kingdoms.
  useEffect(() => {
    if (reduce) { setStep(TITLES.length - 1); return; }
    setStep(0);
    const timers: number[] = [];
    for (let i = 1; i < TITLES.length; i++) timers.push(window.setTimeout(() => setStep(i), 1900 + i * 420));
    return () => timers.forEach(clearTimeout);
  }, [run, reduce]);

  return (
    <>
      <section className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24" style={{ background: T.azure, backgroundImage: diaper(T.argent, 0.1), color: T.argent, fontFamily: BODY }}>
        <Wrap className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h1 className="text-[clamp(3.6rem,10vw,8.5rem)] font-bold leading-[0.86]" style={{ fontFamily: DISPLAY }}>
              Westeros<br />Trivia
            </h1>
            <p className="mt-7 max-w-[34rem] text-[1.2rem] leading-[1.6]">
              A quiz game for fans of Game of Thrones, House of the Dragon and A Knight of the Seven Kingdoms, dressed as a roll of arms. I designed it, directed the build with AI, and it is live.
            </p>
            <dl className="mt-9 grid max-w-[34rem] grid-cols-2 gap-x-8 gap-y-5 border-t pt-6" style={{ borderColor: 'rgba(255,255,255,.35)' }}>
              {FACTS.map(f => (
                <div key={f.k}>
                  <dt className="text-sm" style={{ color: T.azureTint }}>{f.k}</dt>
                  <dd className="mt-1 text-[15px] font-bold leading-snug">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-[18px] px-6 text-[16px] font-bold outline-none transition-transform active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{ background: T.or, color: T.sable, boxShadow: `inset 0 -3px 0 ${T.orShade}`, ['--tw-ring-color' as string]: T.argent, ['--tw-ring-offset-color' as string]: T.azure }}
              >
                Play it live <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <a href="#play" className="inline-flex min-h-[44px] items-center text-[16px] font-bold underline decoration-1 underline-offset-[6px] outline-none focus-visible:ring-2" style={{ ['--tw-ring-color' as string]: T.argent }}>
                Answer a question here
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[22rem]">
            <button
              type="button"
              onClick={() => setRun(r => r + 1)}
              aria-label="Forge the shield again"
              className="block aspect-[112/128] w-full rounded-3xl outline-none focus-visible:ring-2"
              style={{ ['--tw-ring-color' as string]: T.argent }}
            >
              <ForgedShield step={step} run={run} />
            </button>
            <div className="mt-5 text-center" aria-live="off">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={step}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="text-[2rem] font-bold leading-none"
                  style={{ fontFamily: DISPLAY }}
                >
                  {TITLES[step].name}
                </motion.p>
              </AnimatePresence>
              <p className="mx-auto mt-3 max-w-[18rem] text-[15px] leading-snug" style={{ color: T.azureTint }}>
                Every title a player earns fills a roundel on the chief of their shield.
              </p>
            </div>
          </div>
        </Wrap>
      </section>
      <Embattled above={T.azure} below={T.ground} />
    </>
  );
};

/* ───────────────────────── The brief ───────────────────────── */

const SHOW_FIELD = { got: T.azure, hotd: T.gules, knight: T.vert } as const;

export const Brief = () => (
  <section className="py-20 lg:py-28" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
    <Wrap>
      <p className="max-w-5xl text-[clamp(2.2rem,5vw,4.2rem)] font-bold leading-[1.02]" style={{ fontFamily: DISPLAY }}>
        1,724 questions, each written three ways, across three shows.
      </p>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <p className="max-w-[36rem] text-[1.125rem] leading-[1.65]" style={{ color: T.ink2 }}>
            Most Game of Thrones quizzes cover the first show and treat the others as an afterthought. This one puts all three in one game, and a player can stick to one show or mix them, then pick the category, difficulty, length and timer.
          </p>
          <p className="mt-5 max-w-[36rem] text-[1.125rem] leading-[1.65]" style={{ color: T.ink2 }}>
            It is made for two kinds of player, weighted equally: the fan with a few minutes a day for the Daily Raven, and the group passing one phone round a living room or a watch party.
          </p>
        </div>
        <ul className="grid content-start gap-3">
          {(Object.keys(SHOWS) as (keyof typeof SHOWS)[]).map(s => (
            <li key={s} className="flex min-h-[64px] items-center justify-between gap-4 rounded-[18px] px-5" style={{ background: SHOW_FIELD[s], color: T.argent }}>
              <span className="text-[1.6rem] font-bold leading-tight" style={{ fontFamily: DISPLAY }}>{SHOWS[s]}</span>
              <span className="text-sm" style={{ color: T.argent }}>{s === 'got' ? 'azure' : s === 'hotd' ? 'gules' : 'vert'}</span>
            </li>
          ))}
          <li className="text-[15px] leading-snug" style={{ color: T.muted }}>Each show has its own tincture across the game. All three together are or.</li>
        </ul>
      </div>
    </Wrap>
  </section>
);

/* ───────────────────────── Play one ───────────────────────── */

export const Play = () => (
  <>
    <Embattled above={T.ground} below={T.sable} />
    <section id="play" className="scroll-mt-16 py-20 lg:py-28" style={{ background: T.sable, backgroundImage: diaper(T.or, 0.06), color: T.argent, fontFamily: BODY }}>
      <Wrap className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <H2 color={T.argent}>Answer one before you read on.</H2>
          <Lead color="#D4D6DC">
            These are real questions from the game, shown in its sable theme. Each one is written three ways, so a player who meets it again still has to read it. Try another wording to see.
          </Lead>
          <dl className="mt-8 grid max-w-[34rem] gap-4 text-[1.05rem] leading-snug">
            <div className="flex gap-4"><dt className="w-28 shrink-0 font-bold" style={{ color: T.or }}>Right</dt><dd style={{ color: '#D4D6DC' }}>A gold wax seal is struck on your answer.</dd></div>
            <div className="flex gap-4"><dt className="w-28 shrink-0 font-bold" style={{ color: T.or }}>Wrong</dt><dd style={{ color: '#D4D6DC' }}>The card cracks where you touched it, and the right answer lights like a candle.</dd></div>
            <div className="flex gap-4"><dt className="w-28 shrink-0 font-bold" style={{ color: T.or }}>Time's up</dt><dd style={{ color: '#D4D6DC' }}>Frost creeps in from the edges.</dd></div>
          </dl>
        </div>
        <PlayOne />
      </Wrap>
    </section>
    <Embattled above={T.sable} below={T.ground} />
  </>
);

/* ───────────────────────── Two looks ───────────────────────── */

const PAIRS = {
  welcome: { label: 'Welcome', classic: classicWelcome, heraldry: newWelcome },
  home: { label: 'Home', classic: classicHome, heraldry: newHome },
} as const;

export const TwoLooks = () => {
  const [pair, setPair] = useState<keyof typeof PAIRS>('welcome');
  const [split, setSplit] = useState(50);
  const p = PAIRS[pair];
  return (
    <section className="py-20 lg:py-28" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
      <Wrap className="grid items-center gap-12 lg:grid-cols-[1fr_auto]">
        <div>
          <H2 color={T.sable}>From dark fantasy to a roll of arms.</H2>
          <Lead color={T.ink2}>
            The first look was the category default: filming-location photos at night, drifting embers, gold glow, glass panels and Playfair Display. In December I rebuilt it on heraldry, which has kept marks readable at a distance for centuries with one rule: never metal on metal, never colour on colour.
          </Lead>
          <Lead color={T.ink2} className="!mt-4">
            The new look is light first, flat and rationed: one gold action per screen, azure for what is chosen, blackletter only for names and titles. Players who liked the old look can still choose it under Profile, Look.
          </Lead>
          <div role="group" aria-label="Screen to compare" className="mt-8 inline-flex rounded-full p-1" style={{ background: T.argent, boxShadow: `inset 0 0 0 1px ${T.line}55` }}>
            {(Object.keys(PAIRS) as (keyof typeof PAIRS)[]).map(k => (
              <button
                key={k}
                type="button"
                aria-pressed={pair === k}
                onClick={() => setPair(k)}
                className="min-h-[44px] rounded-full px-5 text-[15px] font-bold outline-none transition-colors focus-visible:ring-2"
                style={{ background: pair === k ? T.azureTint : 'transparent', color: pair === k ? T.azure : T.ink2, ['--tw-ring-color' as string]: T.azure }}
              >
                {PAIRS[k].label}
              </button>
            ))}
          </div>
        </div>

        <figure className="mx-auto" style={{ width: 'min(320px, 82vw, calc((100svh - 160px) * 0.556))' }}>
          <div className="relative overflow-hidden rounded-[44px] border-[8px]" style={{ borderColor: T.sable, aspectRatio: '540 / 972', background: T.sable }}>
            <img src={p.heraldry} alt={`The ${p.label} screen in the Heraldry look`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
            <img
              src={p.classic}
              alt={`The ${p.label} screen in the Classic look`}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              loading="lazy"
              decoding="async"
            />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px]" style={{ left: `calc(${split}% - 1.5px)`, background: T.or }}>
              <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[13px] font-bold" style={{ background: T.or, color: T.sable }}>⇆</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={e => setSplit(Number(e.target.value))}
              aria-label="Compare the Classic look, on the left, with the Heraldry look"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <figcaption className="mt-4 flex justify-between text-sm" style={{ color: T.ink2 }}>
            <span>Classic</span><span>Heraldry</span>
          </figcaption>
        </figure>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── The rule of tincture ───────────────────────── */

const Picker = ({ label, value, set }: { label: string; value: string; set: (v: string) => void }) => (
  <fieldset>
    <legend className="text-[15px] font-bold">{label}</legend>
    <div className="mt-3 flex flex-wrap gap-2">
      {TINCTURES.map(t => (
        <label key={t.hex} className="relative cursor-pointer">
          <input type="radio" name={label} value={t.hex} checked={value === t.hex} onChange={() => set(t.hex)} className="peer sr-only" />
          <span
            className="flex min-h-[44px] items-center gap-2 rounded-full py-1 pl-1 pr-4 text-[15px] transition-colors peer-checked:font-bold peer-focus-visible:ring-2"
            style={{ background: value === t.hex ? T.azureTint : T.ground, color: value === t.hex ? T.azure : T.sable, ['--tw-ring-color' as string]: T.azure }}
          >
            <span aria-hidden className="h-8 w-8 rounded-full" style={{ background: t.hex, boxShadow: `inset 0 0 0 1.5px ${T.line}` }} />
            {t.name}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export const Tincture = () => {
  const [field, setField] = useState<string>(T.gules);
  const [ink, setInk] = useState<string>(T.argent);
  const f = TINCTURES.find(t => t.hex === field)!;
  const i = TINCTURES.find(t => t.hex === ink)!;
  const ratio = contrast(field, ink);
  const lawful = f.kind !== i.kind;
  const verdict = lawful && ratio >= 4.5 ? 'Lawful and readable' : lawful ? 'Lawful, but too faint for text' : 'Breaks the rule';
  return (
    <section className="py-20 lg:py-28" style={{ background: T.argent, color: T.sable, fontFamily: BODY }}>
      <Wrap>
        <H2 color={T.sable}>Metal on colour. Colour on metal.</H2>
        <Lead color={T.ink2}>
          Two metals and four colours, each used flat. Every pair in the app was chosen by its measured contrast: 4.5 to 1 for text, 3 to 1 for large text and control edges. Try a pair. The ratio below is worked out live.
        </Lead>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div className="grid content-start gap-8">
            <Picker label="Field" value={field} set={setField} />
            <Picker label="Ink" value={ink} set={setInk} />
          </div>
          <div className="overflow-hidden rounded-[26px]" style={{ boxShadow: `0 0 0 1px ${T.line}55` }}>
            <motion.div className="grid min-h-[16rem] place-items-center p-8" animate={{ backgroundColor: field }} transition={{ duration: 0.35 }}>
              <motion.p className="text-center text-[clamp(2.4rem,5vw,3.6rem)] font-bold leading-none" style={{ fontFamily: DISPLAY }} animate={{ color: ink }} transition={{ duration: 0.35 }}>
                {i.name} on {f.name.toLowerCase()}
              </motion.p>
            </motion.div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 px-6 py-5" style={{ background: T.ground }} aria-live="polite">
              <p className="text-[1.05rem] font-bold" style={{ color: lawful && ratio >= 4.5 ? T.vert : '#A3241C' }}>{verdict}</p>
              <p className="tabular-nums" style={{ color: T.ink2 }}>{ratio.toFixed(2)} to 1</p>
            </div>
          </div>
        </div>
        <ul className="mt-14 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {TINCTURES.map(t => (
            <li key={t.hex} className="flex items-start gap-4">
              <span aria-hidden className="mt-1 h-10 w-10 shrink-0 rounded-[12px]" style={{ background: t.hex, boxShadow: `inset 0 0 0 1.5px ${T.line}` }} />
              <span>
                <span className="block text-[1.5rem] font-bold leading-none" style={{ fontFamily: DISPLAY }}>{t.name}</span>
                <span className="mt-1 block text-[15px] leading-snug" style={{ color: T.ink2 }}>{t.kind === 'metal' ? 'Metal' : 'Colour'}, {t.hex}. {t.says}</span>
              </span>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── Houses ───────────────────────── */

export const Houses = () => {
  const reduce = useReducedMotion();
  const [id, setId] = useState<(typeof HOUSES)[number]['id']>('stark');
  const h = HOUSES.find(x => x.id === id)!;
  const ink = inkOn(h.field);
  const soft = ink === T.argent ? 'rgba(255,255,255,.82)' : 'rgba(22,23,27,.78)';
  return (
    <>
      <Embattled above={T.argent} below={h.field} />
      <motion.section className="overflow-hidden py-20 lg:py-28" animate={{ backgroundColor: h.field, color: ink }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} style={{ fontFamily: BODY }}>
        <Wrap className="grid items-start gap-12 lg:grid-cols-[1fr_auto]">
          <div>
            <H2 color={ink}>Swear to a house.</H2>
            <Lead color={soft}>
              A player picks one of eight houses. Their shield takes its tinctures, and the ink on it, argent or sable, is chosen by measured contrast, so every house stays readable. Pick one and this whole section changes with it.
            </Lead>
            <div role="radiogroup" aria-label="House" className="mt-9 flex flex-wrap gap-3">
              {HOUSES.map(x => (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={x.id === id}
                  aria-label={`House ${x.name}`}
                  onClick={() => setId(x.id)}
                  className="rounded-[14px] p-1.5 outline-none transition-transform focus-visible:ring-2 active:scale-95"
                  style={{ background: x.id === id ? (ink === T.argent ? 'rgba(255,255,255,.22)' : 'rgba(22,23,27,.14)') : 'transparent', ['--tw-ring-color' as string]: ink }}
                >
                  <Arms field={x.field} charge={x.charge} letter={x.name[0]} size={44} />
                </button>
              ))}
            </div>
          </div>
          <div className="relative mx-auto h-[25rem] w-[15rem]" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={h.id}
                className="absolute inset-x-0 top-0 flex flex-col items-center pb-10 pt-8"
                style={{ background: T.sable, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 88%,0 100%)' }}
                initial={reduce ? false : { y: '-105%' }}
                animate={{ y: 0 }}
                exit={reduce ? undefined : { y: '-105%', transition: { duration: 0.3, ease: EASE } }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              >
                <Arms field={h.field} charge={h.charge} letter={h.name[0]} size={132} earned={3} />
                <p className="mt-5 text-[2.2rem] font-bold leading-none" style={{ fontFamily: DISPLAY, color: T.argent }}>{h.name}</p>
                <p className="mt-3 px-5 text-center text-[15px] leading-snug" style={{ color: '#D4D6DC' }}>{h.words}</p>
                <p className="mt-1 text-sm" style={{ color: '#A0A4AE' }}>{h.sigil}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </Wrap>
      </motion.section>
      <Embattled above={h.field} below={T.ground} />
    </>
  );
};

/* ───────────────────────── Cast ───────────────────────── */

export const Cast = () => {
  const [score, setScore] = useState(7);
  const host = soloHost(score, 10);
  const who = CAST.find(c => c.id === host.id)!;
  const reduce = useReducedMotion();
  return (
    <section className="py-20 lg:py-28" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
      <Wrap>
        <H2 color={T.sable}>Six people to play with.</H2>
        <Lead color={T.ink2}>
          The cast is original, drawn in code as SVG and framed in an arched window that nothing else in the app uses. None is based on an actor. Light falls from the left on every face, and each has one thing you can read at 56 pixels.
        </Lead>
        <ul className="mt-12 grid grid-cols-3 gap-4 sm:grid-cols-6">
          {CAST.map(c => {
            const on = c.id === host.id;
            return (
              <li key={c.id} className="text-center">
                <motion.div
                  className="mx-auto w-full max-w-[9rem] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                  animate={{ opacity: on ? 1 : 0.45, y: on ? -8 : 0, filter: on ? 'grayscale(0)' : 'grayscale(.6)' }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                  aria-hidden
                  dangerouslySetInnerHTML={{ __html: c.svg }}
                />
                <p className="mt-2 text-[1.35rem] font-bold leading-tight" style={{ fontFamily: DISPLAY }}>{c.name}</p>
                <p className="text-sm" style={{ color: T.muted }}>{c.role}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-12 grid items-center gap-8 rounded-[26px] p-6 sm:p-8 lg:grid-cols-[1fr_1.3fr]" style={{ background: T.argent, boxShadow: `0 0 0 1px ${T.line}40` }}>
          <div>
            <label htmlFor="wt-score" className="text-[15px] font-bold">Your Solo score: {score} of 10</label>
            <input
              id="wt-score"
              type="range"
              min={0}
              max={10}
              value={score}
              onChange={e => setScore(Number(e.target.value))}
              className="mt-4 h-11 w-full cursor-pointer"
              style={{ accentColor: T.azure }}
            />
            <p className="mt-2 text-sm" style={{ color: T.muted }}>Wren greets you on the start screen. Bram names the winner after a Party game.</p>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.blockquote
              key={host.id}
              initial={reduce ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.3, ease: EASE }}
              aria-live="polite"
            >
              <p className="text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.1]" style={{ fontFamily: DISPLAY }}>“{host.line}”</p>
              <footer className="mt-3 text-[15px]" style={{ color: T.ink2 }}>{who.name}, {who.when.toLowerCase()}</footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>
      </Wrap>
    </section>
  );
};

/* ───────────────────────── Modes ───────────────────────── */

export const Modes = () => {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  return (
    <>
      <Embattled above={T.ground} below={T.gules} />
      <section className="py-20 lg:py-28" style={{ background: T.gules, backgroundImage: diaper(T.argent, 0.07), color: T.argent, fontFamily: BODY }}>
        <Wrap>
          <H2 color={T.argent}>Alone on the bus, or passed round the room.</H2>
          <ul ref={ref} className="mt-12 grid gap-px overflow-hidden rounded-[26px] sm:grid-cols-2 lg:grid-cols-3" style={{ background: 'rgba(255,255,255,.28)' }}>
            {MODES.map((m, i) => (
              <motion.li
                key={m.name}
                className="p-6 sm:p-7"
                style={{ background: T.gules }}
                initial={reduce ? false : { opacity: 0 }}
                animate={seen ? { opacity: 1 } : undefined}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                <p className="text-[1.9rem] font-bold leading-none" style={{ fontFamily: DISPLAY }}>{m.name}</p>
                <p className="mt-3 text-[1.02rem] leading-[1.55]" style={{ color: 'rgba(255,255,255,.9)' }}>{m.line}</p>
              </motion.li>
            ))}
          </ul>
          <p className="mt-8 max-w-[40rem] text-[1.02rem] leading-[1.6]" style={{ color: 'rgba(255,255,255,.9)' }}>
            In Party and Online a player can pass a question on instead of guessing. They earn a point if a later player gets it right, and only an unpassed wrong answer costs a point. Solo never takes points away.
          </p>
        </Wrap>
      </section>
      <Embattled above={T.gules} below={T.ground} />
    </>
  );
};

/* ───────────────────────── Decisions ───────────────────────── */

export const Decisions = () => (
  <section className="py-20 lg:py-28" style={{ background: T.ground, color: T.sable, fontFamily: BODY }}>
    <Wrap>
      <H2 color={T.sable}>The calls behind it.</H2>
      <dl className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {DECISIONS.map(d => (
          <div key={d.h} className="border-t pt-5" style={{ borderColor: `${T.sable}30` }}>
            <dt className="text-[1.7rem] font-bold leading-tight" style={{ fontFamily: DISPLAY }}>{d.h}</dt>
            <dd className="mt-3 max-w-[36rem] text-[1.05rem] leading-[1.65]" style={{ color: T.ink2 }}>{d.p}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-16 max-w-[44rem] text-sm leading-relaxed" style={{ color: T.muted }}>
        Game of Thrones, House of the Dragon and A Knight of the Seven Kingdoms belong to their owners; this is a fan game with no official artwork, sigils or likenesses. The Classic look's photos are filming locations from Wikimedia Commons, credited in the app.
      </p>
    </Wrap>
  </section>
);
