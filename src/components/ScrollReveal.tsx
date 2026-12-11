import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef, ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  once?: boolean;
  /** false: slide in only, starting fully visible. For text at the top of a page, so it shows at the first paint. */
  fade?: boolean;
}

const directionMap = {
  up: { y: 1, x: 0 },
  down: { y: -1, x: 0 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  none: { x: 0, y: 0 },
};

const ScrollReveal = ({
  children,
  className = '',
  delay = 0,
  duration = 0.6,
  direction = 'up',
  distance = 30,
  once = true,
  fade = true,
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  // Start the reveal just before the block scrolls into view, so a fast scroll never shows an empty gap.
  const isInView = useInView(ref, { once, margin: '0px 0px 80px 0px' });
  const reduce = useReducedMotion();

  const { x, y } = directionMap[direction];

  // Visitors who ask for less motion get the content straight away, with no slide-in.
  if (reduce) return <div ref={ref} className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{
        opacity: fade ? 0 : 1,
        x: x * distance,
        y: y * distance,
      }}
      animate={isInView ? {
        opacity: 1,
        x: 0,
        y: 0,
      } : {
        opacity: fade ? 0 : 1,
        x: x * distance,
        y: y * distance,
      }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1], // cubic-bezier ease-in-out
      }}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
