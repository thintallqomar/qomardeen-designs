import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { PhoneShell, fitPhone } from './Phone';
import {
  ALERTS, CATEGORIES, DAYS_IN_MONTH, FONT, LIMIT, START_SPEND, T, TODAY, cat, naira, type Alert,
} from './data';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekday = (day: number) => WEEKDAYS[new Date(2026, 11, day).getDay()];
const LIMITS = [200000, 300000, 500000];
const CASH_OUT = 30000;

interface Row { key: string; merchant: string; amount: number; cat: string | null; when: string; cash?: boolean; hint?: string; shownOnly?: boolean }
/** The three payments on Home in the file. Market is already inside the food total, so it is shown but not added again. */
const SEED: Row[] = [
  { key: 's1', merchant: 'POS PURCHASE MAMA PUT', amount: 2500, cat: null, when: 'Today', hint: 'eating' },
  { key: 's2', merchant: 'Market', amount: 7500, cat: 'food', when: 'Today', shownOnly: true },
  { key: 's3', merchant: 'TRANSFER TO CHIDI OKAFOR', amount: 11000, cat: null, when: 'Yesterday', hint: 'family' },
];

/** Theme tokens for the coded phone, light and dark, from the Figma file. */
const theme = (dark: boolean) => dark
  ? { bg: T.bg, card: T.card, text: T.text, muted: T.muted, faint: 'rgba(243,244,250,.12)', action: T.action, over: T.over, ok: T.ok, wait: T.wait }
  : { bg: '#f6f6f8', card: '#ffffff', text: '#111114', muted: '#5a5e70', faint: 'rgba(17,17,20,.08)', action: T.actionLight, over: '#b3142b', ok: '#1f6b34', wait: '#a06b00' };

/**
 * A working model of Trakam's Home screen, coded from the Figma file.
 * Same maths as the app: what's left, the 20-cell pace bar with a ring on today, the daily average,
 * where the month will end, and cash worked out from what you count. All amounts are sample data.
 */
const Playground = () => {
  const reduce = useReducedMotion();
  const [dark, setDark] = useState(true);
  const [day, setDay] = useState(TODAY);
  const [limit, setLimit] = useState(LIMIT);
  const [sent, setSent] = useState(0); // how many sample alerts have arrived
  const [rows, setRows] = useState<Row[]>(SEED);
  const [sheet, setSheet] = useState<Row | null>(null);
  const [cashLeft, setCashLeft] = useState('');
  const [cashSpent, setCashSpent] = useState<number | null>(null);
  const [log, setLog] = useState('Nothing has happened yet. Send a debit alert to start.');

  const c = theme(dark);
  const byCat = useMemo(() => {
    const m: Record<string, number> = { ...START_SPEND };
    for (const r of rows) if (r.cat && !r.shownOnly) m[r.cat] = (m[r.cat] ?? 0) + r.amount;
    return m;
  }, [rows]);
  const unsorted = rows.filter(r => !r.cat && !r.cash).reduce((a, r) => a + r.amount, 0); // starts at ₦13,500, as in the file
  const cash = cashSpent ?? 0;
  const spent = Object.values(byCat).reduce((a, b) => a + b, 0) + unsorted + cash;
  const left = limit - spent;
  const pct = spent / limit;
  const filled = Math.min(20, Math.round(pct * 20));
  const ring = Math.min(19, Math.max(0, Math.ceil((day / DAYS_IN_MONTH) * 20) - 1));
  const avg = spent / day;
  const projected = avg * DAYS_IN_MONTH;
  const over = projected > limit;
  const waiting = rows.filter(r => !r.cat && !r.cash).length;
  const nextAlert: Alert | undefined = ALERTS[sent];

  const segments = [
    ...Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ key: id, v, color: dark ? cat(id).dark : cat(id).light })),
    { key: 'cash', v: cash, color: dark ? '#9aa0b8' : '#7b8094' },
    { key: 'unsorted', v: unsorted, color: c.wait },
  ].filter(s => s.v > 0);

  const sendAlert = () => {
    if (!nextAlert) return;
    // The banner shows the newest payment, so it opens on what just arrived.
    const row: Row = { key: `a${nextAlert.id}`, merchant: nextAlert.merchant, amount: nextAlert.amount, cat: null, when: nextAlert.when, hint: nextAlert.hint };
    setRows(r => [row, ...r]);
    setSent(n => n + 1);
    setLog(`A debit alert for ${naira(nextAlert.amount)} arrived from ${nextAlert.merchant}. It counts toward your total and waits for a category.`);
  };
  const choose = (row: Row, id: string) => {
    setRows(rs => rs.map(r => (r.key === row.key ? { ...r, cat: id } : r)));
    setSheet(null);
    setLog(`${naira(row.amount)} sorted into ${cat(id).name}. Your total stayed at ${naira(spent)}: sorting never changes it.`);
  };
  const saveCount = () => {
    const n = Math.round(Number(cashLeft.replace(/[^\d.]/g, '')));
    if (!Number.isFinite(n) || cashLeft.trim() === '') return;
    const leftNow = Math.min(CASH_OUT, Math.max(0, n));
    setCashSpent(CASH_OUT - leftNow);
    setLog(`You counted ${naira(leftNow)} left of ${naira(CASH_OUT)}, so ${naira(CASH_OUT - leftNow)} is recorded as cash spent. The withdrawal itself never counted.`);
  };
  const reset = () => {
    setDay(TODAY); setLimit(LIMIT); setSent(0); setRows(SEED); setSheet(null); setCashLeft(''); setCashSpent(null); setDark(true);
    setLog('Back to the start: Friday 11 December, ₦181,740 spent of ₦300,000.');
  };

  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 260, damping: 30 };
  const recent: Row[] = [
    ...(cashSpent !== null ? [{ key: 'cash', merchant: 'Cash, as you reported', amount: cashSpent, cat: null, when: 'Counted', cash: true }] : []),
    ...rows,
  ];

  const step = 'flex gap-4 border-t pt-5 pb-6';
  const num = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold';

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 items-start" style={{ fontFamily: FONT }}>
      {/* Controls */}
      <div className="order-2 lg:order-1">
        <ol className="max-w-xl">
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>1</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>A debit alert arrives</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>Your bank emails it. Trakam turns it into a payment that waits for a category.</p>
              <button
                type="button"
                onClick={sendAlert}
                disabled={!nextAlert}
                className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-transform active:scale-95 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1022] focus-visible:ring-[#8e97ff]"
                style={{ background: T.action, color: '#0c1022' }}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {nextAlert ? `Send a ${naira(nextAlert.amount)} alert` : 'No more sample alerts'}
              </button>
            </div>
          </li>
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>2</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>Sort it with one tap</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>
                Tap a payment marked <span style={{ color: T.wait }}>Needs a category</span> on the phone and pick one.
                {waiting > 0 && <> <strong style={{ color: T.text }}>{waiting} waiting.</strong></>}
              </p>
            </div>
          </li>
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>3</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>Move through the month</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>Same spending, a different date. Watch the ring and the month-end figure move.</p>
              <label className="mt-4 block">
                <span className="flex items-baseline justify-between text-sm" style={{ color: T.muted }}>
                  <span>Today is</span>
                  <span className="font-bold tabular-nums" style={{ color: T.text }}>{weekday(day)} {day} December</span>
                </span>
                <input
                  type="range" min={1} max={DAYS_IN_MONTH} value={day}
                  onChange={e => setDay(Number(e.target.value))}
                  className="mt-3 w-full accent-[#8e97ff]"
                  aria-label="Day of the month"
                />
              </label>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Monthly limit">
                {LIMITS.map(l => (
                  <button
                    key={l} type="button" onClick={() => setLimit(l)} aria-pressed={limit === l}
                    className="rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                    style={limit === l ? { background: T.text, color: T.bg } : { background: T.card, color: T.muted }}
                  >
                    {naira(l)} limit
                  </button>
                ))}
              </div>
            </div>
          </li>
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>4</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>Count your cash</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>You took out {naira(CASH_OUT)}. The reminder asks how much is left. You count, Trakam does the maths.</p>
              <form className="mt-4 flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); saveCount(); }}>
                <label className="sr-only" htmlFor="tk-cash">How much cash is left?</label>
                <span className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: T.muted }}>₦</span>
                  <input
                    id="tk-cash" inputMode="numeric" placeholder="7,500" value={cashLeft}
                    onChange={e => setCashLeft(e.target.value)}
                    className="w-40 rounded-full border bg-transparent py-2.5 pl-9 pr-4 font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                    style={{ borderColor: T.line, color: T.text }}
                  />
                </span>
                <button type="submit" className="rounded-full px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]" style={{ background: T.card, color: T.text }}>
                  Save count
                </button>
              </form>
              {cashSpent !== null && (
                <p className="mt-3 text-sm tabular-nums" style={{ color: T.muted }}>
                  {naira(CASH_OUT)} − {naira(CASH_OUT - cashSpent)} left = <strong style={{ color: T.text }}>{naira(cashSpent)} spent</strong>
                </p>
              )}
            </div>
          </li>
        </ol>
        <div className="mt-2 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: T.line }}>
          <button
            type="button" onClick={() => setDark(d => !d)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
            style={{ background: T.card, color: T.text }}
          >
            {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            {dark ? 'Switch the phone to light' : 'Switch the phone to dark'}
          </button>
          <button
            type="button" onClick={reset}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
            style={{ color: T.muted }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start again
          </button>
        </div>
        <p className="mt-6 max-w-xl rounded-2xl p-4 text-sm leading-relaxed" style={{ background: T.card, color: T.text }} aria-live="polite">
          <span className="mb-1 block text-xs font-bold uppercase tracking-widest" style={{ color: T.action }}>What just happened</span>
          {log}
        </p>
      </div>

      {/* The coded phone */}
      <div className="order-1 lg:order-2 mx-auto lg:sticky lg:top-[4.5rem]">
        <PhoneShell width={fitPhone(360, 86, 110, 250)}>
          <motion.div
            className="absolute inset-0 overflow-y-auto overscroll-contain"
            animate={{ backgroundColor: c.bg }}
            transition={{ duration: reduce ? 0 : 0.5 }}
            style={{ color: c.text, fontFamily: FONT, scrollbarWidth: 'none' }}
          >
            <div className="flex items-center justify-between px-6 pt-3 text-[13px] font-semibold"><span>9:41</span><span aria-hidden="true">●●●</span></div>
            <div className="px-4 pb-24 pt-4">
              <p className="text-[12px]" style={{ color: c.muted }}>{weekday(day)} {day} December</p>
              <div className="flex items-center justify-between">
                <p className="text-[19px] font-bold tracking-tight">Good morning, Ada</p>
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full" style={{ background: c.card }}>
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {waiting > 0 && (
                    <motion.span key={waiting} initial={{ scale: reduce ? 1 : 0 }} animate={{ scale: 1 }} className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold" style={{ background: c.wait, color: '#0c1022' }}>
                      {waiting}
                    </motion.span>
                  )}
                </span>
              </div>

              {/* Left to spend */}
              <motion.div layout className="mt-4 rounded-2xl p-4" animate={{ backgroundColor: c.card }} transition={{ duration: reduce ? 0 : 0.5 }}>
                <div className="flex items-center justify-between text-[13px]">
                  <span style={{ color: c.muted }}>Left to spend</span>
                  <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: c.faint }}>{Math.round(pct * 100)}% spent</span>
                </div>
                <p className="mt-1 text-[34px] font-extrabold tracking-[-0.04em] tabular-nums" style={{ color: left < 0 ? c.over : c.text }}>
                  {left < 0 ? '−' : ''}{naira(Math.abs(left))}
                </p>
                <p className="text-[12px] tabular-nums" style={{ color: c.muted }}>{naira(spent)} spent of {naira(limit)} · {DAYS_IN_MONTH - day} days to go</p>
                <div className="relative mt-3 flex h-2 overflow-hidden rounded-full" style={{ background: c.faint }}>
                  {segments.map(s => (
                    <motion.span key={s.key} layout transition={spring} className="h-full" style={{ background: s.color, width: `${Math.min(100, (s.v / limit) * 100)}%` }} />
                  ))}
                  <motion.span className="absolute top-[-3px] h-[14px] w-[2px] rounded" animate={{ left: `${(day / DAYS_IN_MONTH) * 100}%` }} transition={spring} style={{ background: c.text }} />
                </div>
              </motion.div>

              {/* Pace */}
              <motion.div className="mt-3 rounded-2xl p-4" animate={{ backgroundColor: c.card }} transition={{ duration: reduce ? 0 : 0.5 }}>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold">Whole month</span>
                  <span style={{ color: c.muted }}>{naira(avg, 0)} a day</span>
                </div>
                <div className="mt-3 flex justify-between" role="img" aria-label={`${filled} of 20 cells filled; the ring is on cell ${ring + 1}, where a steady month would be today`}>
                  {Array.from({ length: 20 }, (_, i) => (
                    <motion.span
                      key={i}
                      className="block h-[18px] w-[9px] rounded-full"
                      animate={{
                        backgroundColor: i < filled ? (pct > 1 ? c.over : c.action) : c.faint,
                        boxShadow: i === ring ? `0 0 0 2px ${c.bg}, 0 0 0 3.5px ${c.text}` : '0 0 0 0px transparent',
                      }}
                      transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : i * 0.015 }}
                    />
                  ))}
                </div>
                <p className="mt-3 text-[12px] leading-snug" style={{ color: c.muted }}>
                  At this pace, <strong className="tabular-nums" style={{ color: over ? c.over : c.ok }}>{naira(projected)}</strong> by 31 December.{' '}
                  {over ? <>That's <span className="tabular-nums" style={{ color: c.over }}>{naira(projected - limit)}</span> over.</> : <>That's inside your limit.</>}
                </p>
              </motion.div>

              {/* Recent */}
              <p className="mt-5 text-[15px] font-bold">Recent</p>
              <ul className="mt-2 space-y-2">
                <AnimatePresence initial={false}>
                  {recent.map(r => {
                    const k = r.cat ? cat(r.cat) : null;
                    const col = r.cash ? (dark ? '#9aa0b8' : '#7b8094') : k ? (dark ? k.dark : k.light) : c.wait;
                    const tappable = !r.cat && !r.cash;
                    const inner = (
                      <>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold" style={{ background: `${col}26`, color: col }}>
                          {r.cash ? '₦' : k ? k.short[0] : '?'}
                        </span>
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block truncate text-[12.5px] font-semibold">{r.merchant}</span>
                          <span className="block text-[11px]" style={{ color: k || r.cash ? c.muted : c.wait }}>
                            {r.cash ? 'Cash, reported by you' : k ? k.name : 'Needs a category'} · {r.when}
                          </span>
                        </span>
                        <span className="text-[12.5px] font-semibold tabular-nums">{naira(r.amount)}</span>
                      </>
                    );
                    return (
                      <motion.li
                        key={r.key}
                        layout
                        initial={reduce ? false : { opacity: 0, y: -16, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1, backgroundColor: c.card }}
                        exit={{ opacity: 0 }}
                        transition={spring}
                        className="rounded-xl"
                      >
                        {tappable ? (
                          <button
                            type="button" onClick={() => setSheet(r)}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                            style={{ boxShadow: `0 0 0 1.5px ${c.wait}66 inset` }}
                            aria-label={`${r.merchant}, ${naira(r.amount)}, needs a category. Choose one`}
                          >
                            {inner}
                          </button>
                        ) : (
                          <div className="flex items-center gap-3 px-3 py-2.5">{inner}</div>
                        )}
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
          </motion.div>

          {/* New alert banner */}
          <AnimatePresence>
            {rows[0] && !rows[0].cat && !sheet && (
              <motion.button
                key={rows[0].key}
                type="button"
                onClick={() => setSheet(rows[0])}
                initial={reduce ? false : { y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -90, opacity: 0 }}
                transition={spring}
                className="absolute inset-x-3 top-9 z-10 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                style={{ background: dark ? 'rgba(30,35,66,.92)' : 'rgba(255,255,255,.95)', color: c.text, fontFamily: FONT }}
                aria-label={`New payment: ${naira(rows[0].amount)} at ${rows[0].merchant}. Choose a category`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-extrabold" style={{ background: c.action, color: dark ? '#0c1022' : '#fff' }}>tk</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold" style={{ color: c.muted }}>Trakam · now</span>
                  <span className="block truncate text-[12.5px] font-bold">{naira(rows[0].amount, 2)} needs a category</span>
                </span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Choose a category sheet */}
          <AnimatePresence>
            {sheet && (
              <>
                <motion.div key="scrim" className="absolute inset-0 z-20" style={{ background: 'rgba(5,7,18,.55)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(null)} />
                <motion.div
                  key="sheet"
                  role="dialog" aria-modal="true" aria-label="Choose a category"
                  initial={reduce ? false : { y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={spring}
                  className="absolute inset-x-0 bottom-0 z-30 max-h-[82%] overflow-y-auto rounded-t-[26px] px-4 pb-6 pt-3"
                  style={{ background: dark ? '#11152b' : '#fff', color: c.text, fontFamily: FONT }}
                >
                  <div className="mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: c.faint }} />
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[26px] font-extrabold tracking-[-0.04em] tabular-nums">{naira(sheet.amount, 2)}</p>
                      <p className="text-[11.5px]" style={{ color: c.muted }}>{sheet.merchant}, {day} Dec 2026</p>
                    </div>
                    <button type="button" onClick={() => setSheet(null)} className="rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]" style={{ background: c.faint }} aria-label="Close">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <ul className="mt-3 grid grid-cols-2 gap-1.5">
                    {CATEGORIES.map((k, i) => {
                      const col = dark ? k.dark : k.light;
                      const suggested = sheet.hint === k.id;
                      return (
                        <motion.li key={k.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.05 + i * 0.02 }}>
                          <button
                            type="button" onClick={() => choose(sheet, k.id)}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                            style={{ background: suggested ? `${col}22` : c.faint, boxShadow: suggested ? `0 0 0 1.5px ${col} inset` : undefined }}
                          >
                            <span className="h-3 w-3 shrink-0 rounded" style={{ background: col }} />
                            <span className="truncate">{k.name}</span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 text-[11px]" style={{ color: c.muted }}>Changing the category never changes your total.</p>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </PhoneShell>
        <p className="mt-4 text-center text-xs" style={{ color: T.muted }}>Coded from the Figma file. Sample amounts.</p>
      </div>
    </div>
  );
};

export default Playground;
