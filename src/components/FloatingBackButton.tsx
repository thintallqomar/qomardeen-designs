import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocalizedNavigate } from '@/hooks/useLocalizedNavigate';

/**
 * "Back to Projects" pinned to the top-left of the screen (bottom-left on phones, where the top-left would cover the story text). It is rendered straight into
 * <body>, so it stays visible however far down the page you are.
 * While you scroll down to read it slides out of the way (down on phones, left on wider screens, where it
 * would otherwise sit over the text column on tablets), and comes back as soon as you scroll up or reach the top.
 */
const FloatingBackButton = ({ to = '/projects' }: { to?: string }) => {
  const { t } = useTranslation();
  const navigate = useLocalizedNavigate();
  const label = t('caseStudy.back', { defaultValue: 'Back to Projects' });
  const [tucked, setTucked] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      if (y < 80) setTucked(false);
      else if (delta > 8) setTucked(true);
      else if (delta < -8) setTucked(false);
      if (Math.abs(delta) > 8) lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // A keyboard user tabbing to it always gets it back in view (focus-visible resets the slide).
  return createPortal(
    <button
      type="button"
      onClick={() => navigate(to)}
      aria-label={label}
      className={`fixed bottom-5 left-4 sm:bottom-auto sm:top-20 z-[60] inline-flex items-center justify-center gap-2 h-11 w-11 sm:h-9 sm:w-auto sm:px-3 rounded-full border border-border bg-background/85 backdrop-blur-md shadow-md text-sm font-medium text-foreground hover:bg-background transition-[color,background-color,transform] duration-300 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${tucked ? 'max-sm:translate-y-[calc(100%+2rem)] max-sm:focus-visible:translate-y-0 sm:-translate-x-[calc(100%+2rem)] sm:focus-visible:translate-x-0' : ''}`}
    >
      <ArrowLeft className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>,
    document.body,
  );
};

export default FloatingBackButton;
