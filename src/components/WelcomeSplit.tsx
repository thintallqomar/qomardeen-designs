import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Welcome screen: "the split".
 * The screen opens as two halves, a design canvas (left) and a code editor (right), with the portrait's round
 * handle in the middle counting to 100. The halves then slide apart and the seam ends where the Home portrait
 * is split, so the welcome screen hands straight over to the hero.
 *
 * Shown at most once per browser visit, and only when the visitor's first page is Home. Never shown when the
 * visitor asks for reduced motion, to crawlers or to automated tools (Lighthouse, PageSpeed).
 * The page renders underneath the whole time, so nothing waits for it. A tap, a key or Skip ends it at once.
 */

const SEEN_KEY = 'qt-welcome-seen';
const COUNT_MS = 1400;
const OPEN_MS = 700;

function decideOnce(): boolean {
  if (typeof window === 'undefined') return false;
  let firstOfVisit = false;
  try {
    firstOfVisit = !window.sessionStorage.getItem(SEEN_KEY);
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    return false;
  }
  if (!firstOfVisit) return false;
  // Home is "/", "/en", "/fr/" and so on.
  if (!/^\/(?:[a-z]{2,3}\/?)?$/.test(window.location.pathname)) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)) return false;
  return true;
}

// Decided when the app starts, so moving to Home later in the visit never shows it.
let pending = decideOnce();

type Phase = 'count' | 'open';

const WelcomeSplit = () => {
  const { t } = useTranslation();
  const [show, setShow] = useState(pending);
  const [phase, setPhase] = useState<Phase>('count');
  const [n, setN] = useState(0);

  useEffect(() => {
    pending = false;
  }, []);

  // Count 0 -> 100, then open. Page scroll is held while it plays.
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    let raf = 0;
    let openTimer = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / COUNT_MS);
      setN(Math.round(p * p * (3 - 2 * p) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else openTimer = window.setTimeout(() => setPhase('open'), 180);
    };
    raf = requestAnimationFrame(tick);

    const skip = () => setPhase('open');
    window.addEventListener('keydown', skip);
    // Safety net: never hold the page longer than this, whatever happens.
    const failSafe = window.setTimeout(() => setShow(false), COUNT_MS + OPEN_MS + 1500);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(openTimer);
      clearTimeout(failSafe);
      window.removeEventListener('keydown', skip);
      root.style.overflow = prevOverflow;
    };
  }, [show]);

  useEffect(() => {
    if (phase !== 'open') return;
    const id = window.setTimeout(() => setShow(false), OPEN_MS + 80);
    return () => clearTimeout(id);
  }, [phase]);

  if (!show) return null;

  const open = phase === 'open';
  const slide = `transform ${OPEN_MS}ms cubic-bezier(.7,0,.2,1)`;

  return (
    <div className="welcome-split fixed inset-0 z-[200] overflow-hidden" onClick={() => setPhase('open')}>
      <div aria-hidden="true">
        {/* Design side */}
        <div
          className="welcome-split__canvas absolute inset-y-0 left-0 w-1/2 overflow-hidden bg-background"
          style={{ transform: open ? 'translateX(-101%)' : 'none', transition: slide }}
        >
          <div className="welcome-split__frame absolute top-[30%] right-[18%] font-display font-semibold text-foreground">
            <span className="welcome-split__frame-label">Frame 1</span>
            {t('hero.headline1')}
            <i className="welcome-split__handle -left-1 -top-1" />
            <i className="welcome-split__handle -right-1 -top-1" />
            <i className="welcome-split__handle -left-1 -bottom-1" />
            <i className="welcome-split__handle -right-1 -bottom-1" />
          </div>
        </div>

        {/* Build side */}
        <div
          className="welcome-split__code absolute inset-y-0 right-0 w-1/2 overflow-hidden"
          style={{ transform: open ? 'translateX(101%)' : 'none', transition: slide }}
          dir="ltr"
        >
          <pre className="welcome-split__lines absolute top-[56%] left-[14%] m-0 font-mono">
            <span className="text-[#7f8ea3]">{'// then'}</span>{'\n'}
            <span className="text-[#c792ea]">const</span>{' me =\n  build(design);\n'}
            <span className="text-[#30d5e8]">{`"${t('hero.headline2')}"`}</span>
          </pre>
        </div>

        {/* Seam and handle */}
        <div
          className="absolute inset-y-0 left-1/2 w-px bg-foreground/50"
          style={{ opacity: open ? 0 : 1, transition: `opacity 400ms ease ${OPEN_MS - 300}ms` }}
        />
        <div
          className="welcome-split__knob absolute left-1/2 top-1/2 grid place-items-center rounded-full border border-primary/60 bg-background font-mono font-medium text-primary shadow-lg"
          style={{
            transform: `translate(-50%, -50%) scale(${open ? 0.6 : 1})`,
            opacity: open ? 0 : 1,
            transition: 'transform 400ms ease, opacity 300ms ease',
          }}
        >
          {n >= 100 ? '</>' : n}
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setPhase('open'); }}
        className="absolute bottom-6 right-6 rounded-full border border-border bg-background/80 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur min-h-11 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ opacity: open ? 0 : 1, transition: 'opacity 200ms ease' }}
      >
        {t('welcome.skip')}
      </button>
    </div>
  );
};

export default WelcomeSplit;
