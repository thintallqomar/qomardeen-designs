import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import type { Screen } from './data';

/**
 * A phone width that never lets the phone grow taller than the screen.
 * The whole phone is about 2.1 times as tall as it is wide; `reserve` is the room kept for the nav and margins.
 */
export const fitPhone = (maxPx: number, vw: number, reserve: number, minPx = 0, ratio = 2.1) => {
  const fit = `min(${maxPx}px, ${vw}vw, calc((100svh - ${reserve}px) / ${ratio}))`;
  return minPx ? `max(${minPx}px, ${fit})` : fit;
};

/** A phone body. `width` is any CSS length; corners scale with it. */
export const PhoneShell = ({ width = '300px', children, className = '', style, glow = true }: {
  width?: string; children: ReactNode; className?: string; style?: CSSProperties; glow?: boolean;
}) => (
  <div className={`relative shrink-0 ${className}`} style={{ width, ['--pw' as string]: width, ...style }}>
    <div
      style={{
        borderRadius: 'calc(var(--pw) * 0.16)',
        padding: 'calc(var(--pw) * 0.028)',
        background: 'linear-gradient(160deg,#2a2d44,#0a0b14 40%,#14162a)',
        boxShadow: glow
          ? '0 0 0 1px rgba(255,255,255,.06) inset, 0 50px 90px -40px rgba(0,0,0,.85), 0 0 140px -30px rgba(142,151,255,.35)'
          : '0 0 0 1px rgba(255,255,255,.06) inset, 0 30px 60px -30px rgba(0,0,0,.7)',
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{ borderRadius: 'calc(var(--pw) * 0.135)', aspectRatio: '393 / 852', background: '#0c1022', isolation: 'isolate' }}
      >
        {children}
      </div>
    </div>
  </div>
);

const ScrollLayer = ({ s, progress }: { s: NonNullable<Screen['scroll']>; progress: MotionValue<number> | number }) => {
  const travel = ((s.contentH - s.height) / s.contentH) * 100 * (s.stop ?? 1);
  const own = useMotionValue(typeof progress === 'number' ? progress : 0);
  useEffect(() => { if (typeof progress === 'number') own.set(progress); }, [progress, own]);
  const y = useTransform(typeof progress === 'number' ? own : progress, v => `${-Math.min(1, Math.max(0, v)) * travel}%`);
  return (
    <div className="absolute inset-x-0 overflow-hidden" style={{ top: `${(s.top / 852) * 100}%`, height: `${(s.height / 852) * 100}%` }}>
      <motion.img
        src={s.content}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="lazy"
        width={600}
        height={Math.round((s.contentH / 393) * 600)}
        decoding="async"
        className="block w-full h-auto select-none"
        style={{ y }}
      />
    </div>
  );
};

/** One Figma screen. When it has a scrolling area and `progress` is given (0 to 1), the content scrolls inside it. */
export const ScreenView = ({ screen, progress, eager = false }: { screen: Screen; progress?: MotionValue<number> | number; eager?: boolean }) => (
  <div className="absolute inset-0">
    <img src={screen.src} alt={screen.alt} width={600} height={1301} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover select-none" />
    {screen.scroll && progress !== undefined && <ScrollLayer s={screen.scroll} progress={progress} />}
  </div>
);
