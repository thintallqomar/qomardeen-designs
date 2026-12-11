import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ImageViewer from '@/components/ImageViewer';
import { WALPAY_CASE_STUDY as cs } from '@/content/builtInCaseStudies';
import websiteImg from '@/assets/walpay/frame-08.webp';
import { BODY, DISPLAY, MINT, MISSING_STATES, PURPLE, SHOTS, W, type Code } from './data';
import { Coin, CountUp, EASE, Eyebrow, H2, Phone, Rise, ShotView } from './ui';

/* ───────── The brief ───────── */

const Pair = ({ a, b, label }: { a: Code; b?: Code; label: string }) => (
  <div className="flex items-center gap-2" aria-hidden="true">
    <Coin code={a} size={40} ring />
    {b && (
      <>
        <svg viewBox="0 0 40 10" className="w-10" fill="none" stroke={W.nightMuted} strokeWidth="1.5" strokeLinecap="round"><path d="M2 5h34M31 1l5 4-5 4" /></svg>
        <Coin code={b} size={40} ring />
      </>
    )}
    <span className="sr-only">{label}</span>
  </div>
);

export const Brief = () => (
  <section className="relative overflow-hidden py-24 lg:py-36" style={{ background: W.night, color: W.nightText, fontFamily: BODY }}>
    <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 h-[40rem] w-[40rem]" style={{ background: 'radial-gradient(closest-side, rgba(94,54,106,.55), transparent)' }} />
    <div className="container-custom relative">
      <Eyebrow color={W.mint}>The brief</Eyebrow>
      <Rise>
        <p className="mt-8 max-w-5xl text-[clamp(2rem,4.4vw,4rem)] font-semibold leading-[1.08] tracking-[-0.035em] [text-wrap:balance]" style={{ fontFamily: DISPLAY }}>
          Many transfer apps turn every payment into naira or dollars the moment it lands.{' '}
          <span style={{ color: W.nightMuted }}>WalPay keeps it in the currency it arrived in, and lets you decide.</span>
        </p>
      </Rise>
      <div className="mt-16 grid gap-px overflow-hidden rounded-3xl md:grid-cols-3" style={{ background: W.nightLine }}>
        {[
          { t: 'Hold', b: 'Pounds, US and Canadian dollars, euros and naira sit side by side in one wallet.', p: <div className="flex -space-x-2"><Coin code="GBP" size={40} ring /><Coin code="USD" size={40} ring /><Coin code="CAD" size={40} ring /><Coin code="EUR" size={40} ring /><Coin code="NGN" size={40} ring /></div> },
          { t: 'Send as it is', b: 'Send pounds as pounds. No conversion, no rate, nothing lost on the way.', p: <Pair a="GBP" b="GBP" label="Pounds to pounds" /> },
          { t: 'Convert when you choose', b: 'Or turn them into naira, with both amounts and the rate on one screen first.', p: <Pair a="GBP" b="NGN" label="Pounds to naira" /> },
        ].map((c, i) => (
          <Rise key={c.t} delay={i * 0.1} className="h-full">
            <div className="flex h-full flex-col gap-8 p-8 md:p-10" style={{ background: W.night2 }}>
              {c.p}
              <div>
                <h3 className="text-2xl font-semibold tracking-[-0.02em]" style={{ fontFamily: DISPLAY }}>{c.t}</h3>
                <p className="mt-2 leading-relaxed" style={{ color: W.nightMuted }}>{c.b}</p>
              </div>
            </div>
          </Rise>
        ))}
      </div>
      <p className="mt-10 max-w-2xl text-lg leading-relaxed" style={{ color: W.nightMuted }}>
        Who it's for: people in the UK, the US and Canada who send money to family in Africa, and who may be paid in more than one currency themselves.
      </p>
    </div>
  </section>
);

/* ───────── Identity check ───────── */

const KYC = [SHOTS.kycSetup, SHOTS.kycEmail, SHOTS.kycBvn, SHOTS.kycCamera, SHOTS.kycUpload, SHOTS.kycFace, SHOTS.kycReview, SHOTS.kycVerified];

export const Identity = () => (
  <section className="relative overflow-hidden py-24 lg:py-32" style={{ background: `linear-gradient(180deg, ${W.plumDeep}, ${W.night})`, color: W.nightText, fontFamily: BODY }}>
    <div className="container-custom">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
        <div>
          <Eyebrow color={W.mint}>Identity check</Eyebrow>
          <H2>A checklist, not a wall of forms.</H2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: W.nightMuted }}>
            People get into the app first. Then one screen at a time: email, BVN, camera, ID, face. Each one says why it's needed, and the BVN screen says how to find a forgotten number.
          </p>
        </div>
        <Rise>
          <blockquote className="border-l-2 pl-6" style={{ borderColor: W.mint }}>
            <p className="text-xl font-medium leading-snug md:text-2xl" style={{ fontFamily: DISPLAY }}>"This typically takes a few seconds but can take up to 24 hours."</p>
            <footer className="mt-3 text-sm" style={{ color: W.nightMuted }}>The review screen. It tells the truth about the wait.</footer>
          </blockquote>
        </Rise>
      </div>
    </div>
    <div className="mt-16 overflow-x-auto pb-6 [scrollbar-width:thin]" tabIndex={0} role="region" aria-label="Identity check screens, scroll sideways">
      <ol className="flex w-max snap-x gap-6 px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
        {KYC.map((s, i) => (
          <li key={s.label} className="snap-start">
            <Rise delay={Math.min(i, 4) * 0.06} y={40}>
              <Phone width="clamp(190px, 19vw, 240px)" tone="dark"><ShotView shot={s} /></Phone>
              <p className="mt-4 flex items-baseline gap-2 text-sm">
                <span className="font-semibold tabular-nums" style={{ color: W.mint, fontFamily: DISPLAY }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ color: W.nightMuted }}>{s.label}</span>
              </p>
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

/* ───────── Key decisions ───────── */

type ListItem = { title: string; body: string; aside?: string };
const decisions = ((cs.body.blocks ?? []).find(b => b.type === 'list') as { items: ListItem[] } | undefined)?.items ?? [];

export const Decisions = () => (
  <section className="py-24 lg:py-36" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
    <div className="container-custom">
      <Eyebrow>Key decisions</Eyebrow>
      <H2>What I chose, and what it costs.</H2>
      <ol className="mt-16 border-t" style={{ borderColor: W.line }}>
        {decisions.map((d, i) => (
          <Rise key={d.title}>
            <li className="grid gap-6 border-b py-10 md:grid-cols-[5rem_minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-10" style={{ borderColor: W.line }}>
              <span className="text-5xl font-bold tracking-[-0.06em] tabular-nums" style={{ fontFamily: DISPLAY, color: W.lilac }}>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="text-2xl font-semibold tracking-[-0.02em]" style={{ fontFamily: DISPLAY }}>{d.title}</h3>
                <p className="mt-3 text-lg leading-relaxed" style={{ color: W.body }}>{d.body}</p>
              </div>
              {d.aside && (
                <div className="self-start rounded-2xl p-5" style={{ background: W.lilacSoft }}>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: W.plum }}>Trade-off</p>
                  <p className="mt-2 leading-relaxed" style={{ color: W.title }}>{d.aside}</p>
                </div>
              )}
            </li>
          </Rise>
        ))}
      </ol>
    </div>
  </section>
);

/* ───────── The missing states ───────── */

export const MissingStates = () => {
  const reduce = useReducedMotion();
  const total = MISSING_STATES.reduce((s, g) => s + g.count, 0);
  return (
    <section className="relative overflow-hidden py-24 lg:py-36" style={{ background: W.night, color: W.nightText, fontFamily: BODY }}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 h-[44rem] w-[44rem]" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.16), transparent)' }} />
      <div className="container-custom relative">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end">
          <div>
            <Eyebrow color={W.mint}>Going back for the missing states</Eyebrow>
            <p className="mt-6 text-[clamp(7rem,16vw,14rem)] font-bold leading-[0.85] tracking-[-0.07em]" style={{ fontFamily: DISPLAY, color: W.mint }}>
              <CountUp to={total} />
            </p>
            <p className="mt-2 text-xl font-semibold" style={{ fontFamily: DISPLAY }}>screens for when things go wrong</p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed" style={{ color: W.nightMuted }}>
            The original file covered the happy path well. In December 2026, after the contract, I went back through it for the moments when things go wrong. With Claude, I added {total} error, empty and edge screens, built from the same components. You played four of them above.
          </p>
        </div>

        <div className="mt-14 flex h-3 overflow-hidden rounded-full" role="img" aria-label={MISSING_STATES.map(g => `${g.group}: ${g.count}`).join(', ')}>
          {MISSING_STATES.map((g, i) => (
            <motion.span key={g.group} className="h-full origin-left" style={{ width: `${(g.count / total) * 100}%`, background: i % 2 ? '#5ddcba' : W.mint, opacity: 1 - i * 0.1 }}
              initial={reduce ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }} />
          ))}
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-3" style={{ background: W.nightLine }}>
          {MISSING_STATES.map((g, i) => (
            <Rise key={g.group} delay={(i % 3) * 0.08} className={`h-full ${i === MISSING_STATES.length - 1 && MISSING_STATES.length % 3 === 1 ? 'lg:col-span-3' : ''} ${i === MISSING_STATES.length - 1 && MISSING_STATES.length % 2 === 1 ? 'sm:col-span-2' : ''}`}>
              <div className="h-full p-7" style={{ background: W.night2 }}>
                <p className="flex items-baseline justify-between gap-4">
                  <span className="text-lg font-semibold" style={{ fontFamily: DISPLAY }}>{g.group}</span>
                  <span className="text-3xl font-bold tabular-nums tracking-[-0.04em]" style={{ fontFamily: DISPLAY, color: W.mint }}>{g.count}</span>
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {g.items.map(it => (
                    <li key={it} className="rounded-full border px-3 py-1 text-[13px]" style={{ borderColor: W.nightLine, color: W.nightMuted }}>{it}</li>
                  ))}
                </ul>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ───────── Design system ───────── */

const Scale = ({ name, steps, main }: { name: string; steps: readonly (readonly [string, string])[]; main: string }) => (
  <div>
    <p className="text-sm font-semibold" style={{ color: W.title }}>{name}</p>
    <div className="mt-3 flex h-40 overflow-hidden rounded-2xl md:h-52">
      {steps.map(([k, hex], i) => (
        <motion.div key={k} className="group relative flex flex-1 items-end justify-center pb-3 transition-[flex-grow] duration-300 hover:flex-[2.2]" style={{ background: hex }}
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.03 }}
          title={`${name} ${k} ${hex}`}>
          <span className="text-[10px] font-semibold tabular-nums md:text-xs" style={{ color: i < steps.length / 2 ? W.title : '#fff', writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
            {k}{k === main ? ' · main' : ''}<span className="hidden group-hover:inline"> {hex}</span>
          </span>
        </motion.div>
      ))}
    </div>
  </div>
);

export const DesignSystem = () => (
  <section className="py-24 lg:py-36" style={{ background: W.bg, color: W.title, fontFamily: BODY }}>
    <div className="container-custom">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <Eyebrow>Design system</Eyebrow>
          <H2>Plum for trust. Mint for money moving.</H2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed" style={{ color: W.body }}>
            Deep plum carries the brand and the text. Mint marks the one thing to do next, and money that's arrived. Everything sits on variables, so the error states I added later used the same tokens as the rest.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-6">
            {[[95, 'variables in 4 collections'], [82, 'colour variables'], [19, 'text styles'], [13, 'spacing steps, 8 to 120']].map(([n, l]) => (
              <div key={l as string} className="border-t pt-4" style={{ borderColor: W.line }}>
                <dt className="sr-only">{l as string}</dt>
                <dd>
                  <CountUp to={n as number} className="block text-5xl font-bold tracking-[-0.05em]" style={{ fontFamily: DISPLAY, color: W.plum }} />
                  <span className="mt-1 block text-sm" style={{ color: W.muted }}>{l as string}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-8">
          <Scale name="Purple" steps={PURPLE} main="500" />
          <Scale name="Mint" steps={MINT} main="500" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-6" style={{ boxShadow: `0 0 0 1px ${W.line} inset` }}>
              <p className="text-7xl font-bold leading-none tracking-[-0.05em]" style={{ fontFamily: DISPLAY }}>Aa</p>
              <p className="mt-4 font-semibold">Poppins</p>
              <p className="text-sm" style={{ color: W.muted }}>Headings and amounts. Bold 64, SemiBold 48 on the web.</p>
            </div>
            <div className="rounded-2xl bg-white p-6" style={{ boxShadow: `0 0 0 1px ${W.line} inset` }}>
              <p className="text-7xl font-semibold leading-none tracking-[-0.03em]" style={{ fontFamily: BODY }}>Aa</p>
              <p className="mt-4 font-semibold">Inter</p>
              <p className="text-sm" style={{ color: W.muted }}>Body, labels and every small number.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ───────── Website ───────── */

export const Website = ({ onOpen }: { onOpen: () => void }) => (
  <section className="py-24 lg:py-32" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
    <div className="container-custom">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-center">
        <div>
          <Eyebrow>The website</Eyebrow>
          <H2>A calculator up front, the app one tap away.</H2>
          <p className="mt-6 max-w-md text-lg leading-relaxed" style={{ color: W.body }}>
            The landing page leads with a live rate calculator, so people see what their family would get before anything else. Its main button sends them to download the app. About and Support pages back it up, in desktop, tablet and phone sizes.
          </p>
        </div>
        <Rise>
          <button type="button" onClick={onOpen} className="block w-full overflow-hidden rounded-3xl text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
            style={{ boxShadow: `0 0 0 1px ${W.line}, 0 50px 90px -60px rgba(47,27,53,.6)`, ['--tw-ring-color' as string]: W.plum }}
            aria-label="The WalPay website frame from the case study: open full screen">
            <img src={websiteImg} alt="The WalPay landing page with a transfer calculator in the hero" loading="lazy" decoding="async" className="block h-auto w-full" />
          </button>
          <p className="mt-3 text-sm" style={{ color: W.muted }}>The badges and figures on it are part of the design, not results I measured.</p>
        </Rise>
      </div>
    </div>
  </section>
);

/* ───────── My part ───────── */

type StepItem = { title: string; body: string };
const mine = (cs.body.blocks ?? []).find(b => b.type === 'steps') as { intro?: string; items: StepItem[] } | undefined;

export const MyPart = () => (
  <section className="py-24 lg:py-32" style={{ background: W.bg, color: W.title, fontFamily: BODY }}>
    <div className="container-custom">
      <div className="max-w-3xl">
        <Eyebrow>My part</Eyebrow>
        <H2>Ten months, research to handoff.</H2>
        {mine?.intro && <p className="mt-6 text-lg leading-relaxed" style={{ color: W.body }}>{mine.intro}</p>}
      </div>
      <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-4" style={{ background: W.line }}>
        {(mine?.items ?? []).map((s, i) => (
          <li key={s.title} className="p-7" style={{ background: W.card }}>
            <span className="text-sm font-semibold tabular-nums" style={{ color: W.mintText, fontFamily: DISPLAY }}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-6 text-xl font-semibold" style={{ fontFamily: DISPLAY }}>{s.title}</h3>
            <p className="mt-2 leading-relaxed" style={{ color: W.body }}>{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

/* ───────── Original frames ───────── */

export const Frames = ({ onOpen }: { onOpen: (i: number) => void }) => {
  const frames = cs.body.gallery ?? [];
  return (
    <section className="py-24 lg:py-32" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
      <div className="container-custom">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Eyebrow>The full file</Eyebrow>
            <H2>Every frame from the case study.</H2>
          </div>
          <p className="max-w-sm" style={{ color: W.muted }}>Tap one to see it full screen. A few still carry the app's first name, KaExchange, in small print.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {frames.map((f, i) => (
            <Rise key={f.src} delay={(i % 4) * 0.06}>
              <button type="button" onClick={() => onOpen(i)} className="group block w-full text-left focus:outline-none" aria-label={`${f.alt}: open full screen`}>
                <span className="block aspect-[4/3] overflow-hidden rounded-2xl transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-offset-2" style={{ background: '#efeaf0', ['--tw-ring-color' as string]: W.plum }}>
                  <img src={f.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
                </span>
                <span className="mt-3 flex items-baseline gap-2 text-sm">
                  <span className="font-semibold tabular-nums" style={{ color: W.mintText, fontFamily: DISPLAY }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-medium">{f.label || f.alt}</span>
                </span>
              </button>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
};

/** Full-screen viewer for the frames and the website image. */
export const useViewer = () => {
  const images = (cs.body.gallery ?? []).map(f => ({ src: f.src, alt: f.alt }));
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const viewer = <ImageViewer images={images} currentIndex={index} isOpen={open} onClose={() => setOpen(false)} onNavigate={setIndex} />;
  return { viewer, openAt: (i: number) => { setIndex(i); setOpen(true); }, websiteIndex: Math.max(0, images.findIndex(f => f.src === websiteImg)) };
};
