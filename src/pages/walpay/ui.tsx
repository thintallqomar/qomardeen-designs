import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { CURRENCIES, DISPLAY, W, type Code } from './data';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** A phone body in WalPay's plum. `width` is any CSS length; corners scale with it. */
export const Phone = ({ width = '300px', children, className = '', style, tone = 'light', aspect = '393 / 851' }: {
  width?: string; children: ReactNode; className?: string; style?: CSSProperties; tone?: 'light' | 'dark';
  /** Screen width / height. Pass a taller one to show a long Figma screen whole. */
  aspect?: string;
}) => (
  <div className={`relative shrink-0 ${className}`} style={{ width, ['--pw' as string]: width, ...style }}>
    <div
      style={{
        borderRadius: 'calc(var(--pw) * 0.16)',
        padding: 'calc(var(--pw) * 0.03)',
        background: 'linear-gradient(150deg,#6a4a75 0%,#2f1b35 32%,#130b15 70%,#3f2447 100%)',
        boxShadow: tone === 'light'
          ? '0 0 0 1px rgba(255,255,255,.18) inset, 0 60px 90px -50px rgba(47,27,53,.65), 0 24px 40px -24px rgba(47,27,53,.45)'
          : '0 0 0 1px rgba(255,255,255,.14) inset, 0 60px 100px -40px rgba(0,0,0,.8), 0 0 120px -40px rgba(12,202,152,.35)',
      }}
    >
      <div className="relative overflow-hidden" style={{ borderRadius: 'calc(var(--pw) * 0.13)', aspectRatio: aspect, background: '#f5f5f5', isolation: 'isolate' }}>
        {children}
        {/* The Dynamic Island: 125 x 37 pt, 11 pt from the top of a 390 pt wide screen. */}
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-black"
          style={{ top: 'calc(var(--pw) * 0.94 * 11 / 390)', width: 'calc(var(--pw) * 0.94 * 125 / 390)', height: 'calc(var(--pw) * 0.94 * 37 / 390)' }} />
      </div>
    </div>
  </div>
);

/** Phone sizing that never lets the phone outgrow the screen height. */
export const fitPhone = (maxPx: number, vw: number, reserve: number, minPx = 0) => {
  const fit = `min(${maxPx}px, ${vw}vw, calc((100svh - ${reserve}px) / 2.12))`;
  return minPx ? `max(${minPx}px, ${fit})` : fit;
};

/** A round currency mark, coded so it stays sharp at any size. */
export const Coin = ({ code, size = 32, ring = false }: { code: Code; size?: number | string; ring?: boolean }) => {
  const c = CURRENCIES[code];
  const sz = typeof size === 'number' ? `${size}px` : size;
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold"
      style={{
        width: sz, height: sz, background: c.tint, color: c.ink, fontFamily: DISPLAY,
        fontSize: `calc(${sz} * ${c.symbol.length > 1 ? 0.34 : 0.46})`, letterSpacing: '-0.02em', lineHeight: 1,
        boxShadow: ring ? `0 0 0 calc(${sz} * 0.08) #fff` : undefined,
      }}
    >
      {c.symbol}
    </span>
  );
};

export const StatusBar = ({ dark = false }: { dark?: boolean }) => (
  <div className="flex items-center justify-between px-[7%] pt-[4.2%] text-[length:calc(var(--pw)*0.042)] font-semibold" style={{ color: dark ? '#fff' : W.ink }} aria-hidden="true">
    <span>9:41</span>
    <span className="absolute left-1/2 top-[1.8%] h-[3.6%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
    <span className="flex items-center gap-[0.35em]">
      <svg viewBox="0 0 18 12" className="h-[0.75em]" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2.5" width="3" height="9.5" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
      <svg viewBox="0 0 26 12" className="h-[0.75em]" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="0.6" y="0.6" width="22" height="10.8" rx="3" /><rect x="2.4" y="2.4" width="16" height="7.2" rx="1.6" fill="currentColor" stroke="none" /><path d="M24.5 4.2v3.6" strokeLinecap="round" /></svg>
    </span>
  </div>
);

/** Counts up to `to` once it scrolls into view. */
export const CountUp = ({ to, decimals = 0, prefix = '', suffix = '', className = '', style }: {
  to: number; decimals?: number; prefix?: string; suffix?: string; className?: string; style?: CSSProperties;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(to); return; }
    const c = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [inView, to, reduce]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`} style={style}>
      {prefix}{v.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
};

/** Fades and lifts its children in once. */
export const Rise = ({ children, delay = 0, className = '', y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.9, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
};

export const Eyebrow = ({ children, color = W.mintText }: { children: ReactNode; color?: string }) => (
  <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em]" style={{ color }}>
    <span aria-hidden="true" className="h-px w-8" style={{ background: 'currentColor' }} />
    {children}
  </p>
);

export const H2 = ({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) => (
  <h2 className={`mt-5 text-[clamp(2.2rem,4.6vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.04em] [text-wrap:balance] ${className}`} style={{ fontFamily: DISPLAY, ...style }}>
    {children}
  </h2>
);
