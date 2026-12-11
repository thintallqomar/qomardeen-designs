import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ExternalLink, Mail } from 'lucide-react';
import { PhoneShell, ScreenView, fitPhone } from './Phone';
import { FONT, SCREENS, T, naira } from './data';

/** Debit alerts as a bank emails them (sample amounts). They fly from the inbox into the phone. */
const INBOX = [
  { amount: 2500, merchant: 'POS PURCHASE MAMA PUT', time: '12:42' },
  { amount: 3520, merchant: 'NETFLIX', time: '14:35' },
  { amount: 11000, merchant: 'TRANSFER TO CHIDI OKAFOR', time: '16:10' },
  { amount: 7500, merchant: 'MARKET', time: '19:20' },
  { amount: 1000, merchant: 'AIRTIME TOP-UP', time: '20:05' },
];

const FACTS = [
  ['Role', 'Solo designer, directed the AI build'],
  ['Platform', 'Web app for phones, light and dark'],
  ['Status', 'Live. One setting still to build'],
  ['Tools', 'Figma, Claude Design, Claude Code'],
];

const Hero = ({ liveUrl }: { liveUrl: string }) => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI(n => n + 1), 2600);
    return () => clearInterval(id);
  }, [reduce]);
  const mail = INBOX[i % INBOX.length];
  const pile = [1, 2, 3].map(k => INBOX[(i + k) % INBOX.length]);

  const { scrollY } = useScroll();
  const phoneY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : -80]);
  const wordY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120]);

  return (
    <section className="relative isolate overflow-hidden" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
      {/* Category-colour light, drifting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div className="absolute -left-60 -top-20 h-[60rem] w-[60rem]" style={{ background: 'radial-gradient(closest-side, rgba(224,69,122,.22), transparent)', willChange: 'transform' }}
          animate={reduce ? undefined : { x: [0, 80, 0], y: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute right-[-20rem] top-[-20rem] h-[70rem] w-[70rem]" style={{ background: 'radial-gradient(closest-side, rgba(142,151,255,.25), transparent)', willChange: 'transform' }}
          animate={reduce ? undefined : { x: [0, -60, 0], y: [0, 60, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute bottom-[-24rem] left-1/4 h-[54rem] w-[54rem]" style={{ background: 'radial-gradient(closest-side, rgba(31,163,191,.18), transparent)', willChange: 'transform' }}
          animate={reduce ? undefined : { x: [0, 50, 0] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
        <div className="absolute inset-x-0 bottom-0 h-48" style={{ background: `linear-gradient(to bottom, transparent, ${T.bg})` }} />
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'radial-gradient(ellipse at 60% 40%, black, transparent 75%)' }} />
      </div>

      {/* Giant wordmark behind everything */}
      <motion.p aria-hidden="true" style={{ y: wordY, willChange: 'transform' }}
        className="pointer-events-none absolute -bottom-[0.18em] left-1/2 -z-10 -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_35%,transparent_80%)] select-none whitespace-nowrap text-[30vw] font-extrabold leading-none tracking-[-0.07em] text-transparent [-webkit-text-stroke:1px_rgba(243,244,250,0.09)]">
        trakam.
      </motion.p>

      <div className="container-custom relative pb-24 pt-28 md:pt-32 lg:pb-32">
        <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <motion.p initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: T.line, color: T.muted }}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: T.ok }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: T.ok }} />
              </span>
              Case study · a live web app I designed and shipped
            </motion.p>
            <h1 className="mt-6 text-[clamp(2.6rem,min(4.45vw,7.2svh),4.5rem)] font-extrabold leading-[0.98] tracking-[-0.05em]">
              {['Your bank emails', 'every debit.'].map((line, k) => (
                <motion.span key={line} className="block [text-wrap:balance]" initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 + k * 0.12, ease: [0.16, 1, 0.3, 1] }}>
                  {line}
                </motion.span>
              ))}
              <motion.span className="block [text-wrap:balance]" initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
                style={{ background: 'linear-gradient(90deg,#8e97ff,#cf69c3 45%,#e98a2a)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                Trakam adds it up.
              </motion.span>
            </h1>
            <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-7 max-w-xl text-lg leading-relaxed md:text-xl" style={{ color: T.muted }}>
              Bank alerts pile up in your inbox, and cash leaves no record. Trakam turns both into one monthly budget. I designed it and directed AI tools to ship it as a live web app.
            </motion.p>
            <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }} className="mt-9 flex flex-wrap gap-3">
              <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1022] focus-visible:ring-[#8e97ff]"
                style={{ background: T.action, color: '#0c1022', boxShadow: '0 18px 40px -16px rgba(142,151,255,.8)' }}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open the live app
              </a>
              <a href="#try-trakam"
                className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-bold transition-colors hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                style={{ borderColor: T.line, color: T.text }}>
                <ArrowDown className="h-4 w-4" aria-hidden="true" /> Try it on this page
              </a>
            </motion.div>
            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {FACTS.map(([k, v], n) => (
                <motion.div key={k} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 + n * 0.06 }}
                  className="border-t pt-3" style={{ borderColor: T.line }}>
                  <dt className="text-xs font-semibold uppercase tracking-widest" style={{ color: T.action }}>{k}</dt>
                  <dd className="mt-1.5 text-sm font-medium leading-snug">{v}</dd>
                </motion.div>
              ))}
            </dl>
          </div>

          {/* Inbox → phone */}
          <div className="relative mx-auto h-[calc(var(--hp)*2.2+160px)] w-full sm:h-[600px] max-w-[560px] md:h-[min(680px,calc(100svh-10rem))] md:min-h-[500px] lg:self-start" style={{ ['--hp' as string]: fitPhone(300, 64, 190, 210) }} role="img" aria-label="Debit alert emails fly out of an inbox and land in Trakam, where each one waits for a category">
            {/* The inbox pile */}
            <div className="absolute left-0 top-6 z-10 w-[82%] sm:w-[min(46%,calc(100%-var(--hp)-14px))]" aria-hidden="true">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold" style={{ color: T.muted }}><Mail className="h-3.5 w-3.5" /> Inbox · from your bank</p>
              <div className="relative h-[230px]">
                {pile.slice().reverse().map((m, k) => {
                  const depth = 3 - k; // 3 = back
                  return (
                    <motion.div key={`${m.merchant}-${depth}`} layout
                      className="absolute inset-x-0 rounded-2xl border p-3.5 shadow-xl"
                      style={{ top: (3 - depth) * 0 + depth * 14, zIndex: 10 - depth, scale: 1 - depth * 0.05, opacity: 1 - depth * 0.22, background: 'rgba(21,26,51,.96)', borderColor: T.line }}>
                      <div className="invisible"><MailCard m={m} /></div>
                    </motion.div>
                  );
                })}
                <AnimatePresence mode="popLayout">
                  <motion.div key={i}
                    className="absolute inset-x-0 top-0 z-20 rounded-2xl border p-3.5 shadow-2xl"
                    style={{ background: '#f3f4fa', color: '#111114', borderColor: 'transparent' }}
                    initial={reduce ? false : { opacity: 0, y: -40, rotate: -4 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: 260, y: 170, scale: 0.35, rotate: 8, transition: { duration: 0.7, ease: [0.6, 0, 0.3, 1] } }}
                    transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
                    <MailCard m={mail} light />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* The phone */}
            <motion.div className="absolute bottom-0 right-0" style={{ y: phoneY, willChange: 'transform' }}>
              <motion.div initial={reduce ? false : { opacity: 0, y: 60, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
                <PhoneShell width="var(--hp)">
                  <ScreenView screen={SCREENS.home} eager />
                  <AnimatePresence>
                    <motion.div key={i}
                      className="absolute inset-x-[2.5%] top-[6.5%] z-10 flex items-center shadow-2xl"
                      style={{ background: '#242948', gap: 'calc(var(--pw) * 0.026)', padding: 'calc(var(--pw) * 0.03) calc(var(--pw) * 0.033)', borderRadius: 'calc(var(--pw) * 0.057)', fontSize: 'calc(var(--pw) * 0.034)', lineHeight: 1.28 }}
                      initial={reduce ? false : { y: -70, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -70, opacity: 0, transition: { duration: 0.25 } }}
                      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: reduce ? 0 : 0.55 }}>
                      <span className="flex shrink-0 items-center justify-center font-extrabold" style={{ width: 'calc(var(--pw) * 0.09)', height: 'calc(var(--pw) * 0.09)', borderRadius: 'calc(var(--pw) * 0.021)', background: T.action, color: '#0c1022' }}>T</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between font-semibold">Trakam<span className="font-medium" style={{ color: T.muted }}>now</span></span>
                        <span className="block truncate">{naira(mail.amount, 2)} at {mail.merchant}</span>
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </PhoneShell>
              </motion.div>
            </motion.div>

            {/* Floating figure */}
            <motion.div className="absolute bottom-16 left-0 z-20 hidden rounded-2xl sm:block border px-4 py-3 shadow-2xl sm:left-6"
              style={{ background: 'rgba(21,26,51,.95)', borderColor: T.line }}
              initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 }}>
              <p className="text-[11px] font-semibold" style={{ color: T.muted }}>Left to spend this month</p>
              <p className="text-2xl font-extrabold tracking-[-0.04em] tabular-nums">₦118,260</p>
              <div className="mt-2 flex gap-[3px]" aria-hidden="true">
                {Array.from({ length: 20 }, (_, k) => (
                  <motion.span key={k} className="h-3 w-[5px] rounded-full"
                    initial={reduce ? false : { backgroundColor: 'rgba(243,244,250,.12)' }}
                    animate={{ backgroundColor: k < 12 ? T.action : 'rgba(243,244,250,.12)' }}
                    transition={{ delay: 1.3 + k * 0.05 }}
                    style={k === 7 ? { boxShadow: `0 0 0 1.5px ${T.bg}, 0 0 0 3px ${T.text}` } : undefined} />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

const MailCard = ({ m, light = false }: { m: typeof INBOX[number]; light?: boolean }) => (
  <div className="flex items-start gap-3">
    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ background: light ? '#111114' : 'rgba(243,244,250,.1)', color: light ? '#f3f4fa' : T.muted }}>B</span>
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-bold">Your bank</span>
        <span className="text-[11px]" style={{ color: light ? '#5a5e70' : T.muted }}>{m.time}</span>
      </span>
      <span className="block text-[12.5px] font-semibold">Debit alert: NGN{m.amount.toLocaleString('en-NG')}.00</span>
      <span className="block truncate text-[12px]" style={{ color: light ? '#5a5e70' : T.muted }}>{m.merchant}</span>
    </span>
  </div>
);

export default Hero;
