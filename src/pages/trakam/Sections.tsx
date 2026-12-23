import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import RollingNumber from '@/components/RollingNumber';
import { CATEGORIES, DAYS_IN_MONTH, FONT, MONTH, START_SPEND, START_UNSORTED, T, TODAY, cat, naira } from './data';

const ease = [0.16, 1, 0.3, 1] as const;
const Eyebrow = ({ children, color = T.action }: { children: string; color?: string }) => (
  <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color }}>{children}</p>
);

/* ───────────── Your month, in colour ───────────── */
export const MonthInColour = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20% 0px' });
  const [active, setActive] = useState<number | null>(TODAY);
  const firstDow = (new Date(2026, 11, 1).getDay() + 6) % 7; // Monday first
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1)];
  // The same totals as Home: what each category holds, plus what still needs a category.
  const totals = [
    ...Object.entries(START_SPEND).map(([id, v]) => ({ k: { id, name: cat(id).name, dark: cat(id).dark }, v })),
    { k: { id: 'none', name: 'No category yet', dark: T.wait }, v: START_UNSORTED },
  ].sort((a, b) => b.v - a.v);
  const max = totals[0]?.v ?? 1;
  const a = active ? MONTH.find(d => d.day === active) : undefined;
  const dow = (d: number) => new Date(2026, 11, d).toLocaleDateString('en-GB', { weekday: 'long' });

  return (
    <section className="relative overflow-hidden py-24 lg:py-36" style={{ background: T.deep, color: T.text, fontFamily: FONT }}>
      <div className="container-custom grid items-center gap-16 lg:grid-cols-2">
        <div>
          <Eyebrow color="#cf69c3">Insights</Eyebrow>
          <h2 className="mt-4 text-[clamp(2.6rem,5.5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
            Your month,<br />
            <span style={{ background: 'linear-gradient(90deg,#e0457a,#e98a2a,#3fa65a,#1fa3bf,#3c8ce6,#a27bf0)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>in colour.</span>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed" style={{ color: T.muted }}>
            Each day takes the colour of where most of its money went. One look, and you know what kind of month it has been. Tap a day.
          </p>
          <div className="mt-10 space-y-3">
            {totals.map(({ k, v }, i) => (
              <div key={k.id} className="grid grid-cols-[8.5rem_1fr_5.5rem] items-center gap-4 text-sm">
                <span className="font-semibold">{k.name}</span>
                <span className="h-2.5 overflow-hidden rounded-full" style={{ background: T.line }}>
                  <motion.span className="block h-full rounded-full" style={{ background: k.dark, originX: 0 }}
                    initial={reduce ? false : { scaleX: 0 }} animate={inView ? { scaleX: v / max } : undefined}
                    transition={{ duration: 1, delay: 0.4 + i * 0.08, ease }} />
                </span>
                <span className="text-right tabular-nums" style={{ color: T.muted }}>{naira(v)}</span>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs" style={{ color: T.muted }}>Sample December, ₦181,740 so far, the same month as on Home. The pattern comes from the Insights screen in the file.</p>
        </div>

        <div ref={ref} className="w-full justify-self-center rounded-[2rem] border p-6 md:p-7 lg:justify-self-end" style={{ maxWidth: 'max(330px, min(520px, calc((100svh - 360px) * 1.4 + 104px)))', borderColor: T.line, background: 'rgba(21,26,51,.55)', boxShadow: '0 60px 120px -60px rgba(0,0,0,.8)' }}>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-extrabold tracking-[-0.03em]">December</p>
            <p className="text-sm tabular-nums" style={{ color: T.muted }}><strong style={{ color: T.text }}>₦181,740</strong> spent</p>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-2 text-center text-xs font-semibold" style={{ color: T.muted }} aria-hidden="true">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2">
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const m = MONTH.find(x => x.day === d);
              const col = m ? cat(m.cat).dark : undefined;
              const isToday = d === TODAY;
              return (
                <motion.button key={d} type="button"
                  onClick={() => m && setActive(d)}
                  disabled={!m}
                  aria-label={m ? `${dow(d)} ${d} December: ${naira(m.amount)}, mostly ${cat(m.cat).name}` : `${d} December, still to come`}
                  aria-pressed={active === d}
                  className="relative flex aspect-square items-center justify-center rounded-xl text-sm font-bold tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff] disabled:cursor-default"
                  style={{
                    background: col ?? 'rgba(243,244,250,.05)',
                    color: col ? '#0c1022' : 'rgba(243,244,250,.35)',
                    boxShadow: isToday ? `0 0 0 3px ${T.deep}, 0 0 0 5px ${T.text}` : active === d ? `0 0 0 2px ${T.text}` : undefined,
                  }}
                  initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: -12 }}
                  animate={inView ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                  transition={{ type: 'spring', stiffness: 300, damping: 18, delay: reduce ? 0 : 0.03 * d }}
                  whileHover={m && !reduce ? { y: -4, scale: 1.06 } : undefined}>
                  {d}
                </motion.button>
              );
            })}
          </div>
          <div className="mt-5 min-h-[3.5rem] rounded-2xl p-4 text-sm" style={{ background: 'rgba(243,244,250,.05)' }} aria-live="polite">
            {a ? (
              <p><strong>{dow(a.day)} {a.day} December:</strong> <span className="tabular-nums">{naira(a.amount)}</span>, mostly <span className="whitespace-nowrap font-semibold"><span aria-hidden="true" className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: cat(a.cat).dark }} />{cat(a.cat).name}</span>.{a.day === TODAY && ' Ringed: today.'}</p>
            ) : <p style={{ color: T.muted }}>Tap a coloured day to see what it cost.</p>}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ───────────── Key decisions ───────────── */
const DECISIONS = [
  { call: 'Read the alerts banks already send, not a bank login', why: 'Card spending comes from the debit alert emails in your connected inbox. No bank password needed.', cost: 'It only sees banks that send email alerts.', color: '#8e97ff' },
  { call: 'Ask, never guess, the category', why: 'A new payment waits as "Needs a category" until you pick one, so every total is one you agreed with.', cost: 'One tap of work for every payment.', color: '#1fa3bf' },
  { call: 'Work out cash spending, never ask you to type it', why: 'You report what is left, and the app subtracts. A withdrawal on its own is never counted as spending.', cost: 'Cash is only as good as your counts, so it is labelled "reported by you".', color: '#3fa65a' },
  { call: 'A tank instead of a chart', why: 'The whole-month card fills like a tank: the water is the money left, drawn to scale. Spending that ran ahead of the month shows as a yellow band, and going over turns the tank red.', cost: 'Moving water can pull the eye, so it settles after a few seconds and stays still with Reduce Motion on.', color: '#e98a2a' },
  { call: 'Category colours are for data only', why: 'Each category has its own colour in charts and lists, but never on a button, so colour always means a category.', cost: 'Twelve colours to keep distinct in both light and dark.', color: '#e0457a' },
];

export const Decisions = () => {
  const reduce = useReducedMotion();
  return (
    <section className="py-24 lg:py-36" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
      <div className="container-custom">
        <Eyebrow>Key decisions</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-[1] tracking-[-0.05em]">Five calls, and what each one costs.</h2>
        <ol className="mt-16">
          {DECISIONS.map((d, i) => (
            <motion.li key={d.call}
              initial={reduce ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }}
              transition={{ duration: 0.7, ease }}
              className="group grid gap-6 border-t py-10 md:grid-cols-[5rem_minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10" style={{ borderColor: T.line }}>
              <span className="text-5xl font-extrabold tracking-[-0.05em] tabular-nums transition-transform duration-500 group-hover:-translate-y-1" style={{ color: d.color }}>0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-bold leading-snug tracking-[-0.02em] md:text-3xl">{d.call}</h3>
                <p className="mt-3 leading-relaxed" style={{ color: T.muted }}>{d.why}</p>
              </div>
              <div className="self-start rounded-2xl border p-5" style={{ borderColor: T.line, background: 'rgba(21,26,51,.5)' }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: d.color }}>What it costs</p>
                <p className="mt-2 text-sm leading-relaxed">{d.cost}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};

/* ───────────── The design system ───────────── */
export const DesignSystem = () => {
  const reduce = useReducedMotion();
  const [dark, setDark] = useState(true);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (reduce || !auto) return;
    const id = setInterval(() => setDark(d => !d), 4200);
    return () => clearInterval(id);
  }, [reduce, auto]);
  const stats = [
    { v: 41, label: 'screens, each in light and dark' },
    { v: 44, label: 'colour tokens per theme, same names in both' },
    { v: 12, label: 'category colours, for data only' },
    { v: 11, label: 'spacing steps, plus 7 radius steps' },
  ];
  return (
    <motion.section className="py-24 lg:py-36" animate={{ backgroundColor: dark ? T.deep : '#f3f3f7', color: dark ? T.text : '#111114' }}
      transition={{ duration: reduce ? 0 : 0.4 }} style={{ fontFamily: FONT }}>
      <div className="container-custom">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow color={dark ? T.action : T.actionLight}>Design system</Eyebrow>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-[1] tracking-[-0.05em]">A colour for every category.</h2>
          </div>
          <button type="button" onClick={() => { setAuto(false); setDark(d => !d); }}
            className="rounded-full border px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
            style={{ borderColor: dark ? T.line : 'rgba(17,17,20,.15)' }} aria-pressed={!dark}>
            {dark ? 'Show light theme' : 'Show dark theme'}
          </button>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((k, i) => (
            <motion.li key={k.id} className="overflow-hidden rounded-2xl"
              initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.04, duration: 0.6, ease }}>
              <motion.div className="h-24 md:h-28" animate={{ backgroundColor: dark ? k.dark : k.light }} transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : i * 0.03 }} />
              <div className="p-3" style={{ background: dark ? T.card : '#fff' }}>
                <p className="text-sm font-bold">{k.name}</p>
                <p className="mt-0.5 font-mono text-[11px] uppercase" style={{ opacity: 0.75 }}>{dark ? k.dark : k.light}</p>
              </div>
            </motion.li>
          ))}
        </ul>
        <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="rounded-3xl p-8" style={{ background: dark ? T.card : '#fff' }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ opacity: 0.75 }}>Type · Plus Jakarta Sans</p>
            <p className="mt-4 text-6xl font-extrabold tracking-[-0.05em] tabular-nums">₦118,260</p>
            <p className="mt-2 text-xl font-bold">Left to spend</p>
            <p className="mt-1" style={{ opacity: 0.75 }}>₦181,740 spent of ₦300,000 · 20 days to go</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-8">
            {stats.map(s => (
              <div key={s.label} className="border-t py-5" style={{ borderColor: dark ? T.line : 'rgba(17,17,20,.12)' }}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block text-[clamp(2.75rem,6vw,4.5rem)] font-extrabold leading-none tracking-[-0.05em]"><RollingNumber value={s.v} /></span>
                  <span className="mt-2 block text-sm" style={{ opacity: 0.75 }} aria-hidden="true">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-8 text-xs" style={{ opacity: 0.75 }}>Counted in the Figma file.</p>
      </div>
    </motion.section>
  );
};

/* ───────────── How I shipped it ───────────── */
const PIPELINE = [
  { step: 'Research', me: 'Started from my own spending and talks with friends.', tool: 'ChatGPT helped me read the market and the people Trakam is for.', chips: ['ChatGPT'] },
  { step: 'Design', me: 'Designed every screen, the logo and onboarding.', tool: 'Figma and Claude Design, side by side.', chips: ['Figma', 'Claude Design'] },
  { step: 'Build', me: 'Made the product calls and directed the build.', tool: 'Claude Code wrote the frontend and backend.', chips: ['Claude Code'] },
  { step: 'Ship', me: 'Tested it as it grew. Testing kept the build moving.', tool: 'Render and Supabase host it. Resend sends the email.', chips: ['Render', 'Supabase', 'Resend'] },
];

export const Shipped = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const line = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);
  return (
    <section className="py-24 lg:py-36" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
      <div className="container-custom">
        <Eyebrow color={T.ok}>How I shipped it</Eyebrow>
        <h2 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-[1] tracking-[-0.05em]">
          I set the direction. <span style={{ color: T.muted }}>AI tools wrote the code.</span>
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: T.muted }}>
          I made every design and product call. Everything on this page works in the live app, except choosing how often the cash reminder asks.
        </p>
        <div ref={ref} className="relative mt-16">
          <div className="absolute left-0 right-0 top-[1.4rem] hidden h-px md:block" style={{ background: T.line }}>
            <motion.div className="h-full" style={{ scaleX: line, originX: 0, background: 'linear-gradient(90deg,#8e97ff,#1fa3bf,#3fa65a,#e98a2a)' }} />
          </div>
          <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
            {PIPELINE.map((p, i) => (
              <motion.li key={p.step} className="relative"
                initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ delay: i * 0.15, duration: 0.7, ease }}>
                <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-extrabold" style={{ borderColor: T.action, background: T.bg }}>0{i + 1}</span>
                <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em]">{p.step}</h3>
                <p className="mt-3 text-sm leading-relaxed"><span className="font-bold" style={{ color: T.action }}>Me: </span>{p.me}</p>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: T.muted }}><span className="font-bold" style={{ color: T.text }}>Tools: </span>{p.tool}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.chips.map(c => <span key={c} className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: T.card }}>{c}</span>)}
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

/* ───────────── What shipping taught me + the end ───────────── */
const LEARNED = [
  'Shipping a working product is a different game from design alone. There are many moving parts.',
  'I now understand how the backend fits together: email forwarding, webhooks, and hosting an API on Render.',
  'Testing is what lets you keep building without breaking what already works.',
  'Taking it to full production needs a team.',
];

export const Learned = () => {
  const reduce = useReducedMotion();
  return (
    <section className="py-24 lg:py-32" style={{ background: T.deep, color: T.text, fontFamily: FONT }}>
      <div className="container-custom grid gap-16 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <Eyebrow color="#e98a2a">What shipping taught me</Eyebrow>
          <ul className="mt-8">
            {LEARNED.map((l, i) => (
              <motion.li key={l} className="border-t py-6 text-xl font-semibold leading-snug tracking-[-0.02em] md:text-2xl" style={{ borderColor: T.line }}
                initial={reduce ? false : { opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6, ease }}>
                {l}
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="self-start rounded-3xl border p-8" style={{ borderColor: T.line, background: 'rgba(21,26,51,.6)' }}>
          <Eyebrow color={T.wait}>What's next</Eyebrow>
          <p className="mt-5 text-xl font-semibold leading-snug">Build the setting that lets you choose how often the cash reminder asks.</p>
          <p className="mt-3 text-sm" style={{ color: T.muted }}>It is already designed. Everything else on this page is live.</p>
        </div>
      </div>
    </section>
  );
};

export const TheEnd = ({ liveUrl }: { liveUrl: string }) => {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden py-28 lg:py-40" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2 flex">
        {CATEGORIES.map(k => <span key={k.id} className="flex-1" style={{ background: k.dark }} />)}
      </div>
      <div className="container-custom text-center">
        <motion.p initial={reduce ? false : { opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}
          className="text-[clamp(4rem,16vw,13rem)] font-extrabold leading-[0.9] tracking-[-0.07em]">
          trakam<span style={{ color: T.action }}>.</span>
        </motion.p>
        <p className="mx-auto mt-6 max-w-xl text-lg" style={{ color: T.muted }}>It is live. Sign up and point it at your own bank alerts.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href={liveUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-7 py-4 font-bold transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1022] focus-visible:ring-[#8e97ff]"
            style={{ background: T.action, color: '#0c1022', boxShadow: '0 18px 50px -16px rgba(142,151,255,.85)' }}>
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open the live app
          </a>
        </div>
      </div>
    </section>
  );
};
