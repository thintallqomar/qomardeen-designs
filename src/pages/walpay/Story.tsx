import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { BODY, DISPLAY, W } from './data';
import { screen, type Screen } from './edges';
import RealScreen from './RealScreen';
import { EASE, Eyebrow, H2, Phone, fitPhone } from './ui';

/** A screen from the Figma file, unchanged, with a short label. */
type Shot = { s: Screen; label: string; alt: string };
const shot = (name: string, label: string, alt: string): Shot => ({ s: screen(name), label, alt });

const CHAPTERS: { n: string; kicker: string; title: string; body: string; points: string[]; shots: Shot[] }[] = [
  {
    n: '01', kicker: 'Hold',
    title: 'One wallet. Every currency, kept as it came.',
    body: 'Naira, pounds and dollars sit side by side, with one total on top in the currency you pick. Each foreign balance shows its rate to naira, so the total never hides what is inside it.',
    points: ['Each balance opens to its own account details, with a copy button on every line', 'Transactions are grouped by date and filter by status and currency'],
    shots: [
      shot('a-core-01-wallet', 'One wallet, every currency', 'Wallet: a total balance across 3 currencies, quick actions, a row for naira, pounds and dollars, and recent activity'),
      shot('a-core-06-wallet-naira-account-detals', 'Account details to copy', 'NGN balance: account holder, account number and bank name, each with a copy button'),
      shot('a-core-04-transactions', 'History by date', 'Transactions grouped by date, with filters for status and currency'),
    ],
  },
  {
    n: '02', kicker: 'Send',
    title: 'See what arrives before you pay.',
    body: 'You send and Receiver gets sit on one screen with the rate between them, so there is no separate converter step. A PIN or Face ID confirms it.',
    points: ['1 GBP = 1,915 NGN shows between the two amounts', 'The next screen says the transfer is in progress until it is done'],
    shots: [
      shot('f-send-03-send-money-2', 'You send, they get', 'Send money: You send in pounds and Receiver gets in naira, with 1 GBP = 1915 NGN between them'),
      shot('f-send-05-send-money-5', 'PIN or Face ID', 'Enter your PIN, with a Face ID option and Forgot your PIN'),
      shot('f-send-07-send-money-6', 'In progress, said plainly', 'Transfer in progress, with a promise to notify you once it is successful'),
    ],
  },
  {
    n: '03', kicker: 'Verify',
    title: 'Get in first. Verify one step at a time.',
    body: 'Sign-up comes first. Then a setup checklist shows what is next and what is still pending: your email, address, BVN and identity.',
    points: ['The BVN screen says how to find a forgotten number', 'The review screen admits it can take up to 24 hours'],
    shots: [
      shot('d-kyc-01-email-verification-flow', 'A checklist first', 'Complete your setup: verify your email next, with address, BVN and identity still pending'),
      shot('d-kyc-03-bvn-registration-input', 'BVN, with help', 'Enter your 11-digit BVN, with a tip for finding a forgotten one'),
      shot('d-kyc-09-review-processing-notice', 'An honest wait', 'We are verifying your identity: usually seconds, up to 24 hours'),
    ],
  },
];

/** A front phone with two behind it. Swaps screens with a soft cross-fade. */
const Fan = ({ shots, width, k }: { shots: Shot[]; width: string; k: string }) => {
  const reduce = useReducedMotion();
  const fade = { initial: reduce ? false : { opacity: 0, scale: 1.03 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 }, transition: { duration: 0.5, ease: EASE } } as const;
  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: `calc(${width} * 2)`, ['--fw' as string]: width }}>
      {[1, 2].map(side => shots[side] && (
        <div key={side} className="absolute top-1/2" style={{ left: '50%', transform: `translate(${side === 1 ? '-102%' : '2%'}, -50%) rotate(${side === 1 ? -7 : 7}deg) scale(.84)`, transformOrigin: side === 1 ? 'right center' : 'left center' }}>
          <Phone width={width}>
            <AnimatePresence initial={false}>
              <motion.div key={`${k}-${side}`} className="absolute inset-0" {...fade}><RealScreen screen={shots[side].s} alt={shots[side].alt} /></motion.div>
            </AnimatePresence>
          </Phone>
        </div>
      ))}
      <Phone width={width} className="relative z-10">
        <AnimatePresence initial={false}>
          <motion.div key={`${k}-0`} className="absolute inset-0" {...fade}><RealScreen screen={shots[0].s} alt={shots[0].alt} /></motion.div>
        </AnimatePresence>
      </Phone>
    </div>
  );
};

const Chapter = ({ c, onActive }: { c: typeof CHAPTERS[number]; onActive: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => { if (inView) onActive(); }, [inView, onActive]);
  return (
    <div ref={ref} className="flex flex-col justify-center py-16 lg:min-h-[86svh] lg:py-0">
      <p className="flex items-baseline gap-4" style={{ fontFamily: DISPLAY }}>
        <span className="text-6xl font-bold tracking-[-0.06em]" style={{ color: W.lilac }}>{c.n}</span>
        <span className="text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: W.mintText }}>{c.kicker}</span>
      </p>
      <h3 className="mt-5 max-w-lg text-[clamp(1.9rem,3.2vw,2.9rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]" style={{ fontFamily: DISPLAY, color: W.title }}>{c.title}</h3>
      <p className="mt-5 max-w-lg text-lg leading-relaxed" style={{ color: W.body }}>{c.body}</p>
      <ul className="mt-6 max-w-lg space-y-3">
        {c.points.map(p => (
          <li key={p} className="flex gap-3 text-[15px] leading-snug" style={{ color: W.title }}>
            <span aria-hidden="true" className="mt-[0.4em] h-2 w-2 shrink-0 rounded-full" style={{ background: W.mint }} />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-12 lg:hidden" style={{ ['--sp' as string]: fitPhone(240, 44, 160, 150) }}>
        <Fan shots={c.shots} width="var(--sp)" k={c.n} />
      </div>
    </div>
  );
};

const Story = () => {
  const [active, setActive] = useState(0);
  const setters = useRef(CHAPTERS.map((_, i) => () => setActive(i))).current;
  const c = CHAPTERS[active];
  return (
    <section className="relative py-24 lg:py-16" style={{ background: W.bg, color: W.title, fontFamily: BODY }}>
      <div className="container-custom">
        <div className="max-w-3xl lg:pt-16">
          <Eyebrow>How it works</Eyebrow>
          <H2 style={{ color: W.title }}>Three jobs, each on as few screens as it takes.</H2>
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            {CHAPTERS.map((ch, i) => <Chapter key={ch.n} c={ch} onActive={setters[i]} />)}
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-0 flex h-[100svh] items-center justify-center" style={{ ['--sp' as string]: fitPhone(290, 22, 150, 220) }}>
              <div className="relative">
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 -z-0 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.18), transparent)' }} />
                <Fan shots={c.shots} width="var(--sp)" k={c.n} />
                <div className="mt-10 flex justify-center gap-2" aria-hidden="true">
                  {CHAPTERS.map((ch, i) => (
                    <span key={ch.n} className="h-1.5 rounded-full transition-all duration-500" style={{ width: i === active ? 36 : 10, background: i === active ? W.plum : W.lilac }} />
                  ))}
                </div>
                <p className="mt-4 text-center text-sm" style={{ color: W.muted }}>{c.shots.map(s => s.label).join(' · ')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Story;
