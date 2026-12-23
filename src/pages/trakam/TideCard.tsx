import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { CARD_HEIGHT, layerPath, naira, pourIn, splash, stepWater, stillWater, surfacePath, tideModel, type TideModel, type Water } from './tide';

/**
 * Trakam's "Whole month" card on Budgets, called Tide: the card is a tank, the money left is the water,
 * spending that ran ahead of the month is a yellow band, and going over turns the tank red.
 * Drawn the way the app's handoff asks: four full-size layers (card, yellow, water, red), each with its own
 * copy of the words, each clipped to its own wave, so a digit changes colour exactly at the waterline.
 */

export const TIDE_WIDTH = 361; // 393 screen minus 16 each side

const tideColors = (dark: boolean) => dark
  ? { card: '#151A33', edge: 'inset 0 0 0 1px #252B4A', text: '#F3F4FA', muted: '#AEB3CE', fastMsg: '#FFC83D', water: '#3D467A', surface: '#F3F4FA', inWaterMuted: '#D9DCEE', red: '#C92A40' }
  : { card: '#FFFFFF', edge: 'none', text: '#111114', muted: '#4E4E58', fastMsg: '#7A5200', water: '#10152E', surface: '', inWaterMuted: '#C3C8E0', red: '#B3142B' };
const YELLOW = '#FFC83D';

type Ink = { bg: string; text: string; muted: string; msg: string };
type LayerKey = 'extra' | 'water' | 'red';

const txt = (size: number, line: number, weight: number, color: string, extra?: CSSProperties): CSSProperties =>
  ({ fontSize: size, lineHeight: `${line}px`, fontWeight: weight, color, ...extra });

const Triangle = ({ color }: { color: string }) => (
  <svg width="18" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
    <path d="M12 3.5 22 20.5H2Z" /><path d="M12 10v4.5M12 17.4v.1" />
  </svg>
);

/** One copy of the card's words, in one layer's colours. */
const Face = ({ m, ink, shown, dotted, dotColor }: { m: TideModel; ink: Ink; shown: string; dotted?: boolean; dotColor?: string }) => (
  <div className="absolute inset-0 tabular-nums" style={{ background: ink.bg }}>
    {dotted && m.markLine && (
      <svg className="absolute inset-0" width={TIDE_WIDTH} height={CARD_HEIGHT} aria-hidden="true">
        <line x1="20" x2={TIDE_WIDTH - 20} y1={m.markY} y2={m.markY} stroke={dotColor} strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      </svg>
    )}
    <span className="absolute whitespace-nowrap" style={{ left: 20, top: 15, ...txt(17, 22, 700, ink.text) }}>{m.title}</span>
    <span className="absolute flex items-center whitespace-nowrap" style={{ right: 20, top: 16, gap: 4, ...txt(14, 20, 600, ink.muted) }}>
      {m.limitText}<ChevronRight size={14} strokeWidth={2.6} aria-hidden="true" />
    </span>
    <div className="absolute whitespace-nowrap" style={{ left: 20, top: 62, lineHeight: 1, color: ink.text }}>
      <span style={{ fontSize: m.amount.symbolSize, fontWeight: 700, marginRight: 1 }}>₦</span>
      <span style={{ fontSize: m.amount.size, fontWeight: 800, letterSpacing: '-0.04em' }}>{shown}</span>
      {m.amount.cents && <span style={{ fontSize: m.amount.centsSize, fontWeight: 700 }}>{m.amount.cents}</span>}
    </div>
    <span className="absolute whitespace-nowrap" style={{ left: 20, top: m.captionY, ...txt(17, 22, 600, ink.muted) }}>{m.caption}</span>
    <span className="absolute flex items-start" style={{ left: 20, right: 20, top: m.verdictY, gap: 7, ...txt(16, 22, 700, ink.msg) }}>
      {m.warning && <Triangle color={ink.msg} />}<span>{m.verdict}</span>
    </span>
    {m.markLabelY !== null && m.markLabelY + 22 < CARD_HEIGHT - m.dailyBottom - 26 && (
      <span className="absolute whitespace-nowrap" style={{ right: 20, top: m.markLabelY, ...txt(13, 18, 600, ink.muted) }}>{m.markLabel}</span>
    )}
    <span className="absolute flex items-baseline whitespace-nowrap" style={{ left: 20, bottom: m.dailyBottom, gap: 5 }}>
      <span style={txt(20, 26, 800, ink.text)}>{m.daily.value}</span>
      <span style={txt(15, 20, 600, ink.muted)}>{m.daily.label}</span>
    </span>
  </div>
);

/**
 * `still` draws the settled picture with no motion, for pictures of the screen.
 * With Reduce Motion on it is always still.
 */
const TideCard = ({ dark, limit, spent, day, days, still }: { dark: boolean; limit: number; spent: number; day: number; days: number; still?: boolean }) => {
  const reduce = useReducedMotion() || still;
  const left = limit - spent;
  const m = tideModel({ limit, left, day, days, period: 'month', width: TIDE_WIDTH, overSince: left < 0 ? 'today' : undefined });
  const c = tideColors(dark);

  const water = useRef<Water | null>(null);
  const aim = useRef(m.aim);
  aim.current = m.aim;
  const target = useRef(left);
  const shownRef = useRef(reduce ? left : 0);
  const [shown, setShown] = useState(shownRef.current);
  const clips = { extra: useRef<HTMLDivElement>(null), water: useRef<HTMLDivElement>(null), red: useRef<HTMLDivElement>(null) };
  const surface = useRef<SVGPathElement>(null);
  const raf = useRef(0);
  const last = useRef(0);

  const paint = () => {
    const w = water.current;
    if (!w) return;
    (Object.keys(clips) as LayerKey[]).forEach(k => {
      const el = clips[k].current;
      if (el) el.style.clipPath = `path('${layerPath(w, k, TIDE_WIDTH)}')`;
    });
    if (surface.current) surface.current.setAttribute('d', surfacePath(w, 'water', TIDE_WIDTH));
  };

  const frame = (now: number) => {
    const dt = (now - last.current) / 1000;
    last.current = now;
    const w = water.current!;
    const rested = stepWater(w, aim.current, dt);
    paint();
    const gap = target.current - shownRef.current;
    shownRef.current = Math.abs(gap) < 0.5 ? target.current : shownRef.current + gap * Math.min(1, 7 * Math.min(0.05, dt));
    setShown(shownRef.current);
    raf.current = rested && shownRef.current === target.current ? 0 : requestAnimationFrame(frame);
  };
  const run = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(frame);
  };

  // First time on screen: the water pours in. Reduce Motion: the finished picture.
  useEffect(() => {
    if (reduce) {
      water.current = stillWater(aim.current);
      shownRef.current = target.current;
      setShown(target.current);
      paint();
    } else {
      water.current = pourIn();
      paint();
      run();
    }
    const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0; };
    const onHide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHide);
    return () => { stop(); document.removeEventListener('visibilitychange', onHide); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // The amount or the date changed: the water moves to the new level, with a splash when money changed.
  useEffect(() => {
    const drop = target.current - left;
    target.current = left;
    const w = water.current;
    if (!w) return;
    if (reduce) {
      water.current = stillWater(aim.current);
      shownRef.current = left;
      setShown(left);
      paint();
      return;
    }
    if (drop !== 0) splash(w, drop);
    else { w.since = Math.min(w.since, 3.5); }
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, day, limit]);

  const amountText = naira(shown).slice(1);
  const msgOnCard = m.state === 'fast' || m.state === 'heading' ? c.fastMsg : c.text;
  const inks: Record<'card' | LayerKey, Ink> = {
    card: { bg: c.card, text: c.text, muted: c.muted, msg: msgOnCard },
    extra: { bg: YELLOW, text: '#111114', muted: '#111114', msg: '#111114' },
    water: { bg: c.water, text: '#FFFFFF', muted: c.inWaterMuted, msg: m.warning ? YELLOW : '#FFFFFF' },
    red: { bg: c.red, text: '#FFFFFF', muted: 'rgba(255,255,255,.86)', msg: '#FFFFFF' },
  };

  return (
    <div
      role="img"
      aria-label={m.accessibilityLabel}
      className="relative overflow-hidden"
      style={{ width: TIDE_WIDTH, height: CARD_HEIGHT, borderRadius: 24, boxShadow: c.edge, transition: 'box-shadow .4s ease' }}
    >
      <div aria-hidden="true">
        <Face m={m} ink={inks.card} shown={amountText} />
        {(['extra', 'water', 'red'] as LayerKey[]).map(k => (
          <div key={k} ref={clips[k]} className="absolute inset-0" style={{ clipPath: `path('M0 ${CARD_HEIGHT + 40}Z')` }}>
            <Face m={m} ink={inks[k]} shown={amountText} dotted={k === 'water'} dotColor={c.inWaterMuted} />
          </div>
        ))}
        {c.surface && !m.over && (
          <svg className="pointer-events-none absolute inset-0" width={TIDE_WIDTH} height={CARD_HEIGHT}>
            <path ref={surface} fill="none" stroke={c.surface} strokeWidth="2.5" />
          </svg>
        )}
      </div>
    </div>
  );
};

export default TideCard;
