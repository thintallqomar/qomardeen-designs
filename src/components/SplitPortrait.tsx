import { useEffect, useState, type RefObject } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import designerImg from '@/assets/split-designer.webp';
import designer720 from '@/assets/split-designer-720.webp';
import designer480 from '@/assets/split-designer-480.webp';
import builderImg from '@/assets/split-builder.webp';
import builder720 from '@/assets/split-builder-720.webp';
import builder480 from '@/assets/split-builder-480.webp';

// The cut-outs are 960px squares shown at about 280-490px, so phones get a smaller file.
const designerSet = `${designer480} 480w, ${designer720} 720w, ${designerImg} 960w`;
const builderSet = `${builder480} 480w, ${builder720} 720w, ${builderImg} 960w`;
// The square is as tall as the 59:44 frame: about 74% of the screen width on phones, fixed sizes beside text.
const SIZES = '(min-width: 1280px) 488px, (min-width: 1024px) 382px, min(74vw, 488px)';
import HeroPortrait from '@/components/HeroPortrait';
import { useSiteSettingsState } from '@/hooks/useSiteSettings';

/**
 * "Designer | Builder" split position (0-100, % from the left where the code half starts).
 * On mouse devices it follows the pointer across `area`; on touch devices it is set by the Designer/Builder switch.
 */
export function useSplit(area: RefObject<HTMLElement>) {
  const reduce = useReducedMotion();
  const raw = useMotionValue(50);
  const pos = useSpring(raw, { stiffness: 120, damping: 22, mass: 0.6 });
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }, []);

  useEffect(() => {
    const el = area.current;
    if (!el || !fine || reduce) return;
    // Measured when the pointer enters (and on resize), not on every move.
    let r = el.getBoundingClientRect();
    const measure = () => { r = el.getBoundingClientRect(); };
    const move = (e: PointerEvent) => {
      // the whole width of the area maps onto 15%..85% of the portrait, so small movements still feel alive
      const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      raw.set(85 - t * 70);
    };
    const leave = () => raw.set(50);
    el.addEventListener('pointerenter', measure);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    window.addEventListener('resize', measure);
    return () => {
      el.removeEventListener('pointerenter', measure);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', measure);
    };
  }, [area, fine, reduce, raw]);

  return { pos: reduce ? raw : pos, set: (v: number) => raw.set(v), raw, fine };
}

const SplitToggle = ({ raw }: { raw: MotionValue<number> }) => {
  const { t } = useTranslation();
  const [side, setSide] = useState<'designer' | 'both' | 'builder'>('both');
  const pick = (s: 'designer' | 'builder') => {
    const next = side === s ? 'both' : s;
    setSide(next);
    raw.set(next === 'designer' ? 100 : next === 'builder' ? 0 : 50);
  };
  return (
    <div role="group" aria-label={t('hero.splitLabel')} className="mt-4 inline-flex rounded-full border border-border bg-foreground/[0.04] p-1">
      {(['designer', 'builder'] as const).map(s => (
        <button
          key={s}
          type="button"
          aria-pressed={side === s}
          onClick={() => pick(s)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            side === s ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
          } ${s === 'builder' ? 'font-mono' : ''}`}
        >
          {s === 'designer' ? t('hero.designerTitle') : t('hero.builderTitle')}
        </button>
      ))}
    </div>
  );
};

/**
 * Your face split in two: the real photo on the left, a code-editor version on the right.
 * If you uploaded a hero image in Admin > Site, that photo is shown instead (no split).
 */
/* Soft oval fade so the photo melts into the page instead of sitting in a box */
const BLEND = 'radial-gradient(ellipse 50% 58% at 50% 42%, #000 62%, transparent 100%)';

const SplitPortrait = ({
  split, slot = 'home', className = '', tight = false,
}: {
  split?: ReturnType<typeof useSplit>; slot?: 'home' | 'hire'; className?: string;
  /** Beside text on desktop: the column takes only what is visible (see below), so the text gets the rest. */
  tight?: boolean;
}) => {
  const { t } = useTranslation();
  const { settings } = useSiteSettingsState();
  const uploaded = slot === 'hire' ? settings.hireHero ?? settings.homeHero : settings.homeHero;
  const [failed, setFailed] = useState(false);
  // without `split` (Hire page) only the real photo is shown
  const still = useMotionValue(100);
  const pos = split?.pos ?? still;
  const clip = useTransform(pos, v => `inset(0 0 0 ${v}%)`);
  const left = useTransform(pos, v => `${v}%`);

  // Beside text on desktop the column takes the portrait's own width, so give it one (an uploaded photo fills
  // the whole 1180x880 frame, so that frame is what is visible).
  if (uploaded?.url || failed) return <HeroPortrait slot={slot} className={`${tight ? 'lg:w-[32rem] xl:w-[40.875rem]' : ''} ${className}`} />;

  return (
    <div className={`flex w-full flex-col items-center ${className}`}>
      {/* Same frame as every portrait on the site: 59:44 (a 1180×880 photo), up to 654px wide.
          The cut-out is square, so it sits centred in the frame at full height: nothing is cropped or stretched. */}
      {/* `tight` (beside text on desktop): only the visible square (same height, so the portrait keeps its size),
          so the empty sides of the frame do not push the text beside it. Phones and tablets: the frame. */}
      <div className={`relative w-full max-w-[40.875rem] aspect-[59/44] select-none ${tight ? 'lg:w-[23.875rem] xl:w-[30.5rem] lg:aspect-square' : ''}`}>
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 aspect-square h-full"
          style={{ WebkitMaskImage: BLEND, maskImage: BLEND }}
        >
          <img
            src={designerImg}
            srcSet={designerSet}
            sizes={SIZES}
            width={960}
            height={960}
            alt={t('hero.portraitAlt')}
            className="absolute inset-0 w-full h-full object-contain object-bottom"
            loading="eager"
            {...{ fetchpriority: 'high' }}
            decoding="async"
            draggable={false}
            onError={() => setFailed(true)}
          />
          {split && <motion.img
            src={builderImg}
            srcSet={builderSet}
            sizes={SIZES}
            width={960}
            height={960}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain object-bottom"
            style={{ clipPath: clip, WebkitClipPath: clip }}
            decoding="async"
            draggable={false}
            onError={() => setFailed(true)}
          />}
          {/* the seam */}
          {split && <motion.div aria-hidden="true" className="absolute top-[6%] bottom-0 w-px bg-primary/70" style={{ left }}>
            <span className="absolute top-[18%] -translate-x-1/2 grid h-7 w-7 place-items-center rounded-full border border-primary/60 bg-background/80 backdrop-blur text-[10px] font-mono text-primary">
              {'</>'}
            </span>
          </motion.div>}
          {/* soft floor so the shoulders sit on the page instead of ending in a hard line */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-background to-transparent" />
        </div>
      </div>
      {split && !split.fine && <SplitToggle raw={split.raw} />}
    </div>
  );
};

export default SplitPortrait;
