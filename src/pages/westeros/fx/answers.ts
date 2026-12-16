/* Ported from the Westeros Trivia app (apps/app/src/fx), so the case study plays the game's own answer moments. */
/**
 * The answer moments, drawn on the effects layer.
 * Right: a gold wax seal is stamped on the answer, a gold edge runs round the card, and the screen kicks toward you.
 *   A streak adds more: embers at 3, dragonfire along the card at 5, a dragon's pass over the screen at 10.
 * Wrong: the card cracks from where it was touched, splinters fall, the screen jolts that way; the right answer then
 *   comes alight like a candle, so the moment teaches as well as stings.
 * Time's up: frost grows in from the card's edges.
 */
import { sound } from './feel';
/* The portfolio has no haptics. */
const haptic = (_: string) => {};
import { alongEdge, clamp, clipVisible, glowSprite, isLow, stamp, easeIn, easeOut, kick, perimeter, play, rnd, roundRect, shake, step, type Particle, type Rect } from './engine';

const HOLD = 1700; // how long a moment stays before it clears, matching the game's reveal
const fadeOut = (t: number, end = HOLD, ms = 260) => clamp((end - t) / ms);

/* ───────── the wax seal ───────── */

/** The crown from the trophy, struck into the seal. Path2D exists in every browser; the guard keeps imports safe elsewhere. */
const CROWN = typeof Path2D !== 'undefined' ? new Path2D('M47 60 L45 44 L52.5 50 L60 39 L67.5 50 L75 44 L73 60 Z M46 61.5 h28 v4 h-28 Z') : null;

function drawSeal(c: CanvasRenderingContext2D, x: number, y: number, R: number, blob: number[], sx: number, sy: number, alpha: number) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  // Its shadow on the card, larger while it is still in the air.
  c.save();
  c.scale(sx, sy * 0.92);
  c.fillStyle = 'rgba(0,0,0,0.45)';
  c.filter = 'blur(4px)';
  c.beginPath();
  c.ellipse(2, R * 0.18, R * 1.02, R * 0.98, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.scale(sx, sy);
  // The wax: an uneven blob, darker at its edge where it was pressed thin.
  c.beginPath();
  blob.forEach((k, i) => {
    const a = (i / blob.length) * Math.PI * 2;
    const px = Math.cos(a) * R * k, py = Math.sin(a) * R * k;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  });
  c.closePath();
  const g = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 1.1);
  g.addColorStop(0, '#FBE4A0');
  g.addColorStop(0.45, '#D9A53F');
  g.addColorStop(0.85, '#9C6A1C');
  g.addColorStop(1, '#6E470F');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(70,40,5,0.55)';
  c.lineWidth = 1.2;
  c.stroke();
  // The die's ring, pressed in: dark below, a catch of light above.
  c.lineWidth = 1.6;
  c.strokeStyle = 'rgba(255,240,200,0.45)';
  c.beginPath(); c.arc(-0.6, -0.6, R * 0.7, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(90,55,10,0.7)';
  c.beginPath(); c.arc(0.6, 0.6, R * 0.7, 0, Math.PI * 2); c.stroke();
  // The crown, struck into the wax.
  if (CROWN) {
    const k = (R * 1.0) / 34;
    c.save();
    c.scale(k, k);
    c.translate(-60, -52);
    c.fillStyle = 'rgba(255,238,190,0.55)';
    c.translate(-0.8, -0.8);
    c.fill(CROWN);
    c.translate(1.6, 1.6);
    c.fillStyle = 'rgba(92,56,10,0.8)';
    c.fill(CROWN);
    c.restore();
  }
  // Gloss.
  const gl = c.createRadialGradient(-R * 0.4, -R * 0.5, 0, -R * 0.4, -R * 0.5, R * 0.6);
  gl.addColorStop(0, 'rgba(255,255,255,0.45)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gl;
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();
  c.restore();
}

/** Embers rising round the card: warmth for a streak of three. */
function embers(card: Rect, n: number): Particle[] {
  return Array.from({ length: n }, () => ({
    x: rnd(card.x, card.x + card.w), y: rnd(card.y + card.h * 0.3, card.y + card.h + 6),
    vx: rnd(-14, 14), vy: rnd(-60, -130), life: rnd(800, 1500), age: -rnd(0, 400), size: rnd(1.2, 2.8), rot: rnd(0, 6), vr: rnd(2, 5),
  }));
}

const EMBER = () => glowSprite('ember', [[0, 'rgba(255,230,160,1)'], [0.35, 'rgba(255,150,40,0.7)'], [1, 'rgba(255,90,0,0)']]);
/** A tongue of flame at a stage of its life, 0 new to 1 spent: white-gold at its root, red at its tip. */
const FLAME = (u: number) => {
  const b = Math.round(clamp(u) * 7) / 7;
  return glowSprite(`flame${b}`, [[0, `rgba(255,${Math.round(245 - b * 90)},${Math.round(190 - b * 170)},1)`], [0.45, `rgba(255,${Math.round(130 - b * 70)},20,0.7)`], [1, 'rgba(170,20,0,0)']], [0, 0.25]);
};
/** A puff of dragon's breath at a stage of its life. */
const PUFF = (q: number) => {
  const b = Math.round(clamp(q) * 7) / 7;
  return glowSprite(`puff${b}`, [[0, `rgba(255,${Math.round(245 - b * 120)},${Math.round(180 - b * 170)},1)`], [0.5, `rgba(255,${Math.round(110 - b * 60)},10,0.63)`], [1, 'rgba(150,20,0,0)']]);
};

function drawEmbers(c: CanvasRenderingContext2D, ps: Particle[], dt: number, fade: number) {
  c.globalCompositeOperation = 'lighter';
  for (const p of ps) {
    step(p, dt);
    if (p.age < 0 || p.age > p.life) continue;
    const u = p.age / p.life;
    const a = Math.sin(u * Math.PI) * fade;
    const x = p.x + Math.sin(p.rot + p.age / 160) * 5;
    stamp(c, EMBER(), x, p.y, p.size * 3.2, a);
  }
  c.globalCompositeOperation = 'source-over';
}

/** Dragonfire licking up the card's edge: a streak of five. */
function drawFlames(c: CanvasRenderingContext2D, card: Rect, ps: Particle[], t: number, dt: number, fade: number) {
  const burning = t > 100 && t < 1150;
  if (burning) {
    const per = perimeter(card);
    for (let k = 0; k < (isLow() ? 6 : 12); k++) {
      const e = alongEdge(card, rnd(0, per));
      ps.push({ x: e.x + e.nx * 2, y: e.y + e.ny * 2, vx: e.nx * rnd(10, 35) + rnd(-10, 10), vy: -rnd(40, 120), life: rnd(380, 760), age: 0, size: rnd(9, 20), rot: rnd(0, 6), vr: 0 });
    }
  }
  // The edge itself glows hot while it burns.
  const heat = clamp(Math.min((t - 100) / 200, (1150 - t) / 400)) * fade;
  if (heat > 0) {
    // A hot edge: wide faint strokes under a narrow bright one, which glows like a blur at a fraction of the cost.
    c.save();
    c.beginPath(); roundRect(c, card);
    c.globalCompositeOperation = 'lighter';
    for (const [w, al] of [[18, 0.08], [10, 0.16], [5, 0.3]] as const) { c.strokeStyle = `rgba(255,90,10,${al * heat})`; c.lineWidth = w; c.stroke(); }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = `rgba(255,150,50,${0.9 * heat})`;
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }
  c.globalCompositeOperation = 'lighter';
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]!;
    step(p, dt, -160, 1.2);
    if (p.age > p.life) { ps.splice(i, 1); continue; }
    const u = p.age / p.life;
    const r = p.size * (1 - u * 0.6);
    const a = (1 - u) * 0.6 * fade;
    const sway = Math.sin(p.rot + p.age / 90) * 3 * u;
    // A tongue of flame: a tall teardrop, white-gold at its root, red at its tip.
    c.globalAlpha = Math.min(1, a);
    c.drawImage(FLAME(u), p.x + sway - r * 0.6, p.y - r * 1.35, r * 1.2, r * 2.7);
    c.globalAlpha = 1;
  }
  c.globalCompositeOperation = 'source-over';
}

const breath: Particle[] = [];
const DRAGON_T = 2300;
// A dragon in side view, facing right, in a 400 by 200 box: back, head, jaw, belly, tail and its spade.
const BODY = 'M10 126 C40 130 80 120 110 110 C130 104 150 98 180 98 C210 100 240 98 262 84 C280 66 298 52 318 48 L326 49 L322 30 L336 44 L344 40 L346 50 L356 54 L392 64 L376 70 L380 74 L372 78 L338 74 C324 72 312 74 302 82 C288 98 266 114 240 122 C210 134 162 132 132 122 C92 140 42 150 6 136 L-14 144 L-4 128 L-12 112 Z';
const LEGS = 'M146 122 L154 148 L170 152 L162 144 L168 126 Z M246 116 L252 136 L266 138 L258 130 L262 116 Z';
const RIDGE = 'M196 99 L204 88 L210 99 Z M222 96 L231 84 L236 94 Z M248 88 L258 74 L262 84 Z M272 72 L282 58 L284 68 Z M120 106 L128 96 L134 104 Z M156 99 L164 88 L170 99 Z';
let paths: { body: Path2D; legs: Path2D; ridge: Path2D } | null = null;

/** One wing. f: 1 raised, 0 level, below 0 beating down. */
function wingPath(f: number, shift = 0) {
  const sh = { x: 228 + shift, y: 96 }, root = { x: 168 + shift, y: 102 };
  const fold = (x: number, y: number) => ({ x: 200 + shift + (x - 200) * (0.72 + 0.28 * Math.abs(f)), y: sh.y + (y - sh.y) * f });
  const elbow = fold(262, 22), wrist = fold(222, -44);
  const tips = [fold(312, -58), fold(176, -96), fold(112, -58), fold(82, 4)];
  const p = new Path2D();
  p.moveTo(sh.x, sh.y);
  p.lineTo(elbow.x, elbow.y);
  p.lineTo(wrist.x, wrist.y);
  p.lineTo(tips[0]!.x, tips[0]!.y);
  // Scalloped membrane between the finger tips, pulled in toward the wrist.
  for (let i = 0; i < tips.length - 1; i++) {
    const a = tips[i]!, b = tips[i + 1]!;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    p.quadraticCurveTo(mx + (wrist.x - mx) * 0.32, my + (wrist.y - my) * 0.32, b.x, b.y);
  }
  const last = tips[tips.length - 1]!;
  p.quadraticCurveTo((last.x + root.x) / 2 + 10, (last.y + root.y) / 2 - 6 * f, root.x, root.y);
  p.closePath();
  // Finger bones, so the wing reads as a wing and not a sail.
  const bones = new Path2D();
  for (const tp of tips) { bones.moveTo(wrist.x, wrist.y); bones.lineTo(tp.x, tp.y); }
  bones.moveTo(sh.x, sh.y); bones.lineTo(elbow.x, elbow.y); bones.lineTo(wrist.x, wrist.y);
  return { p, bones };
}

/** A dragon crossing above the answer, its shadow sweeping the answers, breathing fire onto the card. */
function drawDragon(c: CanvasRenderingContext2D, t: number, dt: number, view: { w: number; h: number }, card: Rect) {
  if (t < 0) return;
  const u = t / DRAGON_T;
  // About 60% of the screen wide on a phone, 78% on wider screens.
  const k = Math.min(1.1, (view.w * (view.w < 600 ? 0.6 : 0.78)) / 400);
  const half = 210 * k;
  const x = -half + u * (view.w + half * 2);
  const base = Math.max(90 * k, card.y - 135 * k);
  const y = base + Math.sin(clamp(u) * Math.PI) * 34 * k;
  const tilt = 0.14 * Math.cos(clamp(u) * Math.PI);
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  const world = (px: number, py: number) => ({ x: x + k * ((px - 200) * cos - (py - 100) * sin), y: y + k * ((px - 200) * sin + (py - 100) * cos) });
  const mouth = world(388, 70);
  const aim = { x: card.x + card.w / 2, y: card.y + card.h / 2 };
  if (u > 0.26 && u < 0.64) {
    const dir = Math.atan2(aim.y - mouth.y, aim.x - mouth.x);
    for (let i = 0; i < (isLow() ? 4 : 7); i++) {
      const sp = rnd(520, 760), spread = rnd(-0.14, 0.14);
      breath.push({ x: mouth.x, y: mouth.y, vx: Math.cos(dir + spread) * sp, vy: Math.sin(dir + spread) * sp, life: rnd(300, 480), age: 0, size: rnd(6, 11), rot: 0, vr: 0 });
    }
  }
  if (u <= 1) {
    // Its shadow passing over the answers below.
    const sx = x + 30 * k, sy = card.y + card.h * 0.5 + 40 * k;
    c.save();
    c.translate(sx, sy); c.scale(1, 0.32);
    const sg = c.createRadialGradient(0, 0, 0, 0, 0, 190 * k);
    sg.addColorStop(0, 'rgba(0,0,0,0.42)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.beginPath(); c.arc(0, 0, 190 * k, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.globalCompositeOperation = 'lighter';
  if (u <= 1) {
    const body = world(240, 90);
    const lg = c.createRadialGradient(body.x, body.y, 0, body.x, body.y, 260 * k);
    lg.addColorStop(0, `rgba(255,110,30,${0.35 * clamp(Math.sin(u * Math.PI) * 2)})`);
    lg.addColorStop(1, 'rgba(120,20,0,0)');
    c.fillStyle = lg;
    // Only the square the light reaches, not the whole screen.
    c.fillRect(body.x - 260 * k, body.y - 260 * k, 520 * k, 520 * k);
  }
  for (let i = breath.length - 1; i >= 0; i--) {
    const p = breath[i]!;
    step(p, dt, -60, 2.4);
    if (p.age > p.life) { breath.splice(i, 1); continue; }
    const q = p.age / p.life;
    const r = p.size * (1 + q * 3.2) * Math.max(0.8, k);
    stamp(c, PUFF(q), p.x, p.y, r, 0.6 * (1 - q));
  }
  c.globalCompositeOperation = 'source-over';
  if (u > 1) return;
  if (!paths) paths = { body: new Path2D(BODY), legs: new Path2D(LEGS), ridge: new Path2D(RIDGE) };
  const f = 0.2 + 0.9 * Math.sin(t / 125);
  c.save();
  c.translate(x, y); c.rotate(tilt); c.scale(k, k); c.translate(-200, -100);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // Lit from below by its own fire: a hot rim round a dark shape.
  c.shadowColor = 'rgba(255,130,40,0.95)';
  c.shadowBlur = 14;
  const far = wingPath(f * 0.8 + 0.12, -20);
  c.fillStyle = '#1b0e09';
  c.fill(far.p);
  c.fillStyle = '#0b0605';
  c.fill(paths.legs);
  c.fill(paths.ridge);
  c.fill(paths.body);
  const near = wingPath(f);
  c.fillStyle = '#120907';
  c.fill(near.p);
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,150,70,0.55)';
  c.lineWidth = 2.2;
  c.stroke(near.bones);
  // A belly glow where the fire is building, and the eye.
  const bg = c.createLinearGradient(0, 100, 0, 136);
  bg.addColorStop(0, 'rgba(255,120,40,0)');
  bg.addColorStop(1, 'rgba(255,120,40,0.35)');
  c.fillStyle = bg;
  c.fill(paths.body);
  c.shadowColor = 'rgba(255,200,80,1)';
  c.shadowBlur = 8;
  c.fillStyle = '#ffd27a';
  c.beginPath(); c.ellipse(346, 56, 3.4, 2, -0.2, 0, Math.PI * 2); c.fill();
  c.restore();
}

/** Right answer. card: the answer's rectangle on screen. */
export function sealAnswer(card: Rect, streak = 1) {
  const R = Math.min(26, card.h * 0.44);
  const sx0 = card.x + card.w - R - 12, sy0 = card.y + card.h / 2;
  const blob = Array.from({ length: 30 }, (_, i) => 1 + 0.05 * Math.sin(i * 1.9) + rnd(-0.035, 0.035));
  const drops: Particle[] = [];
  const sparks: Particle[] = [];
  const glow = embers(card, streak >= 3 ? (streak >= 5 ? 34 : 22) : 0);
  const flames: Particle[] = [];
  let landed = false;
  const LAND = 150;
  setTimeout(() => { sound('seal'); haptic('success'); }, LAND - 15);
  // The dragon comes at 10 in a row, and again at 20 and 30: a pass of its own that a next answer does not cut short.
  if (streak >= 10 && streak % 10 === 0) {
    setTimeout(() => { sound('dragon'); haptic('success'); }, 260);
    play((c, t, dt, view) => { drawDragon(c, t - 220, dt, view, card); return t < DRAGON_T + 900; }, 0, card);
  }
  play((c, t, dt, view) => {
    const fade = fadeOut(t, HOLD);
    if (glow.length) drawEmbers(c, glow, dt, fade);
    if (streak >= 5) drawFlames(c, card, flames, t, dt, fade);
    // The gold edge, run round the card from the seal.
    const p = easeOut((t - LAND) / 520);
    if (t > LAND) {
      const per = perimeter(card);
      c.save();
      c.beginPath(); roundRect(c, card);
      c.setLineDash([per * p, per]);
      c.lineDashOffset = 0;
      c.strokeStyle = `rgba(255,215,120,${0.95 * fade})`;
      c.lineWidth = 2.4;
      c.shadowColor = 'rgba(255,190,70,0.9)';
      c.shadowBlur = 14;
      c.stroke();
      c.restore();
      if (p < 1) {
        const head = alongEdge(card, per * p);
        const hg = c.createRadialGradient(head.x, head.y, 0, head.x, head.y, 16);
        hg.addColorStop(0, 'rgba(255,250,220,0.95)');
        hg.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = hg;
        c.beginPath(); c.arc(head.x, head.y, 16, 0, Math.PI * 2); c.fill();
        for (let k = 0; k < 2; k++) sparks.push({ x: head.x, y: head.y, vx: rnd(-60, 60), vy: rnd(-90, 10), life: rnd(250, 480), age: 0, size: rnd(0.8, 1.8), rot: 0, vr: 0 });
      }
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]!;
      step(s, dt, 260);
      if (s.age > s.life) { sparks.splice(i, 1); continue; }
      c.fillStyle = `rgba(255,225,150,${(1 - s.age / s.life) * fade})`;
      c.beginPath(); c.arc(s.x, s.y, s.size, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    // The seal: dropped from above the card, stamped, squashed, settling.
    if (!landed && t >= LAND) {
      landed = true;
      kick(0.014, 340);
      for (let k = 0; k < 14; k++) {
        const a = rnd(0, Math.PI * 2), v = rnd(110, 360);
        drops.push({ x: sx0 + Math.cos(a) * R * 0.8, y: sy0 + Math.sin(a) * R * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(180, 320), age: 0, size: rnd(1.4, 3.6), rot: 0, vr: 0 });
      }
    }
    let sx = 1, sy = 1, sc = 1, alpha = 1;
    if (t < LAND) {
      const u = t / LAND;
      sc = 2.4 - 1.4 * easeIn(u);
      alpha = clamp(u * 2.2);
    } else {
      const u = t - LAND;
      const w = Math.exp(-u / 110) * Math.cos(u / 38);
      sx = 1 + 0.2 * w;
      sy = 1 - 0.18 * w;
    }
    // Shockwave from the stamp.
    if (t > LAND && t < LAND + 420) {
      const u = (t - LAND) / 420;
      c.strokeStyle = `rgba(255,228,160,${0.7 * (1 - u)})`;
      c.lineWidth = 3 * (1 - u) + 0.5;
      c.beginPath(); c.arc(sx0, sy0, R * (1 + 1.8 * easeOut(u)), 0, Math.PI * 2); c.stroke();
    }
    // Wax flung from under the die: flies, then lies where it lands.
    for (const d of drops) {
      if (d.age < d.life) step(d, dt, 900, 4); else d.age += dt;
      c.fillStyle = `rgba(190,135,45,${fade})`;
      c.beginPath(); c.arc(d.x, d.y, d.size, 0, Math.PI * 2); c.fill();
      c.fillStyle = `rgba(255,230,170,${0.6 * fade})`;
      c.beginPath(); c.arc(d.x - d.size * 0.3, d.y - d.size * 0.3, d.size * 0.4, 0, Math.PI * 2); c.fill();
    }
    drawSeal(c, sx0, sy0, R * sc, blob, sx, sy, alpha * fade);
    return t < HOLD;
  }, 0, card, 'answer');
}

/* ───────── crack, candle, frost ───────── */

interface Seg { x1: number; y1: number; x2: number; y2: number; d: number; w: number }

function cracks(card: Rect, ox: number, oy: number): { segs: Seg[]; rings: [number, number][][] } {
  const segs: Seg[] = [];
  const n = 10;
  const tips: { a: number; pts: [number, number, number][] }[] = [];
  const inside = (x: number, y: number) => x > card.x + 2 && x < card.x + card.w - 2 && y > card.y + 2 && y < card.y + card.h - 2;
  const grow = (x: number, y: number, a: number, len: number, d0: number, w: number, depth: number, rec?: [number, number, number][]) => {
    let d = d0, run = 0;
    while (run < len) {
      const st = rnd(7, 14);
      a += rnd(-0.35, 0.35);
      const nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st;
      if (!inside(nx, ny)) { segs.push({ x1: x, y1: y, x2: Math.max(card.x, Math.min(card.x + card.w, nx)), y2: Math.max(card.y, Math.min(card.y + card.h, ny)), d, w }); break; }
      segs.push({ x1: x, y1: y, x2: nx, y2: ny, d, w });
      rec?.push([nx, ny, d + st]);
      x = nx; y = ny; d += st; run += st; w *= 0.94;
      if (depth < 2 && Math.random() < 0.22) grow(x, y, a + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 0.9), (len - run) * 0.5, d, w * 0.7, depth + 1);
    }
  };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
    const rec: [number, number, number][] = [[ox, oy, 0]];
    grow(ox, oy, a, rnd(50, Math.max(card.w, card.h) * 0.9), 0, 1.6, 0, rec);
    tips.push({ a, pts: rec });
  }
  // The spider-web rings near the hit, joining neighbouring cracks.
  const rings = [12, 26].map((rad) => tips.map((tp) => {
    const p = tp.pts.find((q) => q[2] >= rad) ?? tp.pts[tp.pts.length - 1]!;
    return [p[0], p[1]] as [number, number];
  }));
  return { segs, rings };
}

/** Wrong answer. card: the chosen answer; at: where it was touched (or its middle, from a key). */
export function crackAnswer(card: Rect, at?: { x: number; y: number }) {
  const ox = clamp(at?.x ?? card.x + card.w * 0.3, card.x + 8, card.x + card.w - 8);
  const oy = clamp(at?.y ?? card.y + card.h / 2, card.y + 6, card.y + card.h - 6);
  const { segs, rings } = cracks(card, ox, oy);
  const maxD = Math.max(...segs.map((s) => s.d), 1);
  const shards: Particle[] = Array.from({ length: 7 }, () => {
    const a = rnd(0, Math.PI * 2), v = rnd(60, 220);
    return { x: ox + rnd(-6, 6), y: oy + rnd(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: rnd(500, 800), age: 0, size: rnd(4, 9), rot: rnd(0, 6), vr: rnd(-12, 12), pts: [[rnd(-1, 1), -1], [1, rnd(0, 1)], [-1, rnd(0, 1)]] };
  });
  sound('crack');
  haptic('error');
  const cx = typeof window !== 'undefined' ? window.innerWidth / 2 : ox, cy = typeof window !== 'undefined' ? window.innerHeight / 2 : oy;
  shake(ox - cx || 1, (oy - cy) * 0.4, 9, 440);
  play((c, t, dt, view) => {
    const fade = fadeOut(t);
    // A red pulse at the edges of the screen.
    if (t < 520) {
      const a = 0.32 * (1 - t / 520);
      const g = c.createRadialGradient(view.w / 2, view.h / 2, Math.min(view.w, view.h) * 0.35, view.w / 2, view.h / 2, Math.max(view.w, view.h) * 0.75);
      g.addColorStop(0, 'rgba(220,40,40,0)');
      g.addColorStop(1, `rgba(220,40,40,${a})`);
      c.fillStyle = g;
      c.fillRect(0, 0, view.w, view.h);
    }
    const reach = maxD * easeOut(t / 210);
    c.save();
    clipVisible(c, card);
    c.beginPath(); roundRect(c, card); c.clip();
    // A faint frosting where the glass has shattered around the hit.
    const hz = c.createRadialGradient(ox, oy, 0, ox, oy, 34);
    hz.addColorStop(0, `rgba(255,255,255,${0.22 * fade})`);
    hz.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hz;
    c.beginPath(); c.arc(ox, oy, 34, 0, Math.PI * 2); c.fill();
    for (const pass of [0, 1]) {
      c.beginPath();
      for (const s of segs) {
        if (s.d > reach) continue;
        const u = clamp((reach - s.d) / 14);
        const o = pass === 0 ? 0.8 : 0;
        c.moveTo(s.x1 + o, s.y1 + o);
        c.lineTo(s.x1 + (s.x2 - s.x1) * u + o, s.y1 + (s.y2 - s.y1) * u + o);
      }
      c.lineCap = 'round';
      c.strokeStyle = pass === 0 ? `rgba(255,225,225,${0.5 * fade})` : `rgba(25,4,6,${0.85 * fade})`;
      c.lineWidth = pass === 0 ? 1.3 : 1.9;
      c.stroke();
    }
    if (t > 90) {
      c.strokeStyle = `rgba(25,4,6,${0.7 * fade})`;
      c.lineWidth = 1.1;
      for (const ring of rings) {
        c.beginPath();
        ring.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        c.stroke();
      }
    }
    c.restore();
    // The flash of the hit.
    if (t < 140) {
      const a = 1 - t / 140;
      const g = c.createRadialGradient(ox, oy, 0, ox, oy, 26);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(ox, oy, 26, 0, Math.PI * 2); c.fill();
    }
    // Splinters falling away.
    for (const s of shards) {
      step(s, dt, 1300);
      if (s.age > s.life) continue;
      const a = 1 - s.age / s.life;
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.rot);
      c.beginPath();
      s.pts!.forEach(([px, py], i) => (i ? c.lineTo(px * s.size, py * s.size) : c.moveTo(px * s.size, py * s.size)));
      c.closePath();
      c.fillStyle = `rgba(150,40,45,${0.8 * a})`;
      c.fill();
      c.strokeStyle = `rgba(255,220,220,${0.8 * a})`;
      c.lineWidth = 0.8;
      c.stroke();
      c.restore();
    }
    return t < HOLD;
  }, 0, card, 'answer');
}

/** The right answer, after a miss or time running out: it comes alight like a candle. */
export function candleAnswer(card: Rect, delay = 380) {
  const motes: Particle[] = Array.from({ length: 10 }, () => ({ x: rnd(card.x, card.x + card.w), y: rnd(card.y, card.y + card.h), vx: rnd(-6, 6), vy: rnd(-14, -30), life: rnd(900, 1400), age: -rnd(0, 500), size: rnd(0.8, 1.6), rot: 0, vr: 0 }));
  play((c, t, dt) => {
    const end = HOLD - delay;
    const a = easeOut(t / 380) * fadeOut(t, end);
    const flicker = 0.86 + 0.08 * Math.sin(t / 63) + 0.06 * Math.sin(t / 23 + 1.3);
    c.save();
    c.beginPath(); roundRect(c, card);
    c.strokeStyle = `rgba(255,214,140,${a * flicker})`;
    c.lineWidth = 2;
    c.shadowColor = 'rgba(255,180,80,0.95)';
    c.shadowBlur = 26 * flicker;
    c.stroke();
    c.stroke();
    c.restore();
    c.save();
    c.beginPath(); roundRect(c, card); c.clip();
    const g = c.createRadialGradient(card.x + 28, card.y + card.h / 2, 0, card.x + 28, card.y + card.h / 2, card.w * 0.8);
    g.addColorStop(0, `rgba(255,205,120,${0.2 * a * flicker})`);
    g.addColorStop(1, 'rgba(255,205,120,0)');
    c.fillStyle = g;
    c.fillRect(card.x, card.y, card.w, card.h);
    c.restore();
    c.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      step(m, dt);
      if (m.age < 0 || m.age > m.life) continue;
      c.fillStyle = `rgba(255,220,150,${Math.sin((m.age / m.life) * Math.PI) * 0.8 * a})`;
      c.beginPath(); c.arc(m.x, m.y, m.size, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    return t < end;
  }, delay, card, 'answer');
}

interface Ice { x1: number; y1: number; x2: number; y2: number; start: number; dur: number; w: number }

/** Time's up: frost grows in over the card from every edge. */
export function frostCard(card: Rect) {
  const ice: Ice[] = [];
  const per = perimeter(card);
  const depth = Math.min(card.h * 0.42, 58);
  const branch = (x: number, y: number, a: number, len: number, start: number, w: number, level: number) => {
    const speed = 0.09; // px per ms
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    ice.push({ x1: x, y1: y, x2, y2, start, dur: len / speed, w });
    if (level >= 2) return;
    // Side needles at uneven gaps, alternating sides, so it reads as frost rather than a row of pine trees.
    let f = rnd(0.12, 0.22), dir = Math.random() < 0.5 ? -1 : 1;
    while (f < 0.9) {
      const bx = x + (x2 - x) * f, by = y + (y2 - y) * f;
      const side = len * (1 - f) * rnd(0.22, 0.48);
      if (side >= 3) {
        const st = start + (len * f) / speed;
        branch(bx, by, a + dir * rnd(0.8, 1.25), side, st, w * 0.65, level + 1);
        if (Math.random() < 0.35) branch(bx, by, a - dir * rnd(0.8, 1.25), side * 0.7, st, w * 0.65, level + 1);
      }
      dir = -dir;
      f += rnd(0.1, 0.2);
    }
  };
  for (let s = 0; s < per; s += rnd(16, 26)) {
    const e = alongEdge(card, s);
    const a = Math.atan2(-e.ny, -e.nx) + rnd(-0.45, 0.45);
    branch(e.x, e.y, a, rnd(depth * 0.3, depth), rnd(0, 260), rnd(0.9, 1.3), 0);
  }
  const stars = Array.from({ length: 14 }, () => ({ x: rnd(card.x, card.x + card.w), y: rnd(card.y, card.y + card.h), at: rnd(200, 1100), s: rnd(2, 4) }));
  sound('frost');
  haptic('error');
  play((c, t) => {
    const fade = fadeOut(t);
    const grow = clamp(t / 900);
    c.save();
    clipVisible(c, card);
    c.beginPath(); roundRect(c, card); c.clip();
    // The cold creeping in from the rim.
    const inset = 28 * easeOut(grow);
    const edges: [number, number, number, number, number, number][] = [
      [card.x, card.y, card.x, card.y + inset, card.w, inset],
      [card.x, card.y + card.h, card.x, card.y + card.h - inset, card.w, -inset],
      [card.x, card.y, card.x + inset, card.y, inset, card.h],
      [card.x + card.w, card.y, card.x + card.w - inset, card.y, -inset, card.h],
    ];
    for (const [x1, y1, x2, y2, w, h] of edges) {
      const g = c.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `rgba(215,236,255,${0.34 * fade})`);
      g.addColorStop(1, 'rgba(215,236,255,0)');
      c.fillStyle = g;
      c.fillRect(Math.min(x1, x1 + w), Math.min(y1, y1 + h), Math.abs(w), Math.abs(h));
    }
    c.fillStyle = `rgba(190,225,255,${0.08 * grow * fade})`;
    c.fillRect(card.x, card.y, card.w, card.h);
    c.lineCap = 'round';
    // All the ice in one path, stroked twice: a wide pale glow, then the bright line. Much cheaper than a blur per line.
    const thick = new Path2D(), thin = new Path2D();
    for (const s of ice) {
      const u = clamp((t - s.start) / s.dur);
      if (u <= 0) continue;
      const path = s.w > 1 ? thick : thin;
      path.moveTo(s.x1, s.y1);
      path.lineTo(s.x1 + (s.x2 - s.x1) * u, s.y1 + (s.y2 - s.y1) * u);
    }
    c.strokeStyle = `rgba(170,215,255,${0.28 * fade})`;
    c.lineWidth = 4.5; c.stroke(thick);
    c.lineWidth = 3.2; c.stroke(thin);
    c.strokeStyle = `rgba(232,246,255,${0.85 * fade})`;
    c.lineWidth = 1.3; c.stroke(thick);
    c.lineWidth = 0.85; c.stroke(thin);
    for (const st of stars) {
      const u = (t - st.at) / 500;
      if (u < 0 || u > 1) continue;
      const a = Math.sin(u * Math.PI) * fade;
      c.strokeStyle = `rgba(255,255,255,${a})`;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(st.x - st.s, st.y); c.lineTo(st.x + st.s, st.y);
      c.moveTo(st.x, st.y - st.s); c.lineTo(st.x, st.y + st.s);
      c.stroke();
    }
    c.restore();
    return t < HOLD;
  }, 0, card, 'answer');
}
