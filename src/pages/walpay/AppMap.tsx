import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';
import ImageViewer from '@/components/ImageViewer';
import { BODY, DISPLAY, W } from './data';
import { screen, type Screen } from './edges';
import RealScreen from './RealScreen';
import { Eyebrow, H2, Phone, Rise } from './ui';

/*
 * The whole app, laid out the way the user flow in the case study draws it.
 * Each stop on the map opens the screens behind it, exported unchanged from the Figma file.
 */

type Shot = { s: Screen; label: string; alt: string };
type Stop = { id: string; label: string; title: string; note: string; shots: Shot[] };

const sh = (name: string, label: string, alt: string): Shot => ({ s: screen(name), label, alt });

const STOPS: Stop[] = [
  {
    id: 'start', label: 'Onboarding', title: 'A first screen with two doors',
    note: 'Global transfers in seconds, then one choice: create an account or log in.',
    shots: [sh('b-onboarding-01-onboarding', 'Welcome', 'WalPay welcome screen: Global transfers in seconds, with Create an account and Log in buttons')],
  },
  {
    id: 'login', label: 'Log in', title: 'Log in, and a way back in',
    note: 'Phone number and password. A wrong password says how many tries are left and puts account recovery right under it.',
    shots: [
      sh('b-onboarding-02-log-in', 'Log in', 'WalPay log in screen with phone number and password fields'),
      sh('c-signin-edge-01-log-in-wrong-password', 'Wrong password', 'WalPay log in screen after a wrong password, showing 2 attempts left and a link to recover the account'),
    ],
  },
  {
    id: 'signup', label: 'Sign up', title: 'Sign up, one clear step at a time',
    note: 'A phone number, a 6-digit code, a password with live rules, then what the international account gives you.',
    shots: [
      sh('b-onboarding-03-sign-up', 'Phone number', 'WalPay sign up: enter your phone number, with consent checkboxes'),
      sh('b-onboarding-04-sign-up', 'Verify', 'WalPay sign up: enter the 6-digit code sent to your phone'),
      sh('b-onboarding-05-create-password', 'Password', 'WalPay sign up: create a password, with the rules ticking off as you type'),
      sh('b-onboarding-06-account-verification-page', 'Your account', 'WalPay international account intro: collect payments, swap currencies and hold several currencies'),
    ],
  },
  {
    id: 'home', label: 'Home', title: 'Home: every balance at a glance',
    note: 'Pound and naira balances side by side, people you send to often, recent transactions and the rate of the day.',
    shots: [
      sh('a-core-02-active-dasboard', 'Home', 'WalPay home screen with GBP and NGN balances, send again shortcuts, transactions and the exchange rate'),
      sh('a-core-03-dasboard-empty-state', 'First day', 'WalPay home screen for a new user, with a zero balance and no transactions yet'),
      sh('a-core-10-dasboard-exchange-rates', 'Rates', 'WalPay exchange rates list, pounds to naira, with a Send button on each row'),
    ],
  },
  {
    id: 'send', label: 'Send money', title: 'Convert and send in one motion',
    note: 'The conversion lives inside the transfer: pick who gets it, see both amounts at the live rate, check the summary, confirm with your PIN.',
    shots: [
      sh('f-send-01-send-money-1', 'Recipient', 'WalPay send money: choose who you are sending to'),
      sh('f-send-02-add-new-recipient', 'New recipient', 'WalPay send money: add a new recipient with bank name and account number'),
      sh('f-send-03-send-money-2', 'Amount', 'WalPay send money: enter an amount and see what the recipient gets at the live rate'),
      sh('f-send-04-send-money-4', 'Summary', 'WalPay transfer summary with amounts, rate and fee before you confirm'),
      sh('f-send-05-send-money-5', 'PIN', 'WalPay send money: enter your PIN or use Face ID to confirm the transfer'),
      sh('f-send-07-send-money-6', 'On its way', 'WalPay transfer in progress screen'),
    ],
  },
  {
    id: 'sent', label: 'Successful', title: 'Sent, with a receipt to share',
    note: 'A plain confirmation, then the full details and a receipt to share or a way back to Home.',
    shots: [
      sh('f-send-08-send-money-7', 'Sent', 'WalPay transfer successful screen'),
      sh('f-send-09-send-money-8', 'Details', 'WalPay transfer details with a timeline and a share receipt button'),
    ],
  },
  {
    id: 'failed', label: 'Failed', title: 'When a transfer fails',
    note: 'The failure and the refund arrive together, and the timeline shows where it stopped.',
    shots: [
      sh('g-send-edge-11-send-money-6-transfer-failed', 'Failed', 'WalPay transfer failed screen saying the money went back to your balance'),
      sh('g-send-edge-12-send-money-7-transfer-failed', 'What happened', 'WalPay failed transfer details showing where it stopped and when the refund arrived'),
    ],
  },
  {
    id: 'activity', label: 'Transactions', title: 'Every transaction, grouped by day',
    note: 'One list for everything, and each balance keeps its own history.',
    shots: [
      sh('a-core-04-transactions', 'All', 'WalPay transactions list grouped by date, with filters'),
      sh('a-core-05-wallet-naira-transaction', 'Naira', 'WalPay naira balance with its own transactions and account details tabs'),
    ],
  },
  {
    id: 'wallet', label: 'Wallet', title: 'Every currency in one wallet',
    note: 'The total sits on top, each currency keeps its own row, and you can convert, add money or share account details from here.',
    shots: [
      sh('a-core-01-wallet', 'Wallet', 'WalPay wallet with the total balance across currencies and a row for each currency'),
      sh('a-core-06-wallet-naira-account-detals', 'Account details', 'WalPay naira account details with copy buttons'),
      sh('a-core-07-currency-converter', 'Convert', 'WalPay currency converter, pounds to naira'),
      sh('a-core-08-successful-conversion-modal', 'Converted', 'WalPay conversion successful screen'),
      sh('h-addmoney-01-add-money', 'Add money', 'WalPay add money options: Apple Pay, debit card or bank transfer'),
    ],
  },
  {
    id: 'profile', label: 'Profile', title: 'Settings, one tap from your profile',
    note: 'Account details, security, language, statements and limits, each reached from the profile page.',
    shots: [
      sh('j-profile-01-profile-main', 'Profile', 'WalPay profile settings menu'),
      sh('j-profile-02-profile-security-and-privacy', 'Security', 'WalPay security and privacy settings with Face ID and hide balance switches'),
      sh('j-profile-03-profile-account-information-language', 'Language', 'WalPay language picker'),
      sh('j-profile-04-profile-account-information-account-statement', 'Statement', 'WalPay account statement request with currency and date range'),
      sh('j-profile-05-profile-account-information-account-limits', 'Limits', 'WalPay account limits for local and international transfers'),
    ],
  },
];

const byId = (id: string) => STOPS.find(s => s.id === id)!;

/* ───────── The map ───────── */

const Node = ({ id, active, onPick }: { id: string; active: string; onPick: (id: string) => void }) => {
  const stop = byId(id);
  const on = id === active;
  return (
    <button type="button" onClick={() => onPick(id)} aria-pressed={on}
      className="relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
      style={{
        fontFamily: DISPLAY,
        background: on ? W.title : W.card,
        color: on ? '#fff' : W.title,
        boxShadow: on ? '0 10px 24px -12px rgba(47,27,53,.7)' : `0 0 0 1px ${W.line}`,
        ['--tw-ring-color' as string]: W.mint,
      }}>
      {stop.label}
      <span className="ml-1.5 tabular-nums" style={{ color: on ? W.mint : W.muted }}>{stop.shots.length}</span>
    </button>
  );
};

const Down = ({ label }: { label?: string }) => (
  <div className="flex flex-col items-center py-1.5" aria-hidden="true">
    <span className="h-4 w-px" style={{ background: W.lilac }} />
    {label && <span className="py-0.5 text-[11px] font-medium" style={{ color: W.muted }}>{label}</span>}
    <svg viewBox="0 0 10 6" className="w-2.5" fill="none" stroke={W.lilac} strokeWidth="1.5"><path d="M1 1l4 4 4-4" /></svg>
  </div>
);

/** A bracket that splits one line into n branches. */
const Split = ({ n, up = false }: { n: number; up?: boolean }) => (
  <div aria-hidden="true" className={`mx-auto flex ${up ? 'flex-col-reverse' : 'flex-col'} items-center`} style={{ width: `${(n - 1) / n * 100}%` }}>
    <span className="h-3 w-px" style={{ background: W.lilac }} />
    <span className="h-px w-full" style={{ background: W.lilac }} />
    <span className="flex w-full justify-between">
      {Array.from({ length: n }).map((_, i) => <span key={i} className="h-3 w-px" style={{ background: W.lilac }} />)}
    </span>
  </div>
);

const Row = ({ children, cols }: { children: ReactNode; cols: number }) => (
  <div className="grid justify-items-center gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{children}</div>
);

const FlowMap = ({ active, onPick }: { active: string; onPick: (id: string) => void }) => (
  <nav aria-label="WalPay user flow" className="rounded-3xl p-5 sm:p-7" style={{ background: W.bg }}>
    <Row cols={1}><Node id="start" active={active} onPick={onPick} /></Row>
    <Down />
    <Row cols={1}>
      <span className="rounded-full border border-dashed px-3.5 py-1.5 text-[13px] font-medium" style={{ borderColor: W.lilac, color: W.body }}>Have an account?</span>
    </Row>
    <Split n={2} />
    <Row cols={2}>
      <div className="flex flex-col items-center"><span className="mb-1 text-[11px] font-medium" style={{ color: W.muted }}>Yes</span><Node id="login" active={active} onPick={onPick} /></div>
      <div className="flex flex-col items-center"><span className="mb-1 text-[11px] font-medium" style={{ color: W.muted }}>No</span><Node id="signup" active={active} onPick={onPick} /></div>
    </Row>
    <Split n={2} up />
    <Row cols={1}><Node id="home" active={active} onPick={onPick} /></Row>
    <div className="hidden sm:block"><Split n={4} /></div>
    <div className="sm:hidden"><Down /></div>
    <div className="grid grid-cols-2 justify-items-center gap-x-2 gap-y-3 sm:grid-cols-4">
      <Node id="send" active={active} onPick={onPick} />
      <Node id="activity" active={active} onPick={onPick} />
      <Node id="wallet" active={active} onPick={onPick} />
      <Node id="profile" active={active} onPick={onPick} />
    </div>
    {/* Phones: the four tabs wrap to two rows, so the send branch hangs from the middle and says where it starts. */}
    <div className="sm:hidden">
      <Down label="After Send money: PIN or Face ID" />
      <Split n={2} />
      <Row cols={2}>
        <Node id="sent" active={active} onPick={onPick} />
        <Node id="failed" active={active} onPick={onPick} />
      </Row>
    </div>
    <div className="hidden grid-cols-4 sm:grid">
      <Down label="PIN or Face ID" />
    </div>
    <div className="hidden grid-cols-4 sm:grid">
      <div className="col-span-2">
        <div aria-hidden="true" className="relative h-px"><span className="absolute inset-y-0 left-1/4 right-1/4" style={{ background: W.lilac }} /></div>
        <div aria-hidden="true" className="grid grid-cols-2">{[0, 1].map(i => <span key={i} className="mx-auto h-3 w-px" style={{ background: W.lilac }} />)}</div>
        <Row cols={2}>
          <Node id="sent" active={active} onPick={onPick} />
          <Node id="failed" active={active} onPick={onPick} />
        </Row>
      </div>
    </div>
  </nav>
);

/* ───────── The stage ───────── */

const Stage = ({ stop, index, setIndex, onOpen }: { stop: Stop; index: number; setIndex: (i: number) => void; onOpen: () => void }) => {
  const reduce = useReducedMotion();
  const shot = stop.shots[index];
  const n = stop.shots.length;
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <Phone width="min(300px, 72vw)">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={shot.s.name} className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
              <RealScreen screen={shot.s} alt={shot.alt} />
            </motion.div>
          </AnimatePresence>
        </Phone>
        <button type="button" onClick={onOpen} aria-label={`${shot.label}: open full screen`}
          className="absolute -right-3 top-10 grid h-10 w-10 place-items-center rounded-full focus:outline-none focus-visible:ring-2"
          style={{ background: 'rgba(255,255,255,.72)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', boxShadow: `0 0 0 1px ${W.line}, 0 10px 24px -14px rgba(47,27,53,.6)`, color: W.title, ['--tw-ring-color' as string]: W.mint }}>
          <Expand className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-6 flex w-full max-w-sm items-center justify-between gap-3">
        <button type="button" onClick={() => setIndex((index - 1 + n) % n)} disabled={n < 2} aria-label="Previous screen"
          className="grid h-10 w-10 place-items-center rounded-full disabled:opacity-30" style={{ boxShadow: `0 0 0 1px ${W.line}`, color: W.title }}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="text-center text-sm" aria-live="polite" style={{ color: W.muted }}>
          <span className="font-semibold" style={{ color: W.title, fontFamily: DISPLAY }}>{shot.label}</span>
          <span className="tabular-nums"> · {index + 1} of {n}</span>
        </p>
        <button type="button" onClick={() => setIndex((index + 1) % n)} disabled={n < 2} aria-label="Next screen"
          className="grid h-10 w-10 place-items-center rounded-full disabled:opacity-30" style={{ boxShadow: `0 0 0 1px ${W.line}`, color: W.title }}>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {n > 1 && (
        <div className="mt-4 flex max-w-full gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {stop.shots.map((s, i) => (
            <button key={s.s.name} type="button" onClick={() => setIndex(i)} aria-label={`Show ${s.label}`} aria-current={i === index}
              className="relative w-11 shrink-0 overflow-hidden rounded-lg transition-opacity focus:outline-none focus-visible:ring-2"
              style={{ aspectRatio: '390 / 844', opacity: i === index ? 1 : 0.5, boxShadow: i === index ? `0 0 0 2px ${W.mint}` : `0 0 0 1px ${W.line}`, ['--tw-ring-color' as string]: W.mint }}>
              <img src={s.s.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ───────── The section ───────── */

const AppMap = () => {
  const [active, setActive] = useState('send');
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const stop = byId(active);
  const pick = (id: string) => { setActive(id); setIndex(0); };

  return (
    <section aria-labelledby="walpay-app-map" className="py-24 lg:py-32" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
      <div className="container-custom">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
          <div className="max-w-2xl">
            <Eyebrow>The whole app</Eyebrow>
            <H2><span id="walpay-app-map">Every screen, where it sits in the flow.</span></H2>
          </div>
          <p className="max-w-md text-lg leading-relaxed" style={{ color: W.body }}>
            This is the user flow from the case study. Pick any stop to see the screens behind it, straight from the Figma file.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
          <Rise>
            <FlowMap active={active} onPick={pick} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={stop.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-8 max-w-xl">
                <h3 className="text-2xl font-semibold tracking-[-0.02em]" style={{ fontFamily: DISPLAY }}>{stop.title}</h3>
                <p className="mt-2 leading-relaxed" style={{ color: W.body }}>{stop.note}</p>
              </motion.div>
            </AnimatePresence>
          </Rise>
          <div className="lg:sticky lg:top-24">
            <Stage stop={stop} index={index} setIndex={setIndex} onOpen={() => setOpen(true)} />
          </div>
        </div>
      </div>
      <ImageViewer images={stop.shots.map(s => ({ src: s.s.src, alt: s.alt }))} currentIndex={index} isOpen={open} onClose={() => setOpen(false)} onNavigate={setIndex} />
    </section>
  );
};

export default AppMap;
