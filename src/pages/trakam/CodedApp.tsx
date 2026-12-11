import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Banknote, Bell, BriefcaseMedical, Bus, ChartColumn, ChartPie, ChevronRight, Circle, Clapperboard, Ellipsis,
  Gift, House, Landmark, List, Plus, RadioTower, ShoppingBag, ShoppingCart, Utensils, X, Zap, type LucideIcon,
} from 'lucide-react';
import { CATEGORIES, DAYS_IN_MONTH, FONT, MONTH, TODAY, cat, naira } from './data';

/**
 * Trakam's Home, Budgets and Choose a category screens, coded at the app's own size (393 × 852 points)
 * with the sizes and colours measured from the Figma file, then scaled to fit the phone frame.
 */

export interface Row { key: string; merchant: string; amount: number; cat: string | null; when: string; shownOnly?: boolean }

const ICONS: Record<string, LucideIcon> = {
  food: ShoppingCart, eating: Utensils, transport: Bus, airtime: RadioTower, bills: Zap, rent: House,
  health: BriefcaseMedical, shopping: ShoppingBag, fun: Clapperboard, family: Gift, fees: Landmark, other: Ellipsis,
};
/** The order the app lists categories in, from the file. */
const PICK_ORDER = ['food', 'eating', 'transport', 'airtime', 'bills', 'rent', 'health', 'shopping', 'fun', 'family', 'fees', 'other'];
/** Category limits on the Budgets screen in the file. */
export const CAT_LIMITS: Record<string, number> = { food: 80000, eating: 40000, transport: 30000 };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const weekday = (day: number) => WEEKDAYS[new Date(2026, 11, day).getDay()];
/** Five days of spending ending today, shaped like the bars in the file. Today's bar grows with new payments. */
// The last five days of the sample month, so Home and the Insights calendar agree.
const WEEK = MONTH.slice(TODAY - 5, TODAY).map(d => d.amount);

export const palette = (dark: boolean) => dark
  ? {
      dark, bg: '#0c1022', card: '#151a33', border: '1px solid rgba(142,151,255,.12)', inner: '#1e2443', track: '#252b4a',
      text: '#f3f4fa', muted: '#aeb3ce', faint: '#8f95b4', action: '#8e97ff', onAction: '#0c1022', wait: '#ffc83d',
      waitText: '#ffc83d', bar: '#8a90ae', ok: '#5fd07f', over: '#ff6b78', tabLine: 'rgba(142,151,255,.12)',
      banner: '#242948',
    }
  : {
      dark, bg: '#f6f6f8', card: '#ffffff', border: '1px solid transparent', inner: '#f2f2f5', track: '#e6e6ea',
      text: '#111114', muted: '#4e4e58', faint: '#63636d', action: '#3d47d6', onAction: '#ffffff', wait: '#ffc83d',
      waitText: '#7a5200', bar: '#85858f', ok: '#2f9e55', over: '#c4202f', tabLine: 'rgba(17,17,20,.08)',
      banner: '#ffffff',
    };
type P = ReturnType<typeof palette>;

const t = (size: number, weight: number, color?: string, extra?: CSSProperties): CSSProperties =>
  ({ fontSize: size, fontWeight: weight, lineHeight: 1.28, color, ...extra });
const fade = 'background-color .4s ease, color .4s ease, border-color .4s ease';
const card = (p: P, extra?: CSSProperties): CSSProperties =>
  ({ background: p.card, border: p.border, borderRadius: 24, transition: fade, ...extra });
const focus = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e97ff]';
const tint = (hex: string, dark: boolean) => hex + (dark ? '2e' : '1f');
const catColor = (id: string, dark: boolean) => (dark ? cat(id).dark : cat(id).light);
const money = (n: number) => naira(n, 2);

/** Scales a 393 × 852 screen to whatever width the phone frame has. */
const Scaled = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setS(el.clientWidth / 393);
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / 393));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0">
      <div className="absolute left-0 top-0" style={{ width: 393, height: 852, transform: `scale(${s})`, transformOrigin: '0 0', visibility: s ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </div>
  );
};

const StatusBar = ({ p }: { p: P }) => (
  <div className="pointer-events-none absolute inset-x-0 top-0 z-40" style={{ height: 54 }} aria-hidden="true">
    <span className="absolute" style={{ left: 51, top: 18, ...t(17, 600, p.text), lineHeight: '22px' }}>9:41</span>
    <span className="absolute rounded-full bg-black" style={{ left: 134, top: 11, width: 125, height: 37 }} />
    <svg className="absolute" style={{ left: 285, top: 22 }} width="76" height="13" viewBox="0 0 76 13" fill={p.text}>
      <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="6" width="3" height="6" rx="1" />
      <rect x="10" y="3.5" width="3" height="8.5" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" />
      <path d="M31 3.2a9.6 9.6 0 0 1 13.4 0l1.2-1.2a11.3 11.3 0 0 0-15.8 0zm2.4 2.4a6.2 6.2 0 0 1 8.6 0l1.2-1.2a7.9 7.9 0 0 0-11 0zm2.4 2.4a2.8 2.8 0 0 1 3.8 0l-1.9 1.9z" />
      <rect x="51.5" y="1" width="21" height="11" rx="3.4" fill="none" stroke={p.text} strokeOpacity=".4" />
      <rect x="53.5" y="3" width="17" height="7" rx="1.8" /><rect x="73.5" y="4.5" width="1.5" height="4" rx=".7" fillOpacity=".45" />
    </svg>
  </div>
);

const HomeIndicator = ({ p }: { p: P }) => (
  <span aria-hidden="true" className="absolute z-40 rounded-full" style={{ left: 127, top: 838, width: 139, height: 5, background: p.text }} />
);

const Well = ({ p, id, size = 38, radius = 10 }: { p: P; id: string | null; size?: number; radius?: number }) => {
  if (!id) {
    return (
      <span className="flex shrink-0 items-center justify-center" style={{ width: size, height: size, borderRadius: radius, background: tint('#ffc83d', p.dark) }}>
        <span style={t(19, 700, p.waitText)}>?</span>
      </span>
    );
  }
  const Icon = ICONS[id] ?? Ellipsis;
  const col = catColor(id, p.dark);
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: size, height: size, borderRadius: radius, background: tint(col, p.dark), color: col }}>
      <Icon size={19} strokeWidth={2} aria-hidden="true" />
    </span>
  );
};

const Cells = ({ p, n, filled, ring, w, step, color, over }: { p: P; n: number; filled: number; ring: number; w: number; step: number; color: string; over?: boolean }) => (
  <div className="relative" style={{ height: 14, width: (n - 1) * step + w }}>
    {Array.from({ length: n }, (_, i) => (
      <span
        key={i}
        className="absolute top-0"
        style={{ left: i * step, width: w, height: 14, borderRadius: w / 2, background: i < filled ? (over ? p.over : color) : p.track, transition: 'background-color .35s ease' }}
      />
    ))}
    <motion.span
      className="absolute"
      animate={{ left: ring * step - 2.5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{ top: -2.5, width: w + 5, height: 19, borderRadius: (w + 5) / 2, border: `1.5px solid ${p.text}` }}
    />
  </div>
);

export interface AppModel {
  dark: boolean; day: number; limit: number; byCat: Record<string, number>; unsorted: number; spent: number;
  rows: Row[]; waiting: number; todayAdded: number; cashInHand: number; setupHidden: boolean;
  tab: 'home' | 'budgets'; sheet: Row | null; banner: Row | null;
}
export interface AppActions {
  setTab: (t: 'home' | 'budgets') => void; openSheet: (r: Row) => void; closeSheet: () => void;
  choose: (r: Row, id: string) => void; hideSetup: () => void; count: () => void;
}

const Home = ({ m, a, p }: { m: AppModel; a: AppActions; p: P }) => {
  const left = m.limit - m.spent;
  const pct = Math.round((m.spent / m.limit) * 100);
  const segs = [
    ...Object.entries(m.byCat).filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]).map(([id, v]) => ({ key: id, v, color: catColor(id, p.dark) })),
    { key: 'none', v: m.unsorted, color: p.wait },
  ].filter(s => s.v > 0);
  const top = [
    ...Object.entries(m.byCat).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id, v]) => ({ key: id, name: cat(id).name, v, color: catColor(id, p.dark) })),
    ...(m.unsorted > 0 ? [{ key: 'none', name: 'No category yet', v: m.unsorted, color: p.wait }] : []),
  ].slice(0, 4);
  const topMax = Math.max(...top.map(r => r.v), 1);
  const week = WEEK.map((v, i) => (i === 4 ? v + m.todayAdded : v));
  const weekMax = Math.max(...week);
  const avg = Math.floor((m.spent / m.day) * 100) / 100; // the app cuts to two places: ₦16,521.81

  return (
    <>
      {/* Header */}
      <p className="absolute" style={{ left: 16, top: 65, ...t(13.5, 500, p.muted) }}>{weekday(m.day)} {m.day} December</p>
      <p className="absolute" style={{ left: 16, top: 83, ...t(21, 700, p.text), letterSpacing: -0.2 }}>Good morning, Ada</p>
      <span className="absolute flex items-center justify-center rounded-full" style={{ left: 333, top: 66, width: 44, height: 44, ...card(p, { borderRadius: 22 }), color: p.text }} aria-hidden="true">
        <Bell size={19} strokeWidth={2} />
        {m.waiting > 0 && (
          <motion.span key={m.waiting} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="absolute flex items-center justify-center rounded-full" style={{ right: -4, top: -3, minWidth: 18, height: 18, padding: '0 4px', background: p.wait, ...t(11, 700, '#111114') }}>
            {m.waiting}
          </motion.span>
        )}
      </span>

      {/* Scrolling content */}
      <div className="absolute inset-x-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ top: 124, height: 651 }}>
        <div style={{ padding: '0 16px 96px' }}>
          <AnimatePresence initial={false}>
            {!m.setupHidden && (
              <motion.div key="setup" initial={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35 }} style={{ overflow: 'hidden' }}>
                <div style={card(p, { padding: '16px 16px 28px', marginBottom: 12, position: 'relative' })}>
                  <p style={t(17, 700, p.text)}>Finish setting up</p>
                  <p style={{ ...t(13.5, 500, p.muted), marginTop: 2 }}>1 of 6 done · each step is optional</p>
                  <ChevronRight size={14} className="absolute" style={{ right: 20, top: 26, color: p.faint }} aria-hidden="true" />
                  <div className="flex" style={{ gap: 4, marginTop: 14, marginLeft: 1 }}>
                    {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ width: 51, height: 5, borderRadius: 3, background: i === 1 ? p.ok : p.track }} />)}
                  </div>
                  <div className="flex items-center" style={{ marginTop: 12, marginLeft: 1, height: 63, borderRadius: 14, background: p.inner, padding: '0 16px 0 12px', gap: 12 }}>
                    <Circle size={24} strokeWidth={2} style={{ color: p.faint }} aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block" style={t(15.5, 600, p.text)}>About you</span>
                      <span className="block" style={t(13.5, 500, p.muted)}>Name, country and currency</span>
                    </span>
                    <span style={t(15, 700, p.action)}>Set</span>
                  </div>
                  <button type="button" onClick={a.hideSetup} className={`rounded ${focus}`} style={{ marginTop: 12, ...t(15, 700, p.action) }}>Hide from Home</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Left to spend */}
          <div style={card(p, { padding: '18px 16px 21px', position: 'relative' })}>
            <p style={t(15, 500, p.muted)}>Left to spend</p>
            <span className="absolute flex items-center justify-center" style={{ right: 16, top: 17, height: 26, padding: '0 12px', borderRadius: 999, background: p.inner, ...t(13, 700, p.text) }}>{pct}% spent</span>
            <p className="flex items-baseline tabular-nums" style={{ marginTop: 5, height: 50 }}>
              {left < 0 && <span style={t(40, 700, p.over, { letterSpacing: -1 })}>−</span>}
              <span style={t(24, 600, p.muted, { marginRight: 2 })}>₦</span>
              <span style={t(40, 700, left < 0 ? p.over : p.text, { letterSpacing: -1 })}>{Math.abs(left).toLocaleString('en-NG')}</span>
            </p>
            <p className="tabular-nums" style={{ marginTop: 6, ...t(14.5, 500, p.muted) }}>
              {naira(m.spent)} spent of {naira(m.limit)} · {DAYS_IN_MONTH - m.day} {DAYS_IN_MONTH - m.day === 1 ? 'day' : 'days'} to go
            </p>
            <div className="relative" style={{ marginTop: 18, marginLeft: 1, width: 327, height: 10 }}>
              <div className="absolute inset-0 flex overflow-hidden" style={{ borderRadius: 5, background: p.track, gap: 2 }}>
                {segs.map(s => (
                  <motion.span key={s.key} layout transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="h-full shrink-0" style={{ width: Math.max(2, (s.v / m.limit) * 327 - 2), background: s.color }} />
                ))}
              </div>
              <motion.span className="absolute" animate={{ left: ((m.day - 1) / DAYS_IN_MONTH) * 327 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} style={{ top: -7, width: 2, height: 18, borderRadius: 1, background: p.text }} />
            </div>
          </div>

          {/* Spent per day and By category */}
          <div className="flex" style={{ gap: 12, marginTop: 12 }}>
            <div className="relative" style={card(p, { width: 175, height: 208, padding: 16 })}>
              <p style={t(17, 700, p.text)}>Spent per day</p>
              <p className="tabular-nums" style={{ ...t(13, 500, p.muted), width: 122, marginTop: 1 }}>{money(avg)} a day on average</p>
              <ChevronRight size={13} className="absolute" style={{ right: 16, top: 48, color: p.faint }} aria-hidden="true" />
              {week.map((v, i) => {
                const h = Math.max(10, (v / weekMax) * 72);
                return (
                  <motion.span key={i} className="absolute" animate={{ height: h, top: 158 - h }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} style={{ left: 24 + i * 29, width: 14, borderRadius: 7, background: i === 4 ? p.text : p.bar }} />
                );
              })}
              {week.map((_, i) => (
                <span key={i} className="absolute text-center" style={{ left: 24 + i * 29 - 6, width: 26, top: 164, ...t(12, 600, i === 4 ? p.text : p.faint) }}>
                  {weekday(m.day - 4 + i)[0]}
                </span>
              ))}
            </div>
            <div className="relative" style={card(p, { width: 175, height: 208, padding: 16 })}>
              <p style={t(17, 700, p.text)}>By category</p>
              <ChevronRight size={13} className="absolute" style={{ right: 16, top: 22, color: p.faint }} aria-hidden="true" />
              {top.map((r, i) => (
                <div key={r.key} className="absolute" style={{ left: 17, top: 49 + i * 38, width: 141 }}>
                  <div className="flex items-baseline justify-between" style={{ gap: 6 }}>
                    <span className="truncate" style={t(13, 600, p.text)}>{r.name}</span>
                    <span className="shrink-0 tabular-nums" style={t(12.5, 500, p.muted)}>{naira(r.v)}</span>
                  </div>
                  <div className="overflow-hidden" style={{ marginTop: 4, height: 5, borderRadius: 3, background: p.track }}>
                    <motion.div animate={{ width: (r.v / topMax) * 141 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} style={{ height: 5, borderRadius: 3, background: r.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cash in hand */}
          <div className="flex items-center" style={card(p, { marginTop: 12, height: 72, padding: '0 16px', gap: 16 })}>
            <span className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 12, background: p.inner, color: p.muted }}>
              <Banknote size={19} aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block" style={t(13, 500, p.muted)}>Cash in hand, as you reported</span>
              <span className="block tabular-nums" style={t(16, 600, p.text)}>{money(m.cashInHand)}</span>
            </span>
            <button type="button" onClick={a.count} className={focus} style={{ height: 26, padding: '0 14px', borderRadius: 999, background: p.action, ...t(13, 700, p.onAction) }}>Count</button>
          </div>

          {/* Recent */}
          <p style={{ margin: '36px 4px 18px', ...t(20, 600, p.text) }}>Recent</p>
          <div style={card(p, { overflow: 'hidden' })}>
            <AnimatePresence initial={false}>
              {m.rows.map((r, i) => {
                const needs = !r.cat;
                const body = (
                  <>
                    <Well p={p} id={r.cat} />
                    <span className="min-w-0 flex-1 text-left" style={{ borderTop: i ? `1px solid ${p.tabLine}` : 'none', alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px 14px 0', marginLeft: 12 }}>
                      <span className="min-w-0 flex-1">
                        <span className="block" style={t(16, 600, p.text)}>{r.merchant}</span>
                        <span className="block" style={t(13.5, 500, needs ? p.waitText : p.muted)}>{needs ? 'Needs a category' : cat(r.cat!).name}</span>
                        <span className="block" style={t(13.5, 500, needs ? p.waitText : p.muted)}>{r.when}</span>
                      </span>
                      <span className="shrink-0 tabular-nums" style={t(16, 600, p.text)}>{money(r.amount)}</span>
                      <ChevronRight size={13} style={{ color: p.faint, flexShrink: 0 }} aria-hidden="true" />
                    </span>
                  </>
                );
                return (
                  <motion.div
                    key={r.key}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  >
                    {needs ? (
                      <button type="button" onClick={() => a.openSheet(r)} className={`flex w-full items-center ${focus}`} style={{ paddingLeft: 16 }} aria-label={`${r.merchant}, ${money(r.amount)}, needs a category. Choose one`}>
                        {body}
                      </button>
                    ) : (
                      <div className="flex items-center" style={{ paddingLeft: 16 }}>{body}</div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add button */}
      <span className="absolute flex items-center justify-center rounded-full" style={{ left: 317, top: 699, width: 56, height: 56, background: p.action, color: p.onAction, boxShadow: '0 10px 24px -8px rgba(0,0,0,.45)', zIndex: 5 }} aria-hidden="true">
        <Plus size={24} strokeWidth={2.2} />
      </span>
    </>
  );
};

const Budgets = ({ m, p }: { m: AppModel; p: P }) => {
  const left = m.limit - m.spent;
  const pct = m.spent / m.limit;
  const ring = Math.min(19, Math.max(0, Math.round((m.day / DAYS_IN_MONTH) * 20) - 1));
  const gone = Math.round(((m.day - 1) / (DAYS_IN_MONTH - 1)) * 100);
  const limited = Object.keys(CAT_LIMITS);
  const others = PICK_ORDER.filter(id => !limited.includes(id) && (m.byCat[id] ?? 0) > 0);
  const divider = `1px solid ${p.tabLine}`;
  return (
    <>
      <p className="absolute" style={{ left: 16, top: 65, ...t(32, 700, p.text), letterSpacing: -0.5 }}>Budgets</p>
      <p className="absolute" style={{ left: 16, top: 107, ...t(15, 500, p.muted) }}>{gone}% of the month gone</p>
      <div className="absolute inset-x-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ top: 140, height: 635 }}>
        <div style={{ padding: '32px 16px 40px' }}>
          <div style={card(p)}>
            <div className="flex items-center justify-between" style={{ height: 57, padding: '0 16px', borderBottom: divider }}>
              <span style={t(16, 600, p.text)}>December 2026</span>
              <span style={t(16, 600, p.text)}>This month</span>
            </div>
            <p className="flex items-center" style={{ height: 57, padding: '0 16px', ...t(16, 600, p.action) }}>Previous month</p>
          </div>

          <div className="relative" style={card(p, { marginTop: 12, padding: '20px 16px 22px' })}>
            <p style={t(17, 700, p.text)}>Whole month</p>
            <p className="tabular-nums" style={t(13, 500, p.muted)}>Limit {naira(m.limit)}</p>
            <span className="absolute flex items-center justify-center" style={{ right: 38, top: 24, height: 26, padding: '0 12px', borderRadius: 999, background: p.inner, ...t(13, 700, p.text) }}>{Math.round(pct * 100)}% spent</span>
            <ChevronRight size={13} className="absolute" style={{ right: 16, top: 31, color: p.faint }} aria-hidden="true" />
            <div style={{ marginTop: 21, marginLeft: 20 }} role="img" aria-label={`${Math.min(20, Math.round(pct * 20))} of 20 cells filled; the ring on cell ${ring + 1} is where a steady month would be today`}>
              <Cells p={p} n={20} filled={Math.min(20, Math.round(pct * 20))} ring={ring} w={7} step={15} color={p.text} over={pct > 1} />
            </div>
            <p className="tabular-nums" style={{ marginTop: 18, ...t(14, 500, left < 0 ? p.over : p.muted) }}>
              {left < 0 ? `${naira(-left)} over` : `${naira(left)} left`} · {naira(m.spent)} spent
            </p>
          </div>
          <p style={{ margin: '18px 16px 0', ...t(13, 500, p.muted), lineHeight: 1.4 }}>
            Each cell is 5% of the limit. The ringed cell is where a steady month would be today. Uncategorised spending counts toward the overall limit only.
          </p>

          <p style={{ margin: '28px 4px 14px', ...t(20, 600, p.text) }}>Categories</p>
          <div style={card(p, { overflow: 'hidden' })}>
            {limited.map((id, i) => {
              const v = m.byCat[id] ?? 0;
              const lim = CAT_LIMITS[id];
              const l = lim - v;
              return (
                <div key={id} style={{ padding: '14px 0 16px 16px', borderTop: i ? divider : 'none' }}>
                  <div className="flex items-center" style={{ gap: 12, paddingRight: 16 }}>
                    <Well p={p} id={id} />
                    <span className="min-w-0 flex-1">
                      <span className="block" style={t(16, 600, p.text)}>{cat(id).name}</span>
                      <span className="block tabular-nums" style={t(13.5, 500, p.muted)}>{money(v)} of {money(lim)}</span>
                    </span>
                    <span className="shrink-0 tabular-nums" style={t(16, 600, l < 0 ? p.over : p.text)}>{money(Math.abs(l))} {l < 0 ? 'over' : 'left'}</span>
                    <ChevronRight size={13} style={{ color: p.faint, flexShrink: 0 }} aria-hidden="true" />
                  </div>
                  <div style={{ marginTop: 14, marginLeft: 4 }}>
                    <Cells p={p} n={20} filled={Math.min(20, Math.round((v / lim) * 20))} ring={ring} w={9} step={17} color={catColor(id, p.dark)} over={l < 0} />
                  </div>
                </div>
              );
            })}
            <p className="flex items-center" style={{ height: 58, padding: '0 16px', borderTop: divider, ...t(16, 600, p.action) }}>Add a category limit</p>
          </div>
          <p style={{ margin: '12px 16px 0', ...t(13, 500, p.muted), lineHeight: 1.4 }}>Limits change only when you change them. Overspending is always shown.</p>

          <p style={{ margin: '32px 4px 14px', ...t(20, 600, p.text) }}>No limit set</p>
          <div style={card(p, { overflow: 'hidden' })}>
            {[...others.map(id => ({ id: id as string | null, name: cat(id).name, v: m.byCat[id] })), ...(m.unsorted > 0 ? [{ id: null, name: 'Uncategorised', v: m.unsorted }] : [])].map((r, i) => (
              <div key={r.name} className="flex items-center" style={{ paddingLeft: 16 }}>
                <Well p={p} id={r.id} />
                <span className="flex flex-1 items-center" style={{ height: 58, marginLeft: 12, paddingRight: 16, gap: 10, borderTop: i ? divider : 'none' }}>
                  <span className="flex-1" style={t(16, 600, p.text)}>{r.name}</span>
                  <span className="tabular-nums" style={t(16, 600, p.text)}>{money(r.v)}</span>
                  {r.id && <ChevronRight size={13} style={{ color: p.faint }} aria-hidden="true" />}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

const TabBar = ({ m, a, p }: { m: AppModel; a: AppActions; p: P }) => {
  const tabs: { key: string; label: string; Icon?: LucideIcon; to?: 'home' | 'budgets' }[] = [
    { key: 'home', label: 'Home', Icon: House, to: 'home' },
    { key: 'activity', label: 'Activity', Icon: List },
    { key: 'budgets', label: 'Budgets', Icon: ChartPie, to: 'budgets' },
    { key: 'insights', label: 'Insights', Icon: ChartColumn },
    { key: 'profile', label: 'Profile' },
  ];
  return (
    <nav className="absolute inset-x-0 z-20 flex" style={{ top: 775, height: 77, background: p.bg, borderTop: `1px solid ${p.tabLine}`, transition: fade }} aria-label="Trakam tabs">
      {tabs.map(({ key, label, Icon, to }) => {
        const on = m.tab === key;
        const col = on ? p.action : p.muted;
        const inner = (
          <>
            {Icon ? <Icon size={24} strokeWidth={1.9} style={{ color: col, marginTop: 10 }} aria-hidden="true" />
              : <span className="flex items-center justify-center rounded-full" style={{ marginTop: 10, width: 24, height: 24, background: p.inner, ...t(9, 700, p.action) }} aria-hidden="true">A</span>}
            <span style={{ marginTop: 2, ...t(10.5, 600, col) }}>{label}</span>
          </>
        );
        return to ? (
          <button key={key} type="button" onClick={() => a.setTab(to)} aria-current={on ? 'page' : undefined} className={`flex flex-1 flex-col items-center ${focus}`}>{inner}</button>
        ) : (
          <span key={key} className="flex flex-1 flex-col items-center">{inner}</span>
        );
      })}
    </nav>
  );
};

const Choose = ({ m, a, p }: { m: AppModel; a: AppActions; p: P }) => {
  const r = m.sheet!;
  return (
    <div className="absolute inset-0" style={{ background: p.bg }} role="dialog" aria-modal="true" aria-label="Choose a category">
      <button type="button" onClick={a.closeSheet} className={`absolute flex items-center justify-center rounded-full ${focus}`} style={{ left: 16, top: 63, width: 44, height: 44, ...card(p, { borderRadius: 22 }), color: p.text }} aria-label="Close">
        <X size={20} aria-hidden="true" />
      </button>
      <p className="absolute inset-x-0 text-center" style={{ top: 74, ...t(17, 600, p.text) }}>Choose a category</p>
      <div className="absolute inset-x-0 bottom-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ top: 111 }}>
        <p className="tabular-nums" style={{ margin: '12px 20px 0', ...t(40, 700, p.text), letterSpacing: -1 }}>{money(r.amount)}</p>
        <p style={{ margin: '3px 20px 0', ...t(15, 500, p.muted) }}>{r.merchant}, {m.day} Dec 2026</p>
        <div style={card(p, { margin: '32px 16px 40px', overflow: 'hidden' })}>
          {PICK_ORDER.map((id, i) => (
            <motion.button
              key={id}
              type="button"
              onClick={() => a.choose(r, id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + i * 0.025, duration: 0.25 }}
              className={`flex w-full items-center ${focus}`}
              style={{ paddingLeft: 17 }}
            >
              <Well p={p} id={id} />
              <span className="flex flex-1 items-center text-left" style={{ height: 59, marginLeft: 12, borderTop: i ? `1px solid ${p.tabLine}` : 'none', ...t(16, 600, p.text) }}>
                {CATEGORIES.find(c => c.id === id)!.name}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

/** The whole coded app. Put it inside a PhoneShell. */
const CodedApp = ({ m, a }: { m: AppModel; a: AppActions }) => {
  const reduce = useReducedMotion();
  const p = palette(m.dark);
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 280, damping: 32 };
  return (
    <Scaled>
      <div className="relative h-full w-full overflow-hidden" style={{ background: p.bg, color: p.text, fontFamily: FONT, transition: fade, WebkitFontSmoothing: 'antialiased', wordSpacing: '0.05em' }}>
        <StatusBar p={p} />
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={m.tab} className="absolute inset-0" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
            {m.tab === 'home' ? <Home m={m} a={a} p={p} /> : <Budgets m={m} p={p} />}
          </motion.div>
        </AnimatePresence>
        <TabBar m={m} a={a} p={p} />

        {/* A new debit alert, shown the way the phone shows a notification */}
        <AnimatePresence>
          {m.banner && !m.sheet && (
            <motion.button
              key={m.banner.key}
              type="button"
              onClick={() => a.openSheet(m.banner!)}
              initial={reduce ? false : { y: -120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -120, opacity: 0 }}
              transition={spring}
              className={`absolute z-50 flex items-center text-left ${focus}`}
              style={{ left: 9, right: 9, top: 56, padding: '13px 14px', gap: 11, borderRadius: 24, background: p.banner, boxShadow: '0 18px 40px -12px rgba(0,0,0,.5)' }}
              aria-label={`New payment: ${money(m.banner.amount)} at ${m.banner.merchant}. Choose a category`}
            >
              <span className="flex shrink-0 items-center justify-center" style={{ width: 38, height: 38, borderRadius: 9, background: p.action, ...t(17, 800, p.onAction) }} aria-hidden="true">T</span>
              <span className="min-w-0 flex-1">
                <span className="flex justify-between" style={t(15, 600, p.text)}>Trakam<span style={t(13, 500, p.muted)}>now</span></span>
                <span className="block" style={t(15, 400, p.text)}>{money(m.banner.amount)} at {m.banner.merchant} needs a category</span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {m.sheet && (
            <motion.div key="choose" className="absolute inset-0 z-30" initial={reduce ? false : { y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={spring}>
              <Choose m={m} a={a} p={p} />
            </motion.div>
          )}
        </AnimatePresence>
        <HomeIndicator p={p} />
      </div>
    </Scaled>
  );
};

export default CodedApp;
