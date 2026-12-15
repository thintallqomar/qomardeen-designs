import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Welcome screen: "the split".
 * The screen opens as two halves, a design canvas (left) and a code editor (right), with the portrait's round
 * handle in the middle counting to 100. While it counts, the headline in the design frame breaks into letters
 * that fly across the seam and land in the code as the argument of build(); the answer, the second half of the
 * tagline, then types itself out. The halves slide apart, and the handle and seam travel down and settle exactly
 * on the portrait's own handle and divider, so the welcome screen hands straight over to the hero.
 *
 * Shown at most once per browser visit, and only when the visitor's first page is Home. Never shown when the
 * visitor asks for reduced motion, to crawlers or to automated tools (Lighthouse, PageSpeed).
 * The page renders underneath the whole time, so nothing waits for it. A tap, a key or Skip ends it at once.
 */

const SEEN_KEY = 'qt-welcome-seen';
const COUNT_MS = 1300;
const FLY_START = 250;
const FLY_MS = 520;
const FLY_STAGGER = 22;
const TYPE_MS = 18;
const OPEN_MS = 750;
const EASE = 'cubic-bezier(.7,0,.2,1)';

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

type Segmenter = new (l: string, o: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> };

/** Letters for most languages; whole words where letters join up (Arabic), so they keep their shapes in flight. */
function pieces(text: string, lang: string): string[] {
  if (lang.startsWith('ar')) return text.split(/(\s+)/).filter(Boolean);
  const Seg = (Intl as unknown as { Segmenter?: Segmenter }).Segmenter;
  if (Seg) return Array.from(new Seg(lang, { granularity: 'grapheme' }).segment(text), s => s.segment);
  return Array.from(text);
}

/** The portrait's own round handle and its seam on the Home hero, if they are on screen. */
function findPortraitHandle(): { handle: DOMRect; seam: DOMRect } | null {
  const spans = document.querySelectorAll<HTMLElement>('main .w-px > span.rounded-full');
  for (const s of Array.from(spans)) {
    if (s.textContent?.trim() !== '</>' || !s.parentElement) continue;
    const handle = s.getBoundingClientRect();
    const seam = s.parentElement.getBoundingClientRect();
    if (handle.width > 0 && handle.top >= 0 && handle.bottom <= window.innerHeight) return { handle, seam };
  }
  return null;
}

type Phase = 'count' | 'open';
type Landing = { dx: number; dy: number; scale: number; seamTop: number; seamHeight: number } | null;

const WelcomeSplit = () => {
  const { t, i18n } = useTranslation();
  const [show, setShow] = useState(pending);
  const [phase, setPhase] = useState<Phase>('count');
  const [n, setN] = useState(0);
  const [typed, setTyped] = useState(0);
  const [landing, setLanding] = useState<Landing>(null);

  const flyLayer = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const srcRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dstRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const lang = i18n.resolvedLanguage || i18n.language || 'en';
  const line1 = useMemo(() => pieces(t('hero.headline1'), lang), [t, lang]);
  const line2 = useMemo(() => pieces(t('hero.headline2'), lang), [t, lang]);

  useEffect(() => {
    pending = false;
  }, []);

  // Count 0 -> 100. Page scroll is held while it plays. A key press skips to the end.
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / COUNT_MS);
      setN(Math.round(p * p * (3 - 2 * p) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const skip = () => setPhase('open');
    window.addEventListener('keydown', skip);
    // Safety net: never hold the page longer than this, whatever happens.
    const failSafe = window.setTimeout(() => setShow(false), 4000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failSafe);
      window.removeEventListener('keydown', skip);
      root.style.overflow = prevOverflow;
    };
  }, [show]);

  // The headline flies from the design frame into the code, letter by letter, then the answer types itself.
  useEffect(() => {
    if (!show || phase !== 'count') return;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const layer = flyLayer.current;
    let typeTimer = 0;

    const startTyping = () => {
      let i = 0;
      typeTimer = window.setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= line2.length) {
          clearInterval(typeTimer);
          timers.push(window.setTimeout(() => setPhase('open'), 160));
        }
      }, TYPE_MS);
    };

    timers.push(window.setTimeout(() => {
      if (!layer || typeof Element.prototype.animate !== 'function') {
        dstRefs.current.forEach(d => d && (d.style.opacity = '1'));
        startTyping();
        return;
      }
      let last = 0;
      let k = 0;
      line1.forEach((piece, i) => {
        const src = srcRefs.current[i];
        const dst = dstRefs.current[i];
        if (!dst) return;
        if (!src || !piece.trim()) { dst.style.opacity = '1'; return; }
        const a = src.getBoundingClientRect();
        const b = dst.getBoundingClientRect();
        const from = getComputedStyle(src);
        const scale = parseFloat(getComputedStyle(dst).fontSize) / Math.max(1, parseFloat(from.fontSize));
        const fly = document.createElement('span');
        fly.textContent = piece;
        fly.className = 'welcome-split__flyer';
        Object.assign(fly.style, {
          left: `${a.left}px`, top: `${a.top}px`, fontFamily: from.fontFamily, fontSize: from.fontSize,
          fontWeight: from.fontWeight, lineHeight: from.lineHeight, letterSpacing: from.letterSpacing,
        });
        layer.appendChild(fly);
        const dx = b.left - a.left;
        const dy = b.top - a.top;
        const delay = k * FLY_STAGGER;
        k += 1;
        last = Math.max(last, delay + FLY_MS);
        const anim = fly.animate(
          [
            { transform: 'translate(0,0) scale(1)', color: from.color },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(${(1 + scale) / 2}) rotate(-6deg)`, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, color: '#30d5e8' },
          ],
          { duration: FLY_MS, delay, easing: EASE, fill: 'both' },
        );
        anims.push(anim);
        timers.push(window.setTimeout(() => { src.style.opacity = '0'; }, delay));
        anim.onfinish = () => { dst.style.opacity = '1'; fly.remove(); };
      });
      timers.push(window.setTimeout(startTyping, last + 40));
    }, FLY_START));

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(typeTimer);
      anims.forEach(a => a.cancel());
      layer?.replaceChildren();
    };
  }, [show, phase, line1, line2]);

  // Opening: find where the portrait's handle sits, and send the handle and seam there as the halves part.
  useLayoutEffect(() => {
    if (phase !== 'open' || !show) return;
    flyLayer.current?.replaceChildren();
    srcRefs.current.forEach(s => s && (s.style.opacity = '0'));
    dstRefs.current.forEach(d => d && (d.style.opacity = '1'));
    const target = findPortraitHandle();
    const knob = knobRef.current?.getBoundingClientRect();
    if (target && knob) {
      setLanding({
        dx: target.handle.left + target.handle.width / 2 - (knob.left + knob.width / 2),
        dy: target.handle.top + target.handle.height / 2 - (knob.top + knob.height / 2),
        scale: target.handle.width / knob.width,
        seamTop: target.seam.top,
        seamHeight: Math.max(0, Math.min(target.seam.height, window.innerHeight - target.seam.top)),
      });
    }
    const id = window.setTimeout(() => setShow(false), OPEN_MS + 220);
    return () => clearTimeout(id);
  }, [phase, show]);

  if (!show) return null;

  const open = phase === 'open';
  const shownTyped = open ? line2.length : typed;
  const slide = `transform ${OPEN_MS}ms ${EASE}`;
  const knobTransform = open
    ? landing
      ? `translate(calc(-50% + ${landing.dx}px), calc(-50% + ${landing.dy}px)) scale(${landing.scale})`
      : 'translate(-50%, -50%) scale(0.6)'
    : 'translate(-50%, -50%)';
  const settle = `opacity 180ms ease ${OPEN_MS}ms`;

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
            {line1.map((p, i) => (
              <span key={i} ref={el => { srcRefs.current[i] = el; }}>{p}</span>
            ))}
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
          <pre className="welcome-split__lines absolute top-[52%] left-[14%] m-0 font-mono">
            <span className="text-[#7f8ea3]">{'// then'}</span>{'\n'}
            <span className="text-[#c792ea]">const</span>{' me = build(\n  '}
            <span className="text-[#30d5e8]">
              {'"'}<bdi>{line1.map((p, i) => (
                <span key={i} ref={el => { dstRefs.current[i] = el; }} style={{ opacity: 0 }}>{p}</span>
              ))}</bdi>{'"'}
            </span>
            {'\n);\n'}
            <span className="text-[#7f8ea3]">{'→ '}</span>
            {shownTyped > 0 && (
              <span className="text-[#e6edf6]">
                {'"'}<bdi>{line2.slice(0, shownTyped).join('')}</bdi>{shownTyped >= line2.length ? '"' : ''}
              </span>
            )}
            {!open && <span className="welcome-split__caret" />}
          </pre>
        </div>

        {/* Letters in flight sit above both halves */}
        <div ref={flyLayer} className="absolute inset-0 pointer-events-none" />

        {/* Seam: becomes the portrait's divider */}
        <div
          className="welcome-split__seam absolute left-1/2 w-px"
          style={
            open && landing
              ? {
                  top: landing.seamTop, height: landing.seamHeight, opacity: 0,
                  background: 'hsl(var(--primary) / 0.7)',
                  transition: `top ${OPEN_MS}ms ${EASE}, height ${OPEN_MS}ms ${EASE}, background-color ${OPEN_MS}ms ease, ${settle}`,
                }
              : { top: 0, height: '100%', opacity: open ? 0 : 1, transition: `opacity 400ms ease ${OPEN_MS - 300}ms` }
          }
        />
        {/* Handle: counts, then lands on the portrait's own handle */}
        <div
          ref={knobRef}
          className="welcome-split__knob absolute left-1/2 top-1/2 grid place-items-center rounded-full border border-primary/60 bg-background font-mono font-medium text-primary shadow-lg"
          style={{
            transform: knobTransform,
            opacity: open ? 0 : 1,
            transition: landing ? `transform ${OPEN_MS}ms ${EASE}, ${settle}` : 'transform 400ms ease, opacity 300ms ease',
          }}
        >
          {n >= 100 || open ? '</>' : n}
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setPhase('open'); }}
        className="absolute bottom-6 right-6 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm min-h-11 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ opacity: open ? 0 : 1, transition: 'opacity 200ms ease' }}
      >
        {t('welcome.skip')}
      </button>
    </div>
  );
};

export default WelcomeSplit;
