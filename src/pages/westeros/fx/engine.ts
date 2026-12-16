/* Ported from the Westeros Trivia app (apps/app/src/fx), so the case study plays the game's own answer moments. */
/**
 * The effects layer: one full-screen canvas over the app, drawn only while an effect is running. Effects are small
 * objects with a draw function called each frame; they end themselves. The same module shakes and kicks the screen.
 * Web only: on other platforms every call here does nothing, and screens keep their simpler motion.
 */
export const FX_ON = typeof window !== 'undefined';

/** The element that shakes and kicks: in the app the whole screen, here the question card. */
let sceneEl: HTMLElement | null = null;
export function setScene(el: HTMLElement | null) { sceneEl = el; }

/** clip: the part of the screen the node is visible in (its scroll area), when that is smaller than the screen. */
export interface Rect { x: number; y: number; w: number; h: number; r: number; clip?: { x: number; y: number; w: number; h: number } }
/** Draws one frame. t: ms since the effect began; dt: ms since the last frame. Return false when finished. */
export type Effect = (ctx: CanvasRenderingContext2D, t: number, dt: number, view: { w: number; h: number }) => boolean;

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
type Anchor = { rect: Rect; x0: number; y0: number; clip0?: Rect['clip'] };
let running: { draw: Effect; start: number; anchor?: Anchor; group?: string }[] = [];
/** Bumped when a group is stopped, so effects still waiting on a delay in that group never start. */
const generation: Record<string, number> = {};
/** The element each measured rect came from, so effects can follow it if the page moves. */
const nodes = new WeakMap<Rect, Element>();
/** How far the scene is shaken right now; effects stay still while it shakes. */
let sceneX = 0, sceneY = 0;
let raf = 0;
let last = 0;
let dpr = 1;

/* ───────── quality ───────── */

/**
 * Low quality for slower phones: the effects draw at the screen's own pixel size rather than twice it, blurred
 * shadows are skipped, and effects with many particles use fewer. It starts on for devices with few cores and
 * switches on for good when frames run slow while an effect plays.
 */
let low = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4;
export const isLow = () => low;
/** Pixel ratio for an effects canvas. */
export const fxDpr = () => (typeof window === 'undefined' ? 1 : low ? 1 : Math.min(2, window.devicePixelRatio || 1));
let slow = 0;
/** Every effects loop reports its frame time here; a run of slow frames turns low quality on. */
export function reportFrame(dt: number) {
  if (low) return;
  slow = dt > 26 ? slow + 1 : Math.max(0, slow - 1);
  if (slow >= 8) { low = true; size(); }
}
/** On a low-quality context, setting a blurred shadow does nothing. */
export function lowShadows(c: CanvasRenderingContext2D) {
  const proto = Object.getPrototypeOf(c) as object;
  const d = Object.getOwnPropertyDescriptor(proto, 'shadowBlur');
  if (!d?.set || !d.get) return;
  Object.defineProperty(c, 'shadowBlur', { configurable: true, get() { return d.get!.call(c); }, set(v: number) { d.set!.call(c, low ? 0 : v); } });
}

/* ───────── sprites ───────── */

const sprites = new Map<string, HTMLCanvasElement>();
/** A soft round glow from colour stops, drawn once and kept: stamping it is far cheaper than a new gradient a frame. */
export function glowSprite(key: string, stops: [number, string][], inner: [number, number] = [0, 0]) {
  let s = sprites.get(key);
  if (s) return s;
  s = document.createElement('canvas');
  s.width = s.height = 64;
  const o = s.getContext('2d')!;
  const g = o.createRadialGradient(32 + inner[0] * 32, 32 + inner[1] * 32, 0, 32, 32, 32);
  for (const [at, col] of stops) g.addColorStop(at, col);
  o.fillStyle = g;
  o.fillRect(0, 0, 64, 64);
  sprites.set(key, s);
  return s;
}
/** Stamps a glow sprite centred at (x, y) with radius r. */
export function stamp(c: CanvasRenderingContext2D, s: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) {
  if (alpha <= 0.003 || r <= 0) return;
  c.globalAlpha = Math.min(1, alpha);
  c.drawImage(s, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
}

function size() {
  if (!canvas) return;
  dpr = fxDpr();
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  // Size the element in pixels too: on iPhone 100vh is taller than the visible page and would stretch every frame.
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

/** Called by FxLayer once its canvas exists. */
export function attach(el: HTMLCanvasElement | null) {
  canvas = el;
  ctx = el ? el.getContext('2d') : null;
  if (ctx) lowShadows(ctx);
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  if (el) { size(); window.addEventListener('resize', size); vv?.addEventListener('resize', size); }
  else { window.removeEventListener('resize', size); vv?.removeEventListener('resize', size); }
}

function frame(now: number) {
  if (!ctx || !canvas) { raf = 0; return; }
  const raw = now - (last || now);
  const dt = Math.min(48, raw);
  if (last) reportFrame(raw);
  last = now;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (canvas.width !== Math.round(window.innerWidth * dpr) || canvas.height !== Math.round(window.innerHeight * dpr)) size();
  const view = { w: window.innerWidth, h: window.innerHeight };
  running = running.filter((r) => {
    ctx!.save();
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = r.anchor;
    const node = a && nodes.get(a.rect);
    if (a && node?.isConnected) {
      // Follow the card if the page scrolled or Safari's toolbar moved it since the tap.
      const b = node.getBoundingClientRect();
      const dx = b.left - sceneX - a.x0, dy = b.top - sceneY - a.y0;
      if (dx || dy) {
        ctx!.translate(dx, dy);
        if (a.clip0) a.rect.clip = { ...a.clip0, x: a.clip0.x - dx, y: a.clip0.y - dy };
      }
    }
    let alive = false;
    try { alive = r.draw(ctx!, now - r.start, dt, view); } catch { alive = false; }
    ctx!.restore();
    return alive;
  });
  raf = running.length ? requestAnimationFrame(frame) : 0;
  if (!raf) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/** Starts an effect on the full-screen layer. */
export function play(draw: Effect, delay = 0, follow?: Rect, group?: string) {
  if (!FX_ON) return;
  const anchor = follow ? { rect: follow, x0: follow.x, y0: follow.y, clip0: follow.clip } : undefined;
  const gen = group ? generation[group] ?? 0 : 0;
  const go = () => {
    if (group && (generation[group] ?? 0) !== gen) return;
    running.push({ draw, start: performance.now(), anchor, group });
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  };
  if (delay) setTimeout(go, delay); else go();
}

/** Ends every effect in a group at once, including any still waiting to start. */
export function stopGroup(group: string) {
  generation[group] = (generation[group] ?? 0) + 1;
  running = running.filter((r) => r.group !== group);
}

/* ───────── screen motion ───────── */

let motions: { start: number; ms: number; fn: (u: number) => { x: number; y: number; s: number } }[] = [];
let motionRaf = 0;
function moveFrame(now: number) {
  const el = sceneEl;
  let x = 0, y = 0, s = 1;
  motions = motions.filter((m) => {
    const u = (now - m.start) / m.ms;
    if (u >= 1) return false;
    const o = m.fn(u);
    x += o.x; y += o.y; s *= o.s;
    return true;
  });
  sceneX = x; sceneY = y;
  if (el) el.style.transform = motions.length ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})` : '';
  motionRaf = motions.length ? requestAnimationFrame(moveFrame) : 0;
}
function move(ms: number, fn: (u: number) => { x: number; y: number; s: number }) {
  if (!FX_ON) return;
  motions.push({ start: performance.now(), ms, fn });
  if (!motionRaf) motionRaf = requestAnimationFrame(moveFrame);
}

/** A jolt along a direction that rings down, like a blow landing. */
export function shake(dirX: number, dirY: number, amp = 8, ms = 420) {
  const len = Math.hypot(dirX, dirY) || 1;
  const nx = dirX / len, ny = dirY / len;
  move(ms, (u) => {
    const k = amp * Math.exp(-u * 5) * Math.cos(u * 34);
    // A little sideways wobble so it never reads as a slide.
    const w = amp * 0.35 * Math.exp(-u * 6) * Math.sin(u * 41);
    return { x: nx * k - ny * w, y: ny * k + nx * w, s: 1 };
  });
}

/** A short push toward the viewer, for a hit that lands well. */
export function kick(amount = 0.012, ms = 320) {
  move(ms, (u) => ({ x: 0, y: 0, s: 1 + amount * Math.exp(-u * 6) * Math.cos(u * 9) }));
}

/* ───────── helpers for effects ───────── */

/** Where a native view sits on screen: on the web its ref is the DOM node. */
export function rectOf(node: unknown, radius = 14): Rect | null {
  const el = node as { getBoundingClientRect?: () => DOMRect } | null;
  if (!el?.getBoundingClientRect) return null;
  const b = el.getBoundingClientRect();
  const rect: Rect = { x: b.left, y: b.top, w: b.width, h: b.height, r: radius };
  // Find the scroll area the node lives in, so effects drawn on it stay out of fixed headers.
  let p = (node as HTMLElement).parentElement;
  while (p && p !== document.body) {
    const st = getComputedStyle(p);
    if (/(auto|scroll)/.test(st.overflowY) && p.scrollHeight > p.clientHeight) {
      const a = p.getBoundingClientRect();
      rect.clip = { x: a.left, y: a.top, w: a.width, h: a.height };
      break;
    }
    p = p.parentElement;
  }
  // Measure as if the scene were still, so a shake in progress does not offset the effect.
  rect.x -= sceneX; rect.y -= sceneY;
  nodes.set(rect, node as Element);
  return rect;
}

/** Clips to the part of the screen the rect's node is visible in. Call inside save/restore. */
export function clipVisible(c: CanvasRenderingContext2D, r: Rect) {
  if (!r.clip) return;
  c.beginPath();
  c.rect(r.clip.x, r.clip.y, r.clip.w, r.clip.h);
  c.clip();
}

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const easeIn = (u: number) => Math.pow(clamp(u), 3);
export const easeInOut = (u: number) => { const x = clamp(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeBack = (u: number) => { const c = 1.9; const x = clamp(u) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };

export function roundRect(c: CanvasRenderingContext2D | Path2D, r: Rect) {
  const k = Math.min(r.r, r.w / 2, r.h / 2);
  c.moveTo(r.x + k, r.y);
  c.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, k);
  c.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, k);
  c.arcTo(r.x, r.y + r.h, r.x, r.y, k);
  c.arcTo(r.x, r.y, r.x + r.w, r.y, k);
  c.closePath();
}

/** A point at distance s along a rounded rectangle's edge, clockwise from the middle of its right side. */
export function alongEdge(r: Rect, s: number): { x: number; y: number; nx: number; ny: number } {
  const per = 2 * (r.w + r.h);
  let d = ((s % per) + per) % per;
  // Start mid-right, go down, along the bottom, up the left, along the top, back to mid-right.
  const seg = [r.h / 2, r.w, r.h, r.w, r.h / 2];
  const pts = [
    (u: number) => ({ x: r.x + r.w, y: r.y + r.h / 2 + u, nx: 1, ny: 0 }),
    (u: number) => ({ x: r.x + r.w - u, y: r.y + r.h, nx: 0, ny: 1 }),
    (u: number) => ({ x: r.x, y: r.y + r.h - u, nx: -1, ny: 0 }),
    (u: number) => ({ x: r.x + u, y: r.y, nx: 0, ny: -1 }),
    (u: number) => ({ x: r.x + r.w, y: r.y + u, nx: 1, ny: 0 }),
  ];
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]!) return pts[i]!(d);
    d -= seg[i]!;
  }
  return pts[0]!(0);
}

export const perimeter = (r: Rect) => 2 * (r.w + r.h);

/** A particle with simple physics; draw decides how it looks. */
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; age: number; size: number; rot: number; vr: number; hue?: number; pts?: [number, number][] }
export function step(p: Particle, dt: number, gravity = 0, drag = 0) {
  const s = dt / 1000;
  p.vy += gravity * s;
  if (drag) { const k = Math.exp(-drag * s); p.vx *= k; p.vy *= k; }
  p.x += p.vx * s;
  p.y += p.vy * s;
  p.rot += p.vr * s;
  p.age += dt;
}
