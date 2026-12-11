import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { DISPLAY, W } from './data';
import { screen, type Screen } from './edges';
import RealScreen from './RealScreen';
import { EASE, Phone, fitPhone } from './ui';

type Breaks = { limit: boolean; rate: boolean; pin: boolean; fail: boolean };
type Step = { screen: Screen; label: string; caption: string; error?: boolean };

const s = (name: string, label: string, caption: string, error = false): Step => ({ screen: screen(name), label, caption, error });

/** Every screen is exported unchanged from the WalPay Figma file. Captions describe what each one shows. */
const STEPS = {
  recipient: s('f-send-01-send-money-1', 'Who are you sending to?', 'Pick who gets the money: a recent or saved recipient, a WalPay friend, or someone new.'),
  amount: s('f-send-03-send-money-2', 'Send money', 'What you send and what they get sit on one screen, with the rate between them and the balance you pay from.'),
  overLimit: s('g-send-edge-04-send-money-over-limit', 'Over the limit', '2,500 GBP is above the 2,000 GBP single transfer limit. Continue stays off and the screen says what to do instead.', true),
  review: s('f-send-04-send-money-4', 'Review details', 'Everything before you confirm: who gets it, the fees, the rate and what arrives. Scroll the phone to see it all.'),
  rateChanged: s('g-send-edge-06-send-money-4-rate-changed', 'The rate changed', 'The rate moved from 1,915 to 1,909 NGN while you were reviewing. The new amount is on screen before you go on.', true),
  pin: s('f-send-05-send-money-5', 'Enter your PIN', 'A PIN or Face ID confirms the transfer, and "Forgot your PIN?" is always there.'),
  pinFilled: s('f-send-06-send-money-5-filled', 'PIN entered', 'Four digits in, and the transfer goes.'),
  wrongPin: s('g-send-edge-07-send-money-5-wrong-pin', 'Wrong PIN', 'The PIN was wrong, and the screen says you have 2 attempts left.', true),
  pinLocked: s('g-send-edge-08-send-money-5-pin-locked', 'PIN locked', 'Too many wrong tries pause transfers for 30 minutes, with Reset PIN right there to carry on now.', true),
  resetVerify: s('g-send-edge-09-reset-pin-verify-its-you', 'Verify it’s you', 'Resetting starts with a 6-digit code sent to your phone number.', true),
  resetPin: s('g-send-edge-10-reset-pin-create-new-pin', 'Create a new PIN', 'Then you set a new PIN and you can send again.', true),
  progress: s('f-send-07-send-money-6', 'Transfer in progress', 'Pending says pending, and the app promises to tell you when the money lands.'),
  sent: s('f-send-08-send-money-7', 'Sent', 'Each step of the transfer is listed with its time.'),
  details: s('f-send-09-send-money-8', 'Details', 'What you paid, the fees, the rate and a reference to copy. Scroll the phone to see it all.'),
  failed: s('g-send-edge-11-send-money-6-transfer-failed', 'Transfer failed', 'It failed, and the same screen says the 5.00 GBP has gone back to your GBP balance.', true),
  failedDetail: s('g-send-edge-12-send-money-7-transfer-failed', 'What happened', 'The timeline shows where it stopped, when the money came back and why.', true),
};

const BREAKS: { key: keyof Breaks; title: string; body: string; jump: keyof typeof STEPS }[] = [
  { key: 'limit', title: 'Go over the limit', body: 'Send 2,500 GBP. It’s above the 2,000 GBP limit, so the flow stops there.', jump: 'overLimit' },
  { key: 'rate', title: 'Move the rate', body: 'The rate moves while you review. You see the new amount before you go on.', jump: 'rateChanged' },
  { key: 'pin', title: 'Type a wrong PIN', body: 'The PIN is wrong, then locked, and you reset it.', jump: 'wrongPin' },
  { key: 'fail', title: 'Make the transfer fail', body: 'The bank says no, and the money goes back to your GBP balance.', jump: 'failed' },
];

const OFF: Breaks = { limit: false, rate: false, pin: false, fail: false };

/** The path through the send flow for the switches that are on. */
const flow = (b: Breaks): Step[] => {
  const { recipient, amount, overLimit, review, rateChanged, pin, pinFilled, wrongPin, pinLocked, resetVerify, resetPin, progress, sent, details, failed, failedDetail } = STEPS;
  if (b.limit) return [recipient, overLimit];
  const start = [recipient, amount, b.rate ? rateChanged : review, pin];
  if (b.pin) return [...start, wrongPin, pinLocked, resetVerify, resetPin];
  return [...start, pinFilled, progress, ...(b.fail ? [failed, failedDetail] : [sent, details])];
};

const Playground = () => {
  const reduce = useReducedMotion();
  const [breaks, setBreaks] = useState<Breaks>(OFF);
  const [i, setI] = useState(0);

  const steps = flow(breaks);
  const at = Math.min(i, steps.length - 1);
  const step = steps[at];

  const toggle = (k: keyof Breaks) => {
    const next = { ...breaks, [k]: !breaks[k] };
    setBreaks(next);
    const path = flow(next);
    const target = STEPS[BREAKS.find(b => b.key === k)!.jump];
    // Turning a switch on jumps straight to the screen it adds. Turning it off goes back to the start.
    const idx = next[k] ? path.indexOf(target) : -1;
    setI(idx >= 0 ? idx : 0);
  };

  const go = (d: number) => setI(Math.max(0, Math.min(steps.length - 1, at + d)));
  const startOver = () => { setBreaks(OFF); setI(0); };

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="order-2 lg:order-1">
        <div className="rounded-[28px] border p-6 md:p-8" style={{ borderColor: W.line, background: W.card, boxShadow: '0 40px 80px -60px rgba(47,27,53,.5)' }}>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: step.error ? W.red : W.muted }}>
            Screen {at + 1} of {steps.length} · {step.label}
          </p>
          <AnimatePresence mode="wait">
            <motion.p key={step.screen.name} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
              className="mt-3 min-h-[3.5em] text-lg font-medium leading-snug" style={{ color: W.title }} aria-live="polite">
              {step.caption}
            </motion.p>
          </AnimatePresence>

          <div className="mt-8 border-t pt-6" style={{ borderColor: W.line }}>
            <p className="text-sm font-semibold" style={{ color: W.title, fontFamily: DISPLAY }}>Break it on purpose</p>
            <p className="mt-1 text-sm" style={{ color: W.muted }}>Each switch swaps in the error screens I added to the file, and jumps the phone to the first one.</p>
            <div className="mt-5 space-y-3">
              {BREAKS.map(b => {
                const on = breaks[b.key];
                const muted = b.key !== 'limit' && breaks.limit;
                return (
                  <button key={b.key} type="button" role="switch" aria-checked={on} onClick={() => toggle(b.key)}
                    className="flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-[background-color,border-color,opacity] focus:outline-none focus-visible:ring-2"
                    style={{ borderColor: on ? W.red : W.line, background: on ? '#fff4f3' : 'transparent', opacity: muted ? 0.55 : 1, ['--tw-ring-color' as string]: W.plum }}>
                    <span aria-hidden="true" className="relative mt-0.5 inline-flex h-6 w-10 shrink-0 rounded-full transition-colors" style={{ background: on ? W.red : '#e4dfe6' }}>
                      <motion.span className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow" animate={{ left: on ? 18 : 2 }} transition={{ duration: 0.2 }} />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold" style={{ color: W.title }}>{b.title}</span>
                      <span className="mt-0.5 block text-sm leading-snug" style={{ color: W.muted }}>{b.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {breaks.limit && (breaks.rate || breaks.pin || breaks.fail) && (
              <p className="mt-4 text-sm leading-snug" style={{ color: W.muted }}>Over the limit, the flow stops at the amount, so the other switches have nothing to show until you turn it off.</p>
            )}
          </div>
          <p className="mt-6 text-xs leading-relaxed" style={{ color: W.muted }}>Every screen here is from the Figma file, unchanged.</p>
        </div>
      </div>

      <div className="order-1 flex justify-center lg:order-2" style={{ ['--pp' as string]: fitPhone(340, 78, 210, 250) }}>
        <div className="relative">
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[115%] w-[min(150%,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.22), transparent)' }} />
          <Phone width="var(--pp)">
            <div className="absolute inset-0" style={{ background: '#f5f5f5' }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step.screen.name} className="absolute inset-0"
                  initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: EASE }}>
                  <RealScreen screen={step.screen} alt={`WalPay send flow, screen ${at + 1}: ${step.label}`} />
                </motion.div>
              </AnimatePresence>
            </div>
          </Phone>

          <div className="relative mt-6 flex items-center justify-center gap-3">
            <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label="Previous screen"
              className="flex h-11 w-11 items-center justify-center rounded-full border transition-opacity disabled:opacity-35 focus:outline-none focus-visible:ring-2"
              style={{ borderColor: W.line, background: W.card, color: W.plum, ['--tw-ring-color' as string]: W.plum }}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {steps.map((st, k) => (
                <span key={st.screen.name} className="h-1.5 rounded-full transition-all" style={{ width: k === at ? 18 : 6, background: k === at ? (st.error ? W.red : W.plum) : st.error ? 'rgba(240,68,56,.35)' : 'rgba(47,27,53,.2)' }} />
              ))}
            </div>
            <button type="button" onClick={() => go(1)} disabled={at === steps.length - 1} aria-label="Next screen"
              className="flex h-11 w-11 items-center justify-center rounded-full transition-opacity disabled:opacity-35 focus:outline-none focus-visible:ring-2"
              style={{ background: W.mint, color: '#0b1f19', ['--tw-ring-color' as string]: W.plum }}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={startOver}
            className="relative mx-auto mt-3 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2"
            style={{ color: W.plum, ['--tw-ring-color' as string]: W.plum }}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
          </button>
        </div>
      </div>
    </div>
  );
};

export default Playground;
