/*
 * Ported from the Westeros Trivia app (apps/app/src/fx/ForgedTrophy.tsx): the trophy forged in front of you. A stone
 * mould appears, molten metal fills it, it cools, the mould cracks away and a hammer strikes with sparks.
 * With reduced motion the finished cup is drawn once, still.
 */
import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { sound } from './feel';
import { clamp, easeBack, easeInOut, easeOut, fxDpr, kick, lowShadows, reportFrame, rnd, shake, step, type Particle } from './engine';

export type TrophyTier = 'gold' | 'silver' | 'bronze';
export const METAL: Record<TrophyTier, { hi: string; mid: string; lo: string; ink: string; name: string }> = {
  gold: { hi: '#FFF3C9', mid: '#E8C677', lo: '#9C7020', ink: '#4A3208', name: 'Gold' },
  silver: { hi: '#FFFFFF', mid: '#CDD2DA', lo: '#767C86', ink: '#3A3F47', name: 'Silver' },
  bronze: { hi: '#F8D2AE', mid: '#C98A5A', lo: '#71401E', ink: '#3E220E', name: 'Bronze' },
};
/** Which trophy a share of right answers earns, as in the app. Under three in ten earns none. */
export const tierFor = (ratio: number): TrophyTier | null => (ratio >= 0.8 ? 'gold' : ratio >= 0.5 ? 'silver' : ratio >= 0.3 ? 'bronze' : null);

// The cup's parts, in the trophy's own 120 × 140 drawing.
const P = typeof Path2D !== 'undefined' ? {
  bowl: new Path2D('M28 18 H92 V42 C92 68 78 84 60 87 C42 84 28 68 28 42 Z'),
  rim: new Path2D('M28 11 H92 A5 5 0 0 1 97 16 A5 5 0 0 1 92 21 H28 A5 5 0 0 1 23 16 A5 5 0 0 1 28 11 Z'),
  stem: new Path2D('M54 86 H66 L64 101 H56 Z'),
  knot: new Path2D('M47 102 A13 4.5 0 1 0 73 102 A13 4.5 0 1 0 47 102 Z'),
  foot: new Path2D('M41 106 H79 L84 121 H36 Z'),
  plinth: new Path2D('M32 121 H88 A3 3 0 0 1 91 124 V132 A3 3 0 0 1 88 135 H32 A3 3 0 0 1 29 132 V124 A3 3 0 0 1 32 121 Z'),
  handles: new Path2D('M30 26 C10 24 8 54 32 62 M90 26 C110 24 112 54 88 62'),
  crown: new Path2D('M47 60 L45 44 L52.5 50 L60 39 L67.5 50 L75 44 L73 60 Z M46 61.5 h28 v4 h-28 Z'),
  gleam: new Path2D('M37 25 C35 45 39 63 49 75'),
} : null;
const SOLIDS = ['bowl', 'rim', 'stem', 'knot', 'foot', 'plinth'] as const;
const clipPath = () => { const p = new Path2D(); for (const k of SOLIDS) p.addPath(P![k]); return p; };

// The story, in milliseconds.
const POUR = 280, FULL = 1450, COOLED = 2000, CRACK = 1880, STRIKE = 2060, SWORDS = 2140;

/** Points round the mould where it breaks into pieces. */
const SHELL: [number, number][] = [[24, 14], [40, 9], [60, 9], [80, 9], [97, 15], [93, 32], [91, 52], [84, 70], [70, 84], [50, 84], [36, 70], [29, 52], [27, 32], [8, 42], [112, 42], [36, 108], [84, 108], [28, 128], [92, 128], [60, 137]];
const FISSURES: [number, number][][] = [[[28, 30], [24, 34], [27, 39]], [[92, 50], [96, 55], [93, 60]], [[60, 87], [57, 92], [61, 96]], [[36, 121], [31, 125], [34, 130]], [[84, 121], [89, 126], [86, 131]], [[44, 18], [41, 11]]];

function forge(c: CanvasRenderingContext2D, tier: TrophyTier, W: number, H: number, size: number, dpr: number) {
  const m = METAL[tier];
  const s = size / 120;
  const ox = (W - size) / 2, oy = (H - size * (140 / 120)) / 2;
  const top = -oy / s; // the canvas's top edge, in cup units
  const clip = clipPath();
  const bubbles: Particle[] = [];
  const steam: Particle[] = [];
  const chunks: Particle[] = [];
  const sparks: Particle[] = [];
  let struck = false, broke = false;
  const sparkCount = tier === 'gold' ? 80 : tier === 'silver' ? 55 : 36;

  const metalBody = (hiAt: number) => {
    const g = c.createLinearGradient(28, 0, 92, 0);
    g.addColorStop(0, m.lo);
    g.addColorStop(clamp(hiAt, 0.05, 0.9), m.hi);
    g.addColorStop(clamp(hiAt + 0.27, 0.1, 0.95), m.mid);
    g.addColorStop(1, m.lo);
    return g;
  };
  const metalRim = () => { const g = c.createLinearGradient(0, 11, 0, 21); g.addColorStop(0, m.hi); g.addColorStop(1, m.lo); return g; };
  const drawMetal = (hiAt: number) => {
    const body = metalBody(hiAt);
    c.lineCap = 'round';
    c.lineWidth = 7;
    c.strokeStyle = metalRim();
    c.stroke(P!.handles);
    c.fillStyle = body;
    for (const k of ['bowl', 'stem', 'foot'] as const) c.fill(P![k]);
    c.fillStyle = metalRim();
    c.fill(P!.rim); c.fill(P!.knot);
    const base = c.createLinearGradient(29, 0, 91, 0);
    base.addColorStop(0, '#1C1408'); base.addColorStop(0.5, '#3A2C16'); base.addColorStop(1, '#1C1408');
    c.fillStyle = base;
    c.fill(P!.plinth);
    c.fillStyle = m.mid; c.globalAlpha *= 0.85; c.fillRect(35, 126.5, 50, 2); c.globalAlpha /= 0.85;
    c.fillStyle = m.ink; c.globalAlpha *= 0.55; c.fill(P!.crown); c.globalAlpha /= 0.55;
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.stroke(P!.gleam);
  };
  const molten = (level: number) => {
    const g = c.createLinearGradient(0, level, 0, 140);
    g.addColorStop(0, '#FFF7CF');
    g.addColorStop(0.05, '#FFC94F');
    g.addColorStop(0.3, '#FF8C1F');
    g.addColorStop(1, '#B5400C');
    return g;
  };
  const swords = (t: number) => {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const u = easeBack((t - SWORDS - Math.abs(i - (n - 1) / 2) * 34) / 460);
      if (u <= 0) continue;
      const target = (-78 + (156 * i) / (n - 1)) * (Math.PI / 180);
      c.save();
      c.translate(60, 74);
      c.rotate(target * u);
      c.globalAlpha = clamp(u * 1.5);
      const bl = c.createLinearGradient(-3, 0, 3, 0);
      bl.addColorStop(0, '#6E7886'); bl.addColorStop(0.5, '#F3F6FA'); bl.addColorStop(1, '#8C96A4');
      c.fillStyle = bl;
      c.beginPath(); c.moveTo(-3.8, -30); c.lineTo(3.8, -30); c.lineTo(0.9, -95); c.lineTo(0, -101); c.lineTo(-0.9, -95); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(60,66,76,0.6)'; c.lineWidth = 0.6;
      c.beginPath(); c.moveTo(0, -32); c.lineTo(0, -88); c.stroke();
      // A glint running out along the blades once they are set.
      const gl = (t - SWORDS - 700 - i * 40) / 420;
      if (gl > 0 && gl < 1) {
        const y = -30 - 68 * gl;
        const gg = c.createRadialGradient(0, y, 0, 0, y, 7);
        gg.addColorStop(0, 'rgba(255,255,255,0.95)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gg; c.beginPath(); c.arc(0, y, 7, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#8A6420'; c.fillRect(-10, -32, 20, 3.6);
      c.fillStyle = '#2A1E0E'; c.fillRect(-1.6, -28.5, 3.2, 9);
      c.restore();
    }
  };

  return (t: number, dt: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W * dpr, H * dpr);
    c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    const level = 135 - 124 * easeInOut((t - POUR - 60) / (FULL - POUR - 60));
    const fill = clamp((t - POUR) / (FULL - POUR));
    const cool = easeInOut((t - FULL) / (COOLED - FULL));
    const done = t > STRIKE;

    // The glow behind: the furnace heat while it pours, the metal's own light once struck.
    const heat = fill * (1 - cool) * 0.55;
    const after = done ? 0.32 + 0.06 * Math.sin(t / 520) : 0;
    const glowA = Math.max(heat, after);
    if (glowA > 0) {
      const g = c.createRadialGradient(60, 66, 4, 60, 66, 96);
      const col = done ? m.hi : '#FF8A2A';
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = glowA;
      c.fillStyle = g;
      c.fillRect(-60, -40, 240, 220);
      c.globalAlpha = 1;
    }
    if (tier === 'gold') swords(t);

    // The mould, until it breaks.
    if (!broke) {
      const a = easeOut(t / 320);
      c.globalAlpha = a;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.strokeStyle = '#4A433B'; c.lineWidth = 13; c.stroke(P!.handles);
      c.strokeStyle = '#4A433B'; c.lineWidth = 6;
      for (const k of SOLIDS) c.stroke(P![k]);
      c.fillStyle = '#100E0C';
      for (const k of SOLIDS) c.fill(P![k]);
      c.strokeStyle = '#100E0C'; c.lineWidth = 7; c.stroke(P!.handles);
      c.globalAlpha = 1;
    }
    // The metal: molten below its level, cooling into polish.
    if (t > POUR) {
      if (cool < 1) {
        c.save();
        c.beginPath(); c.rect(-20, level, 160, 160); c.clip();
        c.globalAlpha = 1 - cool;
        c.fillStyle = molten(level);
        for (const k of SOLIDS) c.fill(P![k]);
        c.strokeStyle = molten(level); c.lineWidth = 7; c.lineCap = 'round'; c.stroke(P!.handles);
        c.restore();
        // A bright, moving surface.
        if (fill < 1) {
          c.save(); c.clip(clip);
          c.fillStyle = 'rgba(255,250,215,0.95)';
          c.beginPath();
          c.moveTo(0, level + 1.6);
          for (let x = 0; x <= 120; x += 4) c.lineTo(x, level + Math.sin(x / 6 + t / 70) * 0.9);
          c.lineTo(120, level + 1.6); c.closePath(); c.fill();
          c.restore();
        }
        // Bubbles rising through it.
        if (fill < 1 && Math.random() < 0.5) bubbles.push({ x: rnd(32, 88), y: rnd(level + 6, 134), vx: 0, vy: -rnd(8, 22), life: 800, age: 0, size: rnd(0.6, 1.6), rot: 0, vr: 0 });
        c.save(); c.clip(clip);
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i]!;
          step(b, dt);
          if (b.y < level || b.age > b.life) { bubbles.splice(i, 1); continue; }
          c.fillStyle = `rgba(255,240,190,${0.7 * (1 - cool)})`;
          c.beginPath(); c.arc(b.x, b.y, b.size, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
      if (cool > 0) {
        c.globalAlpha = cool;
        drawMetal(done ? 0.28 + 0.12 * Math.sin((t - STRIKE) / 760) : 0.28);
        c.globalAlpha = 1;
        // Still hot inside as it sets.
        if (cool < 1) {
          c.save(); c.clip(clip);
          c.globalCompositeOperation = 'lighter';
          c.fillStyle = `rgba(255,90,20,${0.5 * (1 - cool)})`;
          c.fillRect(0, 0, 120, 140);
          c.restore();
          c.globalCompositeOperation = 'source-over';
        }
      }
    }
    // The pour: a stream from above into the mould.
    if (t > POUR && t < FULL + 140) {
      const tail = t > FULL ? level - 2 - (level - top) * (1 - (t - FULL) / 140) : top;
      const y0 = Math.max(top, t > FULL ? level - (level - top) * clamp(1 - (t - FULL) / 140) : top);
      void tail;
      c.globalCompositeOperation = 'lighter';
      for (const [w, a] of [[9, 0.25], [4.2, 0.9], [1.6, 1]] as const) {
        c.beginPath();
        for (let y = y0; y <= level; y += 3) { const ww = w * (1 + 0.18 * Math.sin(y / 5 - t / 35)); c.lineTo(60 - ww / 2, y); }
        for (let y = level; y >= y0; y -= 3) { const ww = w * (1 + 0.18 * Math.sin(y / 5 - t / 35)); c.lineTo(60 + ww / 2, y); }
        c.closePath();
        c.fillStyle = w > 5 ? `rgba(255,140,40,${a})` : w > 2 ? `rgba(255,200,90,${a})` : `rgba(255,250,225,${a})`;
        c.fill();
      }
      // Splash where it lands.
      for (let k = 0; k < 2; k++) sparks.push({ x: 60 + rnd(-3, 3), y: level, vx: rnd(-30, 30), vy: -rnd(20, 60), life: rnd(150, 300), age: 0, size: 0.9, rot: 0, vr: 0 });
      c.globalCompositeOperation = 'source-over';
    }
    // Cracks of light in the mould, then it bursts apart.
    if (t > CRACK && !broke) {
      const u = clamp((t - CRACK) / 120);
      c.strokeStyle = `rgba(255,190,90,${u})`;
      c.lineWidth = 1.2;
      c.shadowColor = '#FF9A30'; c.shadowBlur = 6 * s;
      for (const f of FISSURES) { c.beginPath(); f.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
      c.shadowBlur = 0;
    }
    if (t > COOLED && !broke) {
      broke = true;
      for (const [x, y] of SHELL) {
        const a = Math.atan2(y - 70, x - 60);
        const v = rnd(50, 120);
        chunks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: rnd(500, 800), age: 0, size: rnd(3, 6), rot: rnd(0, 6), vr: rnd(-8, 8), pts: Array.from({ length: 5 }, (_, i) => { const r = rnd(0.6, 1); const q = (i / 5) * Math.PI * 2; return [Math.cos(q) * r, Math.sin(q) * r] as [number, number]; }) });
      }
    }
    for (const k of chunks) {
      step(k, dt, 260);
      if (k.age > k.life) continue;
      c.save();
      c.translate(k.x, k.y); c.rotate(k.rot);
      c.globalAlpha = 1 - k.age / k.life;
      c.fillStyle = '#4A433B';
      c.beginPath(); k.pts!.forEach(([px, py], i) => (i ? c.lineTo(px * k.size, py * k.size) : c.moveTo(px * k.size, py * k.size))); c.closePath(); c.fill();
      c.strokeStyle = '#6B625A'; c.lineWidth = 0.6; c.stroke();
      c.restore();
    }
    // Steam off the cooling metal.
    if (t > FULL && t < STRIKE + 700 && Math.random() < 0.4) steam.push({ x: rnd(30, 90), y: rnd(10, 40), vx: rnd(-6, 6), vy: -rnd(18, 34), life: rnd(900, 1400), age: 0, size: rnd(3, 5), rot: 0, vr: 0 });
    for (let i = steam.length - 1; i >= 0; i--) {
      const p = steam[i]!;
      step(p, dt);
      if (p.age > p.life) { steam.splice(i, 1); continue; }
      const u = p.age / p.life;
      const r = p.size * (1 + u * 2.5);
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(235,235,240,${0.2 * Math.sin(u * Math.PI)})`);
      g.addColorStop(1, 'rgba(235,235,240,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
    }
    // The hammer: a flash and a shower of sparks.
    if (t > STRIKE && !struck) {
      struck = true;
      for (let k = 0; k < sparkCount; k++) {
        const a = -Math.PI / 2 + rnd(-1.7, 1.7);
        const v = rnd(70, 230);
        sparks.push({ x: 60 + rnd(-6, 6), y: 40 + rnd(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(380, 820), age: 0, size: rnd(0.6, 1.3), rot: 0, vr: 0 });
      }
    }
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]!;
      step(p, dt, 300, 1.2);
      if (p.age > p.life) { sparks.splice(i, 1); continue; }
      const u = p.age / p.life;
      c.strokeStyle = u < 0.3 ? `rgba(255,250,225,${1 - u})` : `rgba(255,${Math.round(200 - u * 120)},60,${1 - u})`;
      c.lineWidth = p.size;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); c.stroke();
    }
    if (t > STRIKE && t < STRIKE + 280) {
      const u = (t - STRIKE) / 280;
      const g = c.createRadialGradient(60, 44, 0, 60, 44, 110);
      g.addColorStop(0, `rgba(255,255,245,${0.95 * (1 - u)})`);
      g.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = g;
      c.fillRect(-80, -60, 280, 260);
    }
    c.globalCompositeOperation = 'source-over';
    // Now and then a shine passes across the cup.
    if (done) {
      const u = ((t - STRIKE - 300) % 2800) / 700;
      if (u > 0 && u < 1) {
        c.save(); c.clip(clip);
        const x = 10 + u * 110;
        const g = c.createLinearGradient(x - 14, 0, x + 14, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.transform(1, 0, -0.35, 1, 30, 0);
        c.fillRect(x - 14, -10, 28, 160);
        c.restore();
      }
    }
    // Every edge of the area fades to nothing, so no line ever shows where the drawing stops.
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    const f = 26;
    const hx = c.createLinearGradient(0, 0, W, 0);
    hx.addColorStop(0, 'rgba(0,0,0,0)'); hx.addColorStop(f / W, 'rgba(0,0,0,1)'); hx.addColorStop(1 - f / W, 'rgba(0,0,0,1)'); hx.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = hx; c.fillRect(0, 0, W, H);
    const vy = c.createLinearGradient(0, 0, 0, H);
    vy.addColorStop(0, 'rgba(0,0,0,0)'); vy.addColorStop(f / H, 'rgba(0,0,0,1)'); vy.addColorStop(1 - f / H, 'rgba(0,0,0,1)'); vy.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = vy; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
  };
}

export function ForgedTrophy({ tier, size = 132, delay = 200 }: { tier: TrophyTier; size?: number; delay?: number }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLCanvasElement | null>(null);
  const W = size * 2.1, H = W * 0.8;
  useEffect(() => {
    const el = ref.current;
    const c = el?.getContext('2d');
    if (!el || !c || !P) return;
    const dpr = fxDpr();
    el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
    lowShadows(c);
    const draw = forge(c, tier, W, H, size, dpr);
    // Reduced motion: the finished cup, drawn once.
    if (reduced) { for (let tt = 4000; tt <= 6500; tt += 48) draw(tt, 48); return; }
    let raf = 0, start = 0, last = 0;
    const cues = [
      setTimeout(() => sound('pour'), delay + POUR),
      setTimeout(() => { sound('anvil'); shake(0, 1, 7, 380); kick(0.016, 360); }, delay + STRIKE),
    ];
    const frame = (now: number) => {
      if (!start) { start = now; last = now; }
      else reportFrame(now - last);
      const tt = now - start - delay;
      if (tt >= 0) draw(tt, Math.min(48, now - last));
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); cues.forEach(clearTimeout); };
  }, [tier, size, W, H, reduced, delay]);
  return <canvas ref={ref} role="img" aria-label={`${METAL[tier].name} trophy`} style={{ width: W, height: H, display: 'block' }} />;
}
