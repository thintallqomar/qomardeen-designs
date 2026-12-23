import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Bell, Moon, RotateCcw, Sun } from 'lucide-react';
import { PhoneShell, fitPhone } from './Phone';
import CodedApp, { weekday, type Row } from './CodedApp';
import { ALERTS, DAYS_IN_MONTH, FONT, LIMIT, START_SPEND, T, TODAY, cat, naira, type Alert } from './data';

const LIMITS = [200000, 300000, 500000];
const CASH_IN_HAND = 12500;

/** The payments under Recent on Home in the file. Market, Netflix and Jumia are already inside the totals, so they are shown but not added again. */
const SEED: Row[] = [
  { key: 's1', merchant: 'POS PURCHASE MAMA PUT', amount: 2500, cat: null, when: 'Today' },
  { key: 's2', merchant: 'Market', amount: 7500, cat: 'food', when: 'Today', shownOnly: true },
  { key: 's3', merchant: 'TRANSFER TO CHIDI OKAFOR', amount: 11000, cat: null, when: 'Yesterday' },
  { key: 's4', merchant: 'NETFLIX', amount: 3520, cat: 'fun', when: 'Yesterday', shownOnly: true },
  { key: 's5', merchant: 'JUMIA ORDER', amount: 23100, cat: 'shopping', when: 'Yesterday', shownOnly: true },
];

/**
 * A working copy of Trakam's Home and Budgets screens, coded from the Figma file at the app's own size.
 * Same maths as the app: what's left, the Tide card on Budgets (the app's own model, in tide.ts), the daily average and
 * cash worked out from what you count. All amounts are sample data.
 */
const Playground = () => {
  const reduce = useReducedMotion();
  const [dark, setDark] = useState(true);
  const [day, setDay] = useState(TODAY);
  const [limit, setLimit] = useState(LIMIT);
  const [sent, setSent] = useState(0); // how many sample alerts have arrived
  const [rows, setRows] = useState<Row[]>(SEED);
  const [sheet, setSheet] = useState<Row | null>(null);
  const [banner, setBanner] = useState<Row | null>(null);
  const [tab, setTab] = useState<'home' | 'budgets'>('home');
  const [setupHidden, setSetupHidden] = useState(false);
  const [cashLeft, setCashLeft] = useState('');
  const [cashInHand, setCashInHand] = useState(CASH_IN_HAND);
  const [log, setLog] = useState('Nothing has happened yet. Send a debit alert to start.');

  // A notification stays up for a few seconds, as on a phone.
  useEffect(() => {
    if (!banner) return;
    const id = window.setTimeout(() => setBanner(null), 5000);
    return () => window.clearTimeout(id);
  }, [banner]);

  const byCat = useMemo(() => {
    const m: Record<string, number> = { ...START_SPEND };
    for (const r of rows) if (r.cat && !r.shownOnly) m[r.cat] = (m[r.cat] ?? 0) + r.amount;
    return m;
  }, [rows]);
  const unsorted = rows.filter(r => !r.cat).reduce((a, r) => a + r.amount, 0); // starts at ₦13,500, as in the file
  const spent = Object.values(byCat).reduce((a, b) => a + b, 0) + unsorted;
  const todayAdded = rows.filter(r => !r.key.startsWith('s')).reduce((a, r) => a + r.amount, 0);
  const avg = spent / day;
  const projected = avg * DAYS_IN_MONTH;
  const over = projected > limit;
  const waiting = rows.filter(r => !r.cat).length;
  const nextAlert: Alert | undefined = ALERTS[sent];

  const sendAlert = () => {
    if (!nextAlert) return;
    const row: Row = { key: `a${nextAlert.id}`, merchant: nextAlert.merchant, amount: nextAlert.amount, cat: null, when: 'Today' };
    setRows(r => [row, ...r]);
    setSent(n => n + 1);
    setTab('home');
    setBanner(row);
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
    const leftNow = Math.min(cashInHand, Math.max(0, n));
    const used = cashInHand - leftNow;
    setCashInHand(leftNow);
    setCashLeft('');
    if (used > 0) {
      setRows(r => [{ key: `c${Date.now()}`, merchant: 'CASH, AS YOU COUNTED', amount: used, cat: null, when: 'Today' }, ...r]);
      setTab('home');
    }
    setLog(used > 0
      ? `You counted ${naira(leftNow)} left of ${naira(leftNow + used)}, so ${naira(used)} of cash was spent. It joins your total and waits for a category.`
      : `You counted ${naira(leftNow)}, the same as before, so nothing changed.`);
  };
  const reset = () => {
    setDay(TODAY); setLimit(LIMIT); setSent(0); setRows(SEED); setSheet(null); setBanner(null); setTab('home');
    setSetupHidden(false); setCashLeft(''); setCashInHand(CASH_IN_HAND); setDark(true);
    setLog('Back to the start: Friday 11 December, ₦181,740 spent of ₦300,000.');
  };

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
                Tap the notification, or a payment marked <span style={{ color: T.wait }}>Needs a category</span> on the phone, and pick one.
                {waiting > 0 && <> <strong style={{ color: T.text }}>{waiting} waiting.</strong></>}
              </p>
            </div>
          </li>
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>3</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>Move through the month</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>
                Same spending, a different date. On{' '}
                <button type="button" onClick={() => setTab(tab === 'budgets' ? 'home' : 'budgets')} className="font-semibold underline decoration-dotted underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]" style={{ color: T.action }}>
                  {tab === 'budgets' ? 'Budgets' : 'the Budgets tab'}
                </button>, the water is the money left. Spend ahead of the month and a yellow band shows by how much.
              </p>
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
              <p className="mt-4 text-sm leading-relaxed tabular-nums" style={{ color: T.muted }} aria-live="polite">
                At {naira(avg, 0)} a day, December ends at <strong style={{ color: over ? T.over : T.ok }}>{naira(projected)}</strong>.{' '}
                {over ? <>That's <span style={{ color: T.over }}>{naira(projected - limit)}</span> over the limit.</> : <>That's inside the limit.</>}
              </p>
            </div>
          </li>
          <li className={step} style={{ borderColor: T.line }}>
            <span className={num} style={{ background: T.card, color: T.action }}>4</span>
            <div className="flex-1">
              <h3 className="text-lg font-bold" style={{ color: T.text }}>Count your cash</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: T.muted }}>Home says {naira(cashInHand)} in hand. Count what's really left and Trakam works out what you spent.</p>
              <form className="mt-4 flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); saveCount(); }}>
                <label className="sr-only" htmlFor="tk-cash">How much cash is left?</label>
                <span className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: T.muted }}>₦</span>
                  <input
                    id="tk-cash" inputMode="numeric" placeholder="5,000" value={cashLeft}
                    onChange={e => setCashLeft(e.target.value)}
                    className="w-40 rounded-full border bg-transparent py-2.5 pl-9 pr-4 font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]"
                    style={{ borderColor: T.line, color: T.text }}
                  />
                </span>
                <button type="submit" className="rounded-full px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]" style={{ background: T.card, color: T.text }}>
                  Save count
                </button>
              </form>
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
          <CodedApp
            m={{ dark, day, limit, byCat, unsorted, spent, rows, waiting, todayAdded, cashInHand, setupHidden, tab, sheet, banner }}
            a={{
              setTab, openSheet: r => { setSheet(r); setBanner(null); }, closeSheet: () => setSheet(null), choose,
              hideSetup: () => { setSetupHidden(true); setLog('Finish setting up is hidden. Every step in it is optional, so Home lets you put it away.'); },
              count: () => { const el = document.getElementById('tk-cash'); el?.focus(); el?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); },
            }}
          />
        </PhoneShell>
        <p className="mt-4 text-center text-xs" style={{ color: T.muted }}>Coded from the Figma file at the app's real size. Sample amounts.</p>
      </div>
    </div>
  );
};

export default Playground;
