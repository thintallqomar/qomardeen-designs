import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import trakamDark from '@/assets/trakam/x/d-home.webp';
import trakamLight from '@/assets/trakam/x/l-home.webp';

/**
 * Welcome screen: "the split".
 * The screen opens as two halves, a design canvas (left) and a code editor (right), with the portrait's round
 * handle in the middle counting to 100. The design side holds a real screen from Trakam under the first half of
 * the tagline. While the handle counts, the screen breaks into tiles that fly across the seam and become the code
 * for its "Left to spend" card, line by line; the second half of the tagline then types itself out. The halves slide apart, and the handle and seam travel down and settle exactly
 * on the portrait's own handle and divider, so the welcome screen hands straight over to the hero.
 *
 * Shown at most once per browser visit, and only when the visitor's first page is Home. Never shown when the
 * visitor asks for reduced motion, to crawlers or to automated tools (Lighthouse, PageSpeed).
 * The page renders underneath the whole time, so nothing waits for it. A tap, a key or Skip ends it at once.
 */

const SEEN_KEY = 'qt-welcome-seen';
const COUNT_MS = 1600;
const FLY_START = 200;
const FLY_MS = 620;
const ROW_GAP = 55;
const COLS = 6;
const ROWS = 13;
const IMG_WAIT = 700;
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

// The Trakam screen for the current theme, fetched as early as possible so it is ready when the tiles fly.
const screenSrc = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('light') ? trakamLight : trakamDark;
let screenReady: Promise<boolean> = Promise.resolve(false);
let preloadedFor = '';
function preloadScreen() {
  const img = new Image();
  img.src = preloadedFor = screenSrc();
  screenReady = (img.decode ? img.decode() : new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = no; }))
    .then(() => true, () => false);
}
if (pending) preloadScreen();

// The code the Trakam screen becomes: its "Left to spend" card, as it reads on screen.
const CODE: { text: string; cls: string }[][] = [
  [{ text: '// trakam / Home.tsx', cls: 'text-[#7f8ea3]' }],
  [{ text: '<', cls: 'text-[#7f8ea3]' }, { text: 'Card', cls: 'text-[#ffcb6b]' }, { text: '>', cls: 'text-[#7f8ea3]' }],
  [{ text: '  <', cls: 'text-[#7f8ea3]' }, { text: 'h3', cls: 'text-[#f07178]' }, { text: '>', cls: 'text-[#7f8ea3]' }, { text: 'Left to spend', cls: '' }, { text: '</', cls: 'text-[#7f8ea3]' }, { text: 'h3', cls: 'text-[#f07178]' }, { text: '>', cls: 'text-[#7f8ea3]' }],
  [{ text: '  <', cls: 'text-[#7f8ea3]' }, { text: 'Amount', cls: 'text-[#ffcb6b]' }, { text: ' ngn', cls: 'text-[#c792ea]' }, { text: '={', cls: 'text-[#7f8ea3]' }, { text: '118260', cls: 'text-[#f78c6c]' }, { text: '} />', cls: 'text-[#7f8ea3]' }],
  [{ text: '  <', cls: 'text-[#7f8ea3]' }, { text: 'Bar', cls: 'text-[#ffcb6b]' }, { text: ' spent', cls: 'text-[#c792ea]' }, { text: '={', cls: 'text-[#7f8ea3]' }, { text: '0.61', cls: 'text-[#f78c6c]' }, { text: '} />', cls: 'text-[#7f8ea3]' }],
  [{ text: '</', cls: 'text-[#7f8ea3]' }, { text: 'Card', cls: 'text-[#ffcb6b]' }, { text: '>', cls: 'text-[#7f8ea3]' }],
];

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

// Faint code that drifts up behind the editor: the kind of thing the site is made of.
const RAIN = [
  "import { motion } from 'framer-motion';",
  "export const tokens = {",
  "  primary: 'hsl(185 84% 55%)',",
  "  radius: '9999px',",
  "  space: [4, 8, 12, 16, 24, 32],",
  "};",
  "",
  "function Hero({ portrait }: Props) {",
  "  const { t } = useTranslation();",
  "  return (",
  "    <section className=\"hero\">",
  "      <Badge>{t('hero.open')}</Badge>",
  "      <h1>{t('hero.name')}</h1>",
  "      <SplitPortrait src={portrait} />",
  "    </section>",
  "  );",
  "}",
  "",
  "const flow = research().then(wireframe)",
  "  .then(prototype).then(test);",
  "",
  "await ship(flow, { a11y: true });",
  "git commit -m \"design → code\"",
  "",
];

function DesignBackdrop() {
  return (
    <div className="welcome-ds" aria-hidden="true">
      <i className="welcome-ds__glow welcome-ds__glow--a" />
      <i className="welcome-ds__glow welcome-ds__glow--b" />
      <i className="welcome-ds__ruler welcome-ds__ruler--x" />
      <i className="welcome-ds__ruler welcome-ds__ruler--y" />

      {/* A status pill, like the hero's */}
      <div className="welcome-ds__ghost welcome-ds__pill" style={{ top: '11%', left: '12%' }}>
        <i className="welcome-ds__dot" /><i className="welcome-ds__bar" style={{ width: '4.5em' }} />
      </div>

      {/* A button being laid out, with its spacing guide */}
      <div className="welcome-ds__ghost welcome-ds__btn welcome-ds--wide" style={{ top: '46%', left: '4%', animationDelay: '-2s' }}>
        <i className="welcome-ds__bar welcome-ds__bar--on" style={{ width: '5.5em' }} />
        <span className="welcome-ds__redline">24</span>
      </div>

      {/* A case-study card wireframe */}
      <div className="welcome-ds__ghost welcome-ds__card welcome-ds--wide" style={{ bottom: '13%', right: '10%', animationDelay: '-4s' }}>
        <div className="welcome-ds__img" />
        <i className="welcome-ds__bar" style={{ width: '70%' }} />
        <i className="welcome-ds__bar" style={{ width: '45%' }} />
      </div>

      {/* A pen-tool curve with its anchors */}
      <svg className="welcome-ds__ghost welcome-ds__pen welcome-ds--wide" viewBox="0 0 160 90" style={{ top: '9%', right: '7%', animationDelay: '-6s' }}>
        <path d="M10 70 C 50 0, 100 100, 150 25" fill="none" />
        <line x1="10" y1="70" x2="50" y2="0" /><line x1="150" y1="25" x2="100" y2="100" />
        <rect x="6" y="66" width="8" height="8" /><rect x="146" y="21" width="8" height="8" />
        <circle cx="50" cy="0" r="3" /><circle cx="100" cy="100" r="3" />
      </svg>

      {/* The palette */}
      <div className="welcome-ds__swatches" style={{ bottom: '7%', left: '9%' }}>
        {['--background', '--foreground', '--primary', '--accent'].map(v => (
          <i key={v} style={{ background: `hsl(var(${v}))` }} />
        ))}
      </div>

      {/* A collaborator's cursor that drags into the frame */}
      <div className="welcome-ds__cursor">
        <svg viewBox="0 0 16 20" width="16" height="20"><path d="M1 1 L1 16 L5 12 L8 19 L11 18 L8 11 L14 11 Z" /></svg>
        <span>Qomardeen</span>
      </div>
    </div>
  );
}

function CodeBackdrop() {
  const rain = RAIN.join('\n');
  return (
    <div className="welcome-cb" aria-hidden="true">
      <i className="welcome-cb__glow" />
      <div className="welcome-cb__tabs">
        <span className="welcome-cb__tab is-on">Home.tsx</span>
        <span className="welcome-cb__tab welcome-ds--wide">tokens.ts</span>
      </div>
      <div className="welcome-cb__rain"><pre>{rain + '\n' + rain}</pre></div>
      <div className="welcome-cb__gutter">
        {Array.from({ length: 70 }, (_, i) => <span key={i}>{i + 1}</span>)}
      </div>
      <div className="welcome-cb__minimap welcome-ds--wide">
        {RAIN.map((l, i) => <i key={i} style={{ width: `${Math.min(100, l.length * 2.2)}%` }} />)}
      </div>
    </div>
  );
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
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const screen = useMemo(() => screenSrc(), []);

  const lang = i18n.resolvedLanguage || i18n.language || 'en';
  const line1 = t('hero.headline1');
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

  // The Trakam screen breaks into tiles that fly into the editor and become its code, then the answer types itself.
  useEffect(() => {
    if (!show || phase !== 'count') return;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const layer = flyLayer.current;
    let typeTimer = 0;
    let cancelled = false;

    const showLine = (i: number) => {
      const el = lineRefs.current[i];
      if (el && el.style.opacity !== '1') { el.style.opacity = '1'; el.classList.add('is-new'); }
    };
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
    // Without the picture (slow network, no animation support) the code still writes itself, line by line.
    const plain = () => {
      CODE.forEach((_, i) => timers.push(window.setTimeout(() => showLine(i), i * 90)));
      timers.push(window.setTimeout(startTyping, CODE.length * 90 + 60));
    };

    const fly = () => {
      if (cancelled) return;
      if (!layer || typeof Element.prototype.animate !== 'function') { plain(); return; }
      const lines = lineRefs.current.map(l => l?.getBoundingClientRect());
      let last = 0;
      tileRefs.current.forEach((tile, idx) => {
        if (!tile) return;
        const r = Math.floor(idx / COLS);
        const c = idx % COLS;
        const lineIdx = Math.min(CODE.length - 1, Math.floor((r / ROWS) * CODE.length));
        const target = lines[lineIdx];
        if (!target) return;
        const a = tile.getBoundingClientRect();
        const clone = tile.cloneNode() as HTMLDivElement;
        clone.className = 'welcome-split__tile-fly';
        Object.assign(clone.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
        layer.appendChild(clone);
        // Land somewhere along the line it becomes.
        const tx = target.left + target.width * ((c + 0.5) / COLS) - (a.left + a.width / 2);
        const ty = target.top + target.height / 2 - (a.top + a.height / 2);
        const delay = r * ROW_GAP + ((c * 37 + r * 13) % 50);
        last = Math.max(last, delay + FLY_MS);
        const anim = clone.animate(
          [
            { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1, filter: 'saturate(1)', borderRadius: '0px' },
            { transform: `translate(${tx * 0.45}px, ${ty * 0.45 - 30 - c * 4}px) scale(0.6) rotate(${(c - 2.5) * 8}deg)`, opacity: 1, offset: 0.45 },
            { transform: `translate(${tx}px, ${ty}px) scale(0.12) rotate(${(c - 2.5) * 14}deg)`, opacity: 0, filter: 'saturate(0) brightness(2)', borderRadius: '50%' },
          ],
          { duration: FLY_MS, delay, easing: EASE, fill: 'both' },
        );
        anims.push(anim);
        timers.push(window.setTimeout(() => { tile.style.opacity = '0'; }, delay));
        timers.push(window.setTimeout(() => showLine(lineIdx), delay + FLY_MS * 0.8));
        anim.onfinish = () => clone.remove();
      });
      timers.push(window.setTimeout(() => { CODE.forEach((_, i) => showLine(i)); startTyping(); }, last + 40));
    };

    if (preloadedFor !== screen) preloadScreen();
    timers.push(window.setTimeout(() => {
      const waited = new Promise<boolean>(ok => timers.push(window.setTimeout(() => ok(false), IMG_WAIT)));
      Promise.race([screenReady, waited]).then(ok => { if (cancelled) return; if (ok) fly(); else plain(); });
    }, FLY_START));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      clearInterval(typeTimer);
      anims.forEach(a => a.cancel());
      layer?.replaceChildren();
    };
  }, [show, phase, line2, screen]);

  // Opening: find where the portrait's handle sits, and send the handle and seam there as the halves part.
  useLayoutEffect(() => {
    if (phase !== 'open' || !show) return;
    flyLayer.current?.replaceChildren();
    tileRefs.current.forEach(s => s && (s.style.opacity = '0'));
    lineRefs.current.forEach(d => d && (d.style.opacity = '1'));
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
          <DesignBackdrop />
          <div className="welcome-split__stage absolute inset-0 flex flex-col items-center justify-center">
            <p className="welcome-split__caption font-display font-semibold text-foreground"><bdi>{line1}</bdi></p>
            <div className="welcome-split__frame">
              <span className="welcome-split__frame-label" dir="ltr">Trakam · Home</span>
              <div className="welcome-split__screen" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
                {Array.from({ length: COLS * ROWS }, (_, i) => (
                  <div
                    key={i}
                    ref={el => { tileRefs.current[i] = el; }}
                    style={{
                      backgroundImage: `url(${screen})`,
                      backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                      backgroundPosition: `${((i % COLS) / (COLS - 1)) * 100}% ${(Math.floor(i / COLS) / (ROWS - 1)) * 100}%`,
                    }}
                  />
                ))}
              </div>
              <i className="welcome-split__handle -left-1 -top-1" />
              <i className="welcome-split__handle -right-1 -top-1" />
              <i className="welcome-split__handle -left-1 -bottom-1" />
              <i className="welcome-split__handle -right-1 -bottom-1" />
            </div>
          </div>
        </div>

        {/* Build side */}
        <div
          className="welcome-split__code absolute inset-y-0 right-0 w-1/2 overflow-hidden"
          style={{ transform: open ? 'translateX(101%)' : 'none', transition: slide }}
          dir="ltr"
        >
          <CodeBackdrop />
          <pre className="welcome-split__lines absolute top-[50%] -translate-y-1/2 m-0 font-mono">
            {CODE.map((line, i) => (
              <span key={i} ref={el => { lineRefs.current[i] = el; }} className="welcome-split__line" style={{ opacity: 0 }}>
                {line.map((tok, j) => <span key={j} className={tok.cls}>{tok.text}</span>)}
              </span>
            ))}
            <span className="welcome-split__line" style={{ opacity: 1 }}>
              <span className="text-[#7f8ea3]">{'→ '}</span>
              {shownTyped > 0 && (
                <span className="text-[#30d5e8]">
                  {'"'}<bdi>{line2.slice(0, shownTyped).join('')}</bdi>{shownTyped >= line2.length ? '"' : ''}
                </span>
              )}
              {!open && <span className="welcome-split__caret" />}
            </span>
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
