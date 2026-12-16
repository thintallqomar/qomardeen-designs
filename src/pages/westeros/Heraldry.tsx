import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DISPLAY, T, TITLES } from './data';

/*
 * The app's heraldry, redrawn for the web from apps/app/src/components/heraldry.tsx:
 * the shield, the diaper lattice painted over a plain field, and the embattled line where two fields meet.
 */

export const SHIELD = 'M4 4H96V52C96 84 72 104 50 112C28 104 4 84 4 52Z';
export const EASE = [0.16, 1, 0.3, 1] as const;

const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};

/** A diaper lattice as a CSS background, in the field's own ink at low contrast. Decorative. */
export const diaper = (ink: string, opacity = 0.08, cell = 22) => {
  const h = cell / 2;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${cell}' height='${cell}'><path d='M${h} 0L${cell} ${h}L${h} ${cell}L0 ${h}Z' fill='none' stroke='${ink}' stroke-opacity='${opacity}' stroke-width='1'/><circle cx='${h}' cy='${h}' r='1.2' fill='${ink}' fill-opacity='${Math.min(1, opacity * 1.4)}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

/** Embattled line of partition: the field above ends in merlons, like a castle wall, and the next field begins. */
export const Embattled = ({ above, below, height = 14, tooth = 20, edge }: { above: string; below: string; height?: number; tooth?: number; edge?: string }) => {
  const id = `batt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <div aria-hidden style={{ background: below, lineHeight: 0, marginTop: -1 }}>
      <svg width="100%" height={height} style={{ display: 'block' }}>
        <defs>
          <pattern id={id} x={0} y={0} width={tooth * 2} height={height} patternUnits="userSpaceOnUse">
            <rect x={0} y={0} width={tooth} height={height} fill={above} />
            <rect x={tooth} y={0} width={tooth} height={2} fill={above} />
            {edge ? <path d={`M0 0V${height - 1}H${tooth}V1H${tooth * 2}`} stroke={edge} strokeWidth={2} fill="none" /> : null}
          </pattern>
        </defs>
        <rect x={0} y={0} width="100%" height={height} fill={`url(#${id})`} />
      </svg>
    </div>
  );
};

/**
 * Static arms: a house field, a chief of the opposite kind of tincture (rule of tincture), the house initial,
 * and the gilt line just inside the edge.
 */
export const Arms = ({ field, charge, letter, size = 96, earned = 0 }: { field: string; charge: string; letter: string; size?: number; earned?: number }) => {
  const id = `arms${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const metal = isLight(field);
  const chief = metal ? T.sable : T.or;
  const roundel = metal ? T.or : T.sable;
  const slots = TITLES.length - 1;
  const gap = 84 / slots;
  return (
    <svg width={size} height={(size * 116) / 100} viewBox="0 0 100 116" aria-hidden>
      <defs><clipPath id={id}><path d={SHIELD} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={100} height={116} fill={field} />
        <rect width={100} height={26} fill={chief} />
        {Array.from({ length: slots }, (_, i) => (
          <circle key={i} cx={8 + gap / 2 + i * gap} cy={15} r={3.6} fill={i < earned ? roundel : 'none'} stroke={roundel} strokeWidth={1.4} strokeOpacity={i < earned ? 1 : 0.55} />
        ))}
        <text x={50} y={86} textAnchor="middle" fontSize={50} fontWeight={700} fontFamily={DISPLAY} fill={charge}>{letter}</text>
        <path d={SHIELD} fill="none" stroke={T.or} strokeWidth={8} strokeLinejoin="round" />
      </g>
      <path d={SHIELD} fill="none" stroke={T.sable} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

/**
 * The hero's shield, forged in front of you: the outline is drawn, the azure field is poured, the or chief drops in,
 * the letter is struck, and then one roundel fills for each title a player can earn, Squire to Ruler.
 * `step` is how many roundels are filled (0 to 8), driven by the hero.
 */
export const ForgedShield = ({ step, run }: { step: number; run: number }) => {
  const id = `forge${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const reduce = useReducedMotion();
  const slots = TITLES.length - 1;
  const gap = 84 / slots;
  const t = (d: number) => (reduce ? { duration: 0 } : { duration: 0.7, delay: d, ease: EASE });
  return (
    <svg key={run} viewBox="-6 -6 112 128" className="h-full w-full overflow-visible" aria-hidden>
      <defs><clipPath id={id}><path d={SHIELD} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <motion.rect width={100} height={116} fill={T.azure} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.55)} />
        <motion.rect width={100} height={26} fill={T.or} initial={reduce ? false : { y: -28 }} animate={{ y: 0 }} transition={t(0.9)} />
        {Array.from({ length: slots }, (_, i) => (
          <motion.circle
            key={i}
            cx={8 + gap / 2 + i * gap}
            cy={15}
            r={3.6}
            stroke={T.sable}
            strokeWidth={1.4}
            initial={false}
            animate={{ fill: i < step ? T.sable : 'rgba(22,23,27,0)', strokeOpacity: i < step ? 1 : 0.55, scale: i < step ? [1.6, 1] : 1 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          />
        ))}
        <motion.text
          x={50}
          y={86}
          textAnchor="middle"
          fontSize={50}
          fontWeight={700}
          fontFamily={DISPLAY}
          fill={T.argent}
          initial={reduce ? false : { opacity: 0, scale: 1.8 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          transition={reduce ? { duration: 0 } : { delay: 1.25, type: 'spring', stiffness: 420, damping: 18 }}
        >
          W
        </motion.text>
        <motion.path d={SHIELD} fill="none" stroke={T.or} strokeWidth={8} strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={t(0.2)} />
      </g>
      <motion.path d={SHIELD} fill="none" stroke={T.sable} strokeWidth={3} strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }} />
    </svg>
  );
};
