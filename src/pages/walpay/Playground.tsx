import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Delete, Lock, RotateCcw, ScanFace, X } from 'lucide-react';
import { BALANCES, BODY, CURRENCIES, DISPLAY, RATE_FROM_FILE, RATE_TO_NGN, W, money, type Code } from './data';
import { Coin, EASE, Phone, StatusBar, fitPhone } from './ui';

type From = Exclude<Code, 'NGN'>;
type Stage = 'amount' | 'pin' | 'rate' | 'locked' | 'progress' | 'done' | 'failed';
type Breaks = { rate: boolean; limit: boolean; pin: boolean; fail: boolean };

/** A sample daily limit, the same number in every currency. The real limits were still to be set in the file. */
const LIMIT = 1000;
const FROMS: From[] = ['GBP', 'USD', 'CAD', 'EUR'];
const px = (n: number) => `calc(var(--pw) * ${n / 393})`;

const BREAKS: { key: keyof Breaks; title: string; body: string }[] = [
  { key: 'limit', title: 'Go over the daily limit', body: 'Sets the amount above a sample limit, so Continue stops and says why.' },
  { key: 'pin', title: 'Type a wrong PIN', body: 'Every PIN fails. Three tries and the PIN locks, with a way to reset it.' },
  { key: 'rate', title: 'Move the rate', body: 'The rate shifts while you confirm. You see the new amount before anything sends.' },
  { key: 'fail', title: 'Make the transfer fail', body: 'The bank says no. The money is back in your balance, and the screen says so.' },
];

const CAPTION: Record<Stage, string> = {
  amount: 'Both amounts and the rate on one screen. Pick a currency, choose whether it converts, and drag the amount.',
  pin: 'A PIN or Face ID confirms it. Any four digits work here.',
  rate: 'The rate moved. Nothing has sent yet, and the new amount is in front of you before you agree.',
  locked: 'Three wrong tries lock the PIN. The way out is on the same screen.',
  progress: 'Pending says pending. The screen promises to tell you when it lands.',
  done: 'Sent. Your balance drops in the currency you sent from, and nothing else changed.',
  failed: 'It failed, and the first thing it tells you is where your money is.',
};

const Btn = ({ children, onClick, disabled, tone = 'mint' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; tone?: 'mint' | 'ghost' }) => (
  <button type="button" onClick={onClick} disabled={disabled}
    className="w-full rounded-full font-semibold transition-[transform,opacity] active:scale-[0.98] disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
    style={{
      padding: px(14), fontSize: px(14), ['--tw-ring-color' as string]: W.plum,
      background: tone === 'ghost' ? 'transparent' : disabled ? '#d9d4db' : W.mint,
      color: tone === 'ghost' ? W.plum : disabled ? '#8b8190' : W.ink,
      boxShadow: tone === 'ghost' ? `0 0 0 1.5px ${W.plum} inset` : 'none',
    }}>
    {children}
  </button>
);

const Top = ({ title, onBack }: { title: string; onBack?: () => void }) => (
  <div className="relative flex items-center justify-center" style={{ marginTop: px(16), height: px(36) }}>
    {onBack && (
      <button type="button" onClick={onBack} aria-label="Back" className="absolute flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2"
        style={{ left: px(16), width: px(32), height: px(32), boxShadow: `0 0 0 1px ${W.line} inset`, ['--tw-ring-color' as string]: W.plum }}>
        <ArrowLeft style={{ width: px(16), height: px(16) }} aria-hidden="true" />
      </button>
    )}
    <p className="font-semibold" style={{ fontSize: px(15) }}>{title}</p>
  </div>
);

const Playground = () => {
  const reduce = useReducedMotion();
  const [balances, setBalances] = useState(() => Object.fromEntries(BALANCES.map(b => [b.code, b.amount])) as Record<Code, number>);
  const [from, setFrom] = useState<From>('GBP');
  const [convert, setConvert] = useState(true);
  const [amount, setAmount] = useState(200);
  const [stage, setStage] = useState<Stage>('amount');
  const [pin, setPin] = useState('');
  const [tries, setTries] = useState(0);
  const [shake, setShake] = useState(0);
  const [breaks, setBreaks] = useState<Breaks>({ rate: false, limit: false, pin: false, fail: false });
  const [rateNow, setRateNow] = useState<number | null>(null);

  const baseRate = RATE_TO_NGN[from];
  const rate = rateNow ?? baseRate;
  const gets = convert ? Math.round(amount * rate) : amount;
  const balance = balances[from];
  const problem = amount > balance
    ? `That's more than your ${money(from, balance)} balance. Add money or send less.`
    : amount > LIMIT
      ? `That's over your daily limit of ${money(from, LIMIT)}. Send less, or try again tomorrow.`
      : null;

  const reset = () => { setStage('amount'); setPin(''); setTries(0); setRateNow(null); };
  const toggle = (k: keyof Breaks) => {
    setBreaks(b => ({ ...b, [k]: !b[k] }));
    if (k === 'limit') setAmount(a => (!breaks.limit ? Math.max(a, LIMIT + 200) : 200));
    reset();
  };

  // Typing the PIN
  useEffect(() => {
    if (stage !== 'pin' || pin.length < 4) return;
    const id = setTimeout(() => {
      if (breaks.pin) {
        const n = tries + 1;
        setTries(n); setPin(''); setShake(s => s + 1);
        if (n >= 3) setStage('locked');
        return;
      }
      setPin('');
      if (breaks.rate && convert) { setRateNow(Math.round(baseRate * 0.992)); setStage('rate'); }
      else setStage('progress');
    }, 260);
    return () => clearTimeout(id);
  }, [pin, stage, breaks.pin, breaks.rate, convert, tries, baseRate]);

  // The transfer settles
  useEffect(() => {
    if (stage !== 'progress') return;
    const id = setTimeout(() => {
      if (breaks.fail) { setStage('failed'); return; }
      setBalances(b => ({ ...b, [from]: Math.round((b[from] - amount) * 100) / 100 }));
      setStage('done');
    }, reduce ? 900 : 2600);
    return () => clearTimeout(id);
  }, [stage, breaks.fail, from, amount, reduce]);

  const press = (d: string) => setPin(p => (p.length < 4 ? p + d : p));
  const sends = money(from, amount);
  const getsText = convert ? money('NGN', gets) : money(from, gets);
  const rateLine = `1 ${from} = ${rate.toLocaleString('en-GB')} NGN`;

  const screen = stage === 'rate' ? 'pin' : stage;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="order-2 lg:order-1">
        <div className="rounded-[28px] border p-6 md:p-8" style={{ borderColor: W.line, background: W.card, boxShadow: '0 40px 80px -60px rgba(47,27,53,.5)' }}>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: W.muted }}>What you're seeing</p>
          <AnimatePresence mode="wait">
            <motion.p key={stage} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
              className="mt-3 min-h-[3.5em] text-lg font-medium leading-snug" style={{ color: W.title }} aria-live="polite">
              {CAPTION[stage]}
            </motion.p>
          </AnimatePresence>

          <div className="mt-8 border-t pt-6" style={{ borderColor: W.line }}>
            <p className="text-sm font-semibold" style={{ color: W.title, fontFamily: DISPLAY }}>Break it on purpose</p>
            <p className="mt-1 text-sm" style={{ color: W.muted }}>Each switch plays one of the error states I added to the file.</p>
            <div className="mt-5 space-y-3">
              {BREAKS.map(b => {
                const on = breaks[b.key];
                return (
                  <button key={b.key} type="button" role="switch" aria-checked={on} onClick={() => toggle(b.key)}
                    className="flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2"
                    style={{ borderColor: on ? W.red : W.line, background: on ? '#fff4f3' : 'transparent', ['--tw-ring-color' as string]: W.plum }}>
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
          </div>
          <p className="mt-6 text-xs leading-relaxed" style={{ color: W.muted }}>
            All balances and the limit are samples. The pound and dollar rates are the ones on the Figma screens; the Canadian dollar and euro rates are samples too.
          </p>
        </div>
      </div>

      <div className="order-1 flex justify-center lg:order-2" style={{ ['--pp' as string]: fitPhone(340, 78, 150, 250) }}>
        <div className="relative">
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-[115%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.22), transparent)' }} />
          <Phone width="var(--pp)">
            <div className="absolute inset-0 flex flex-col" style={{ background: '#f7f7f8', color: W.ink, fontFamily: BODY }}>
              <StatusBar />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={screen} className="relative flex flex-1 flex-col"
                  initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: EASE }}>

                  {(stage === 'amount') && (
                    <>
                      <Top title="Send money" />
                      <div className="flex flex-1 flex-col" style={{ padding: `${px(14)} ${px(18)} ${px(22)}` }}>
                        <div className="flex items-center" style={{ gap: px(10), padding: px(10), borderRadius: px(14), background: '#fff', boxShadow: `0 0 0 1px ${W.line} inset` }}>
                          <span className="flex items-center justify-center rounded-full font-semibold" style={{ width: px(34), height: px(34), background: W.lilacSoft, color: W.plum, fontSize: px(13) }}>M</span>
                          <span className="leading-tight">
                            <span className="block font-semibold" style={{ fontSize: px(13) }}>Mum</span>
                            <span className="block" style={{ fontSize: px(10.5), color: W.muted }}>Lagos · sample recipient</span>
                          </span>
                        </div>

                        <p className="font-medium" style={{ fontSize: px(11.5), color: W.muted, marginTop: px(14) }}>Send from</p>
                        <div className="grid grid-cols-4" style={{ gap: px(6), marginTop: px(6) }} role="radiogroup" aria-label="Send from">
                          {FROMS.map(c => {
                            const on = c === from;
                            return (
                              <button key={c} type="button" role="radio" aria-checked={on} onClick={() => { setFrom(c); setRateNow(null); }}
                                className="flex flex-col items-center rounded-xl focus:outline-none focus-visible:ring-2"
                                style={{ gap: px(4), padding: `${px(7)} 0`, background: on ? '#fff' : 'transparent', boxShadow: on ? `0 0 0 1.5px ${W.mint} inset` : `0 0 0 1px ${W.line} inset`, ['--tw-ring-color' as string]: W.plum }}>
                                <Coin code={c} size={px(22)} />
                                <span className="font-semibold" style={{ fontSize: px(11) }}>{c}</span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="tabular-nums" style={{ fontSize: px(10.5), color: W.muted, marginTop: px(6) }}>Balance {money(from, balance)}</p>

                        <div style={{ marginTop: px(12), borderRadius: px(16), background: '#fff', boxShadow: `0 0 0 1px ${problem ? W.red : W.line} inset`, padding: px(14) }}>
                          <p style={{ fontSize: px(11), color: W.muted }}>You send</p>
                          <div className="flex items-center justify-between" style={{ marginTop: px(2) }}>
                            <p className="font-semibold tabular-nums" style={{ fontFamily: DISPLAY, fontSize: px(26), letterSpacing: '-0.02em', color: problem ? W.red : W.ink }}>{sends}</p>
                            <span className="inline-flex items-center rounded-full font-semibold" style={{ gap: px(5), padding: `${px(4)} ${px(8)} ${px(4)} ${px(4)}`, fontSize: px(11), boxShadow: `0 0 0 1px ${W.line} inset` }}><Coin code={from} size={px(18)} />{from}</span>
                          </div>
                          <input type="range" min={10} max={2000} step={10} value={amount} onChange={e => { setAmount(Number(e.target.value)); setRateNow(null); }}
                            aria-label={`Amount to send in ${CURRENCIES[from].name}s`} className="w-full" style={{ accentColor: W.mint, marginTop: px(6) }} />
                          <div className="flex items-center" style={{ gap: px(8), margin: `${px(8)} 0` }}>
                            <span className="h-px flex-1" style={{ background: W.line }} />
                            {convert
                              ? <span className="rounded-full font-semibold tabular-nums" style={{ padding: `${px(3)} ${px(9)}`, fontSize: px(10.5), background: W.mintSoft, color: '#044333' }}>{rateLine}{!RATE_FROM_FILE[from] && ' (sample)'}</span>
                              : <span className="rounded-full font-semibold" style={{ padding: `${px(3)} ${px(9)}`, fontSize: px(10.5), background: W.lilacSoft, color: W.plum }}>No conversion</span>}
                            <span className="h-px flex-1" style={{ background: W.line }} />
                          </div>
                          <p style={{ fontSize: px(11), color: W.muted }}>Mum gets</p>
                          <div className="flex items-center justify-between" style={{ marginTop: px(2) }}>
                            <p className="font-semibold tabular-nums" style={{ fontFamily: DISPLAY, fontSize: px(22), letterSpacing: '-0.02em' }}>{getsText}</p>
                            <div className="flex rounded-full" style={{ padding: px(2), background: '#f1edf2' }} role="radiogroup" aria-label="Mum gets">
                              {[['NGN', true], [from, false]].map(([label, v]) => (
                                <button key={String(v)} type="button" role="radio" aria-checked={convert === v} onClick={() => { setConvert(v as boolean); setRateNow(null); }}
                                  className="rounded-full font-semibold focus:outline-none focus-visible:ring-2"
                                  style={{ padding: `${px(4)} ${px(9)}`, fontSize: px(10.5), background: convert === v ? '#fff' : 'transparent', color: convert === v ? W.ink : W.muted, boxShadow: convert === v ? '0 1px 3px rgba(0,0,0,.12)' : 'none', ['--tw-ring-color' as string]: W.plum }}>
                                  {label as string}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div style={{ minHeight: px(40), marginTop: px(8) }} aria-live="polite">
                          {problem && <p className="leading-snug" style={{ fontSize: px(11), color: W.red }}>{problem}</p>}
                        </div>
                        <div className="mt-auto">
                          <Btn disabled={!!problem} onClick={() => setStage('pin')}>Continue</Btn>
                        </div>
                      </div>
                    </>
                  )}

                  {(stage === 'pin' || stage === 'rate') && (
                    <>
                      <Top title="" onBack={reset} />
                      <div className="flex flex-1 flex-col items-center" style={{ padding: `${px(6)} ${px(22)} ${px(18)}` }}>
                        <span className="flex items-center justify-center rounded-full" style={{ width: px(44), height: px(44), background: W.lilacSoft, color: W.plum }}><Lock style={{ width: px(19), height: px(19) }} aria-hidden="true" /></span>
                        <p className="font-semibold" style={{ fontSize: px(17), marginTop: px(12), fontFamily: DISPLAY }}>Enter your PIN</p>
                        <p className="text-center" style={{ fontSize: px(11.5), color: W.muted, marginTop: px(4) }}>Sending {sends} to Mum</p>
                        <motion.div key={shake} className="flex" style={{ gap: px(14), marginTop: px(20) }}
                          animate={shake && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }} aria-label={`${pin.length} of 4 digits entered`} role="status">
                          {[0, 1, 2, 3].map(i => (
                            <span key={i} className="rounded-full transition-colors" style={{ width: px(14), height: px(14), background: i < pin.length ? W.plum : '#ddd6df' }} />
                          ))}
                        </motion.div>
                        <p style={{ minHeight: px(18), marginTop: px(10), fontSize: px(11.5), color: W.red }} aria-live="assertive">
                          {tries > 0 && stage === 'pin' ? `Wrong PIN. ${3 - tries} ${3 - tries === 1 ? 'try' : 'tries'} left.` : ''}
                        </p>
                        <div className="grid w-full grid-cols-3" style={{ gap: px(10), marginTop: px(8) }}>
                          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'face', '0', 'del'].map(k => (
                            <button key={k} type="button" disabled={stage === 'rate'}
                              onClick={() => (k === 'del' ? setPin(p => p.slice(0, -1)) : k === 'face' ? setPin('0000') : press(k))}
                              aria-label={k === 'del' ? 'Delete' : k === 'face' ? 'Use Face ID' : k}
                              className="flex items-center justify-center rounded-full font-semibold transition-colors active:bg-[#ece6ee] focus:outline-none focus-visible:ring-2"
                              style={{ height: px(52), fontSize: px(20), fontFamily: DISPLAY, background: k === 'face' || k === 'del' ? 'transparent' : '#fff', boxShadow: k === 'face' || k === 'del' ? 'none' : `0 0 0 1px ${W.line} inset`, ['--tw-ring-color' as string]: W.plum }}>
                              {k === 'del' ? <Delete style={{ width: px(20), height: px(20) }} aria-hidden="true" /> : k === 'face' ? <ScanFace style={{ width: px(22), height: px(22), color: W.plum }} aria-hidden="true" /> : k}
                            </button>
                          ))}
                        </div>
                      </div>

                      <AnimatePresence>
                        {stage === 'rate' && (
                          <motion.div className="absolute inset-0 z-10 flex items-end" style={{ background: 'rgba(19,11,21,.45)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <motion.div className="w-full" initial={reduce ? false : { y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.45, ease: EASE }}
                              style={{ background: '#fff', borderRadius: `${px(24)} ${px(24)} 0 0`, padding: `${px(18)} ${px(20)} ${px(24)}` }} role="dialog" aria-label="The rate changed">
                              <span className="mx-auto block rounded-full" style={{ width: px(36), height: px(4), background: '#ddd6df' }} />
                              <p className="font-semibold" style={{ fontFamily: DISPLAY, fontSize: px(17), marginTop: px(14) }}>The rate changed</p>
                              <p className="leading-snug" style={{ fontSize: px(12), color: W.muted, marginTop: px(4) }}>It moved while you were confirming. Nothing has been sent.</p>
                              <div className="tabular-nums" style={{ marginTop: px(14), borderRadius: px(14), background: '#f7f4f8', padding: px(12), fontSize: px(12) }}>
                                <p className="flex justify-between"><span style={{ color: W.muted }}>Was</span><span className="line-through" style={{ color: W.muted }}>1 {from} = {baseRate.toLocaleString('en-GB')} NGN</span></p>
                                <p className="flex justify-between" style={{ marginTop: px(6) }}><span style={{ color: W.muted }}>Now</span><span className="font-semibold">{rateLine}</span></p>
                                <p className="flex justify-between" style={{ marginTop: px(6) }}><span style={{ color: W.muted }}>Mum gets</span><span className="font-semibold">{getsText}</span></p>
                              </div>
                              <div className="flex flex-col" style={{ gap: px(8), marginTop: px(14) }}>
                                <Btn onClick={() => setStage('progress')}>Send at the new rate</Btn>
                                <Btn tone="ghost" onClick={reset}>Cancel</Btn>
                              </div>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}

                  {stage === 'locked' && (
                    <div className="flex flex-1 flex-col items-center justify-center text-center" style={{ padding: px(26) }}>
                      <span className="flex items-center justify-center rounded-full" style={{ width: px(76), height: px(76), background: '#fdecea', color: W.red }}><Lock style={{ width: px(32), height: px(32) }} aria-hidden="true" /></span>
                      <p className="font-semibold" style={{ fontFamily: DISPLAY, fontSize: px(20), marginTop: px(18) }}>PIN locked</p>
                      <p className="leading-snug" style={{ fontSize: px(12.5), color: W.muted, marginTop: px(8) }}>Three wrong tries. Reset your PIN to send money again. Your balances are safe.</p>
                      <div className="w-full" style={{ marginTop: px(28) }}><Btn onClick={() => { setBreaks(b => ({ ...b, pin: false })); reset(); }}>Reset PIN</Btn></div>
                    </div>
                  )}

                  {stage === 'progress' && (
                    <div className="flex flex-1 flex-col items-center justify-center text-center" style={{ padding: px(26) }}>
                      <div className="relative" style={{ width: px(180), height: px(120) }} aria-hidden="true">
                        <svg viewBox="0 0 180 120" className="absolute inset-0 h-full w-full">
                          <path id="wp-arc" d="M14 100 C 50 10, 130 10, 166 100" fill="none" stroke={W.lilac} strokeWidth="2" strokeDasharray="3 6" />
                          <circle cx="14" cy="100" r="6" fill={W.plum} />
                          <circle cx="166" cy="100" r="6" fill={W.mint} />
                          {!reduce && (
                            <g>
                              <circle r="13" fill={CURRENCIES[from].tint} />
                              <text textAnchor="middle" dy="4.5" fontSize="12" fontWeight="700" fill="#fff">{CURRENCIES[from].symbol}</text>
                              <animateMotion dur="1.6s" repeatCount="indefinite" path="M14 100 C 50 10, 130 10, 166 100" />
                            </g>
                          )}
                        </svg>
                      </div>
                      <p className="font-semibold" style={{ fontFamily: DISPLAY, fontSize: px(20), marginTop: px(14) }}>Transfer in progress</p>
                      <p className="leading-snug" style={{ fontSize: px(12.5), color: W.muted, marginTop: px(8) }}>Your {sends} to Mum is on its way. We'll let you know as soon as it lands.</p>
                    </div>
                  )}

                  {stage === 'done' && (
                    <div className="flex flex-1 flex-col items-center justify-center text-center" style={{ padding: px(24) }}>
                      <motion.span initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                        className="flex items-center justify-center rounded-full" style={{ width: px(80), height: px(80), background: W.mint, color: W.ink }}>
                        <Check style={{ width: px(38), height: px(38) }} strokeWidth={3} aria-hidden="true" />
                      </motion.span>
                      <p className="font-semibold" style={{ fontFamily: DISPLAY, fontSize: px(22), marginTop: px(16) }}>Sent</p>
                      <p style={{ fontSize: px(12.5), color: W.muted, marginTop: px(4) }}>Mum gets {getsText}</p>
                      <div className="w-full text-left tabular-nums" style={{ marginTop: px(20), borderRadius: px(16), background: '#fff', boxShadow: `0 0 0 1px ${W.line} inset`, padding: px(14), fontSize: px(12) }}>
                        <p className="flex justify-between"><span style={{ color: W.muted }}>You sent</span><span className="font-semibold">{sends}</span></p>
                        {convert && <p className="flex justify-between" style={{ marginTop: px(8) }}><span style={{ color: W.muted }}>Rate</span><span className="font-semibold">{rateLine}</span></p>}
                        <p className="flex justify-between" style={{ marginTop: px(8) }}><span style={{ color: W.muted }}>{from} balance now</span><span className="font-semibold">{money(from, balances[from])}</span></p>
                      </div>
                      <div className="w-full" style={{ marginTop: px(22) }}><Btn onClick={reset}>Send again</Btn></div>
                    </div>
                  )}

                  {stage === 'failed' && (
                    <div className="flex flex-1 flex-col items-center justify-center text-center" style={{ padding: px(24) }}>
                      <span className="flex items-center justify-center rounded-full" style={{ width: px(80), height: px(80), background: '#fdecea', color: W.red }}><X style={{ width: px(38), height: px(38) }} strokeWidth={3} aria-hidden="true" /></span>
                      <p className="font-semibold" style={{ fontFamily: DISPLAY, fontSize: px(22), marginTop: px(16) }}>Transfer failed</p>
                      <p className="leading-snug" style={{ fontSize: px(12.5), color: W.muted, marginTop: px(6) }}>Your {sends} is back in your {CURRENCIES[from].short} balance. Nothing left your wallet.</p>
                      <div className="flex w-full flex-col" style={{ gap: px(8), marginTop: px(26) }}>
                        <Btn onClick={() => setStage('progress')}>Try again</Btn>
                        <Btn tone="ghost" onClick={reset}>Back to send</Btn>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </Phone>
          <button type="button" onClick={() => { setBalances(Object.fromEntries(BALANCES.map(b => [b.code, b.amount])) as Record<Code, number>); setBreaks({ rate: false, limit: false, pin: false, fail: false }); setAmount(200); setFrom('GBP'); setConvert(true); reset(); }}
            className="relative mx-auto mt-6 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2"
            style={{ color: W.plum, ['--tw-ring-color' as string]: W.plum }}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
          </button>
        </div>
      </div>
    </div>
  );
};

export default Playground;
