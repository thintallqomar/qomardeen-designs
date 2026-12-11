import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDownToLine, ArrowLeftRight, ArrowUpRight, Home, Plus, Receipt, User, Wallet } from 'lucide-react';
import { BALANCES, CURRENCIES, DISPLAY, W, money, toNgn, type Code } from './data';
import { Coin, EASE, StatusBar } from './ui';

/** Money coming in, as the hero plays it (sample amounts). */
const INCOMING: { code: Code; amount: number; from: string }[] = [
  { code: 'GBP', amount: 250, from: 'Salary, Brighton' },
  { code: 'USD', amount: 120, from: 'Client in Austin' },
  { code: 'CAD', amount: 80, from: 'Refund, Toronto' },
  { code: 'EUR', amount: 45, from: 'Friend in Lisbon' },
];

const px = (n: number) => `calc(var(--pw) * ${n / 393})`;

/**
 * WalPay's wallet screen, rebuilt in code from the Figma file so it stays sharp at any size.
 * Money arrives and stays in its own currency. All amounts are samples.
 */
const CodedWallet = ({ playing = true }: { playing?: boolean }) => {
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reduce || !playing) return;
    const id = setInterval(() => setTick(t => t + 1), 3400);
    return () => clearInterval(id);
  }, [reduce, playing]);

  const round = tick % (INCOMING.length + 1);
  const arrived = INCOMING.slice(0, round);
  const latest = round > 0 ? INCOMING[round - 1] : null;

  const balances = useMemo(() => BALANCES.map(b => ({
    ...b,
    amount: b.amount + arrived.filter(a => a.code === b.code).reduce((s, a) => s + a.amount, 0),
  })), [arrived]);
  const total = balances.reduce((s, b) => s + toNgn(b.code, b.amount), 0);

  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: '#f7f7f8', color: W.ink, fontFamily: "'Inter', system-ui, sans-serif" }}>
      <StatusBar />

      {/* Money in */}
      <AnimatePresence>
        {latest && (
          <motion.div
            key={round}
            initial={{ y: '-140%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-140%', opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="absolute z-20 flex items-center"
            style={{ left: px(14), right: px(14), top: px(50), gap: px(10), padding: px(11), borderRadius: px(18), background: 'rgba(31,18,35,.92)', color: '#fff', backdropFilter: 'blur(10px)', boxShadow: '0 12px 30px -12px rgba(0,0,0,.5)' }}
          >
            <Coin code={latest.code} size={px(30)} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-semibold" style={{ fontSize: px(13) }}>{money(latest.code, latest.amount)} received</span>
              <span className="block opacity-70" style={{ fontSize: px(11) }}>{latest.from} · kept in {latest.code}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center font-semibold" style={{ marginTop: px(22), fontSize: px(16) }}>Wallet</p>

      <div style={{ padding: `${px(18)} ${px(20)} 0` }}>
        <p style={{ fontSize: px(12), color: W.muted }}>Total balance</p>
        <div className="flex items-end justify-between" style={{ marginTop: px(4) }}>
          <motion.p key={Math.round(total)} initial={reduce ? false : { opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }}
            className="font-bold tabular-nums" style={{ fontFamily: DISPLAY, fontSize: px(30), letterSpacing: '-0.03em', lineHeight: 1 }}>
            {money('NGN', total)}
          </motion.p>
          <span className="inline-flex items-center rounded-full font-semibold" style={{ gap: px(5), padding: `${px(4)} ${px(9)} ${px(4)} ${px(4)}`, fontSize: px(11), border: `1px solid ${W.mint}` }}>
            <Coin code="NGN" size={px(14)} /> NGN
          </span>
        </div>
        <p style={{ fontSize: px(11.5), color: W.muted, marginTop: px(6) }}>Across 5 currencies, each kept as it arrived</p>

        <div className="grid grid-cols-4" style={{ marginTop: px(18), gap: px(8) }}>
          {[['Send', ArrowUpRight], ['Add', Plus], ['Withdraw', ArrowDownToLine], ['Convert', ArrowLeftRight]].map(([label, Icon], i) => {
            const I = Icon as typeof Plus;
            return (
              <span key={label as string} className="flex flex-col items-center" style={{ gap: px(6) }}>
                <span className="flex items-center justify-center rounded-full" style={{ width: px(46), height: px(46), background: i === 0 ? W.mint : '#fff', color: i === 0 ? W.ink : W.plum, boxShadow: i === 0 ? 'none' : `0 0 0 1px ${W.line} inset` }}>
                  <I style={{ width: px(19), height: px(19) }} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span style={{ fontSize: px(11), fontWeight: 500 }}>{label as string}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-hidden" style={{ marginTop: px(20), padding: `0 ${px(16)}` }}>
        <p className="font-semibold" style={{ fontSize: px(13), margin: `0 ${px(4)} ${px(8)}` }}>Your currencies</p>
        <div className="flex flex-col" style={{ gap: px(8) }}>
          {balances.map(b => {
            const hot = latest?.code === b.code;
            return (
              <motion.div key={b.code} layout
                className="flex items-center"
                animate={{ backgroundColor: hot ? '#e9fbf5' : '#ffffff', boxShadow: hot ? `0 0 0 1.5px ${W.mint} inset` : `0 0 0 1px ${W.line} inset` }}
                transition={{ duration: 0.5 }}
                style={{ gap: px(10), padding: `${px(10)} ${px(12)}`, borderRadius: px(14) }}>
                <Coin code={b.code} size={px(30)} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-semibold" style={{ fontSize: px(13) }}>{b.code}{b.code === 'NGN' && <span style={{ color: W.mintText, fontWeight: 500 }}> · Primary</span>}</span>
                  <span className="block truncate" style={{ fontSize: px(10.5), color: W.muted }}>{CURRENCIES[b.code].name}</span>
                </span>
                <span className="text-right leading-tight">
                  <span className="block font-semibold tabular-nums" style={{ fontSize: px(13) }}>{money(b.code, b.amount)}</span>
                  {b.code !== 'NGN' && <span className="block tabular-nums" style={{ fontSize: px(10), color: W.muted }}>≈ {money('NGN', toNgn(b.code, b.amount))}</span>}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-around" style={{ margin: `0 ${px(14)} ${px(22)}`, padding: px(6), borderRadius: px(30), background: '#fff', boxShadow: `0 0 0 1px ${W.line} inset, 0 10px 24px -14px rgba(47,27,53,.35)` }}>
        {[['Home', Home], ['Activity', Receipt], ['Wallet', Wallet], ['Profile', User]].map(([label, Icon]) => {
          const I = Icon as typeof Home;
          const on = label === 'Wallet';
          return (
            <span key={label as string} className="flex flex-col items-center justify-center rounded-full" style={{ gap: px(2), width: px(64), height: px(46), background: on ? W.mint : 'transparent', color: on ? W.ink : W.muted }}>
              <I style={{ width: px(17), height: px(17) }} strokeWidth={2} aria-hidden="true" />
              <span style={{ fontSize: px(9.5), fontWeight: 600 }}>{label as string}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default CodedWallet;
