// Tide card: everything that is not drawing.
// The same model the Trakam app's Budgets card runs on, copied as it is from the app's handoff.
// Pure functions, no React, so it can be unit tested as is.
// All lengths are points. y runs down from the top of the card.

export type Period = 'week' | 'month' | 'year';

export type TideInput = {
  limit: number; // includes any rollover
  left: number; // limit minus spent; negative when over
  day: number; // today, counting from 1. For a past period, the last day
  days: number; // days in the period
  period: Period;
  past?: boolean; // the period has ended
  notEnoughData?: boolean; // the app's existing rule
  headingOver?: boolean; // the app's existing forecast rule; ignored when already too fast
  overSince?: string; // "20 Dec" or "today"
  rollover?: { amount: number; from: string }; // { 6000, "November" }
  width: number; // card width, 358 on a 390 screen
};

export type TideState =
  | 'fast' | 'pace' | 'spare' | 'heading' | 'over' | 'nodata' | 'last' | 'past' | 'pastOver';

export const CARD_HEIGHT = 368;
export const HEADER = 48; // the limit line: a full tank stops here
export const TANK = CARD_HEIGHT - HEADER;
const EMPTY = -16; // depth at which a layer is fully out of sight

export const naira = (x: number) =>
  '₦' + Math.floor(Math.abs(x) + 1e-6).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const kobo = (x: number) => (Math.floor((Math.abs(x) % 1) * 100 + 1e-6) + 100).toString().slice(1);

export function tideState(i: TideInput): TideState {
  const gone = i.limit - i.left - (i.limit * i.day) / i.days; // above 0 means ahead of an even pace
  const near = i.limit * 0.01;
  if (i.past) return i.left < 0 ? 'pastOver' : 'past';
  if (i.left < 0) return 'over';
  if (i.notEnoughData) return 'nodata';
  if (i.day >= i.days) return 'last';
  if (gone > near) return 'fast';
  if (i.headingOver) return 'heading';
  return gone >= -near ? 'pace' : 'spare';
}

export function tideModel(i: TideInput) {
  const state = tideState(i);
  const over = state === 'over' || state === 'pastOver';
  const past = state === 'past' || state === 'pastOver';
  const fast = state === 'fast';
  const spent = i.limit - i.left;
  const diff = spent - (i.limit * i.day) / i.days;
  const daysLeft = i.days - i.day + 1; // counts today
  const inner = i.width - 40;

  // Depths, drawn to scale. A little money always shows as at least 10pt of water.
  const depth = over || i.left <= 0 ? 0 : Math.max(10, (TANK * i.left) / i.limit);
  const markDepth = TANK * (1 - i.day / i.days); // where an even pace would be
  const y = CARD_HEIGHT - (over ? TANK : depth); // top of the water, or of the red
  const markY = CARD_HEIGHT - markDepth;

  // Amount: as big as fits, never above 72. Prefer measuring the real text; this is the fallback.
  const whole = naira(i.left).slice(1);
  const cents = Math.abs(i.left) % 1 > 0 ? '.' + kobo(i.left) : '';
  const digits = whole.replace(/,/g, '').length;
  const em = 0.45 + digits * 0.59 + (whole.length - digits) * 0.25 + (cents ? 0.76 : 0);
  const amountSize = Math.min(72, Math.floor(inner / em));

  // Small words never sit across the waterline.
  let captionY = 62 + amountSize + 4;
  if (y > captionY - 10 && y < captionY + 32) captionY = y + 13;
  const floorY = captionY + 34; // nothing else starts above this

  const dailyBottom = depth < 36 ? depth + 10 : depth < 54 ? 10 : 14;
  const bottom = over ? 14 : dailyBottom;
  const dailyTop = CARD_HEIGHT - bottom - 26;

  let verdictY: number;
  let markLine = false;
  let markLabelY: number | null = null;
  if (fast) {
    const room = Math.min(y, dailyTop) - markY;
    const crowded = room < 46 && !(depth >= 36 && y - markY >= 34);
    if (crowded) {
      verdictY = depth > 84 ? y + 13 : markY - 32; // thin band: words go in the water, or above
    } else {
      verdictY = Math.max(floorY, (markY + Math.min(y, dailyTop)) / 2 - 11);
      if (markY - 28 > captionY + 22) markLabelY = markY - 25;
    }
  } else if (state === 'past') {
    verdictY = dailyTop - 42;
  } else if (state === 'last') {
    verdictY = dailyTop - 30;
  } else {
    const gap = markY - y;
    markLine = (state === 'pace' || state === 'spare') && gap >= 35 && y + gap / 2 - 11 >= floorY;
    verdictY = markLine ? y + gap / 2 - 10 : Math.max(floorY, y + 14);
    if (markLine) markLabelY = markY + 9;
  }

  const verdicts: Record<TideState, string> = {
    fast: `${naira(diff)} too much so far`,
    pace: `In step with the ${i.period}`,
    spare: `${naira(-diff)} to spare so far`,
    heading: 'On pace to go over your limit',
    over: i.overSince ? `Since ${i.overSince}` : 'More went out than you planned',
    nodata: 'Not enough data yet to tell your pace',
    last: 'Last day, within your limit',
    past: 'Ended within the limit',
    pastOver: 'Ended over the limit',
  };
  const roll = i.rollover
    ? `left, ${i.width < 340 ? '' : 'with '}${naira(i.rollover.amount)} from ${i.rollover.from}`
    : 'left to spend';
  const caption = over ? 'over your limit' : past ? 'left at the end' : roll;
  const daily = past
    ? { value: naira(spent / i.days), label: 'a day on average' }
    : over
      ? { value: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`, label: 'still to go' }
      : { value: naira(i.left / daysLeft), label: state === 'last' ? 'for today' : 'a day from here' };

  const title = `Whole ${i.period}`;
  const spoken =
    `${title}. ${naira(i.left)}${cents} ${caption}. ${verdicts[state]}. ` +
    `${daily.value} ${daily.label}. Limit ${naira(i.limit)}.`;

  return {
    state, over, past,
    warning: fast || state === 'heading' || over, // show the triangle
    title,
    limitText: `Limit ${naira(i.limit)}`,
    amount: { whole, cents, size: amountSize, symbolSize: Math.round(amountSize * 0.56), centsSize: Math.round(amountSize * 0.42) },
    caption, captionY,
    verdict: verdicts[state], verdictY,
    markLabel: 'Where you should be by now', markLabelY, markLine, markY,
    daily, dailyBottom: bottom,
    accessibilityLabel: spoken,
    // Targets for the moving layers
    aim: { water: over ? EMPTY : depth, extra: fast ? markDepth : EMPTY, red: over ? TANK : EMPTY },
  };
}

export type TideModel = ReturnType<typeof tideModel>;

// ---------------------------------------------------------------- water

type Depths = { water: number; extra: number; red: number };
const LAYERS = ['water', 'extra', 'red'] as const;

export type Water = {
  depth: Depths; speed: Depths;
  tilt: number; tiltSpeed: number; // side to side
  bulge: number; bulgeSpeed: number; // middle up, edges down
  phase: number; flow: number; since: number; // seconds since the last splash
};

export const stillWater = (aim: Depths): Water => ({
  depth: { ...aim }, speed: { water: 0, extra: 0, red: 0 },
  tilt: 0, tiltSpeed: 0, bulge: 0, bulgeSpeed: 0, phase: 0, flow: 0, since: 99,
});

export const pourIn = (): Water => ({
  depth: { water: EMPTY, extra: EMPTY, red: EMPTY }, speed: { water: 0, extra: 0, red: 0 },
  tilt: 0, tiltSpeed: 95, bulge: 0, bulgeSpeed: -60, phase: -2.2, flow: 1, since: 0,
});

// Call when the amount changes while the card is on screen. drop is old left minus new left.
export function splash(w: Water, drop: number) {
  w.tiltSpeed += drop > 0 ? -70 : 50;
  w.bulgeSpeed += 40;
  w.since = 0;
  w.flow = 1;
}

// Advance by dt seconds. Returns true once everything is at rest: stop the frame loop then.
export function stepWater(w: Water, aim: Depths, dtSeconds: number): boolean {
  const dt = Math.min(0.05, Math.max(0, dtSeconds));
  w.since += dt;
  w.flow = Math.max(0, Math.min(1, (6 - w.since) / 2.5)); // full flow for 3.5s, fades out by 6s
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / steps;
  for (let n = 0; n < steps; n++) {
    for (const k of LAYERS) {
      w.speed[k] += (34 * (aim[k] - w.depth[k]) - 8.4 * w.speed[k]) * h;
      w.depth[k] += w.speed[k] * h;
    }
    w.tiltSpeed += (-30 * w.tilt - 1.5 * w.tiltSpeed) * h;
    w.tilt += w.tiltSpeed * h;
    w.bulgeSpeed += (-72 * w.bulge - 2.2 * w.bulgeSpeed) * h;
    w.bulge += w.bulgeSpeed * h;
  }
  w.phase += dt * 1.5 * w.flow;
  return w.flow === 0
    && Math.abs(w.tilt) + Math.abs(w.bulge) < 0.15
    && Math.abs(w.tiltSpeed) + Math.abs(w.bulgeSpeed) < 0.8
    && LAYERS.every((k) => Math.abs(aim[k] - w.depth[k]) < 0.1);
}

// SVG path along the top of one layer. Every wave averages to zero across the card,
// so the depth always equals the money.
export function surfacePath(w: Water, layer: keyof Depths, width: number): string {
  const depth = w.depth[layer];
  const lag = layer === 'extra' ? 0.7 * Math.min(1, Math.abs(w.depth.extra - w.depth.water) / 40) : 0;
  const calm = Math.max(0, Math.min(1, (depth + 16) / 30)); // no waves on an empty layer
  let p = '';
  for (let n = 0; n <= 48; n++) {
    const u = n / 48;
    const x = u * Math.PI;
    const up = w.tilt * Math.cos(x) + w.bulge * Math.cos(2 * x)
      + 5 * Math.sin(2 * x - w.phase + lag) + 1.5 * Math.sin(4 * x + w.phase * 1.3 - lag);
    p += (n ? 'L' : 'M') + (u * width).toFixed(1) + ' ' + (CARD_HEIGHT - depth - calm * up).toFixed(2);
  }
  return p;
}

// Same line closed below the card: use it as the layer's clip.
export const layerPath = (w: Water, layer: keyof Depths, width: number) =>
  `${surfacePath(w, layer, width)}V${CARD_HEIGHT + 40}H0Z`;

// ---------------------------------------------------------------- category bars

// Fill is money left, yellow is the shortfall, both as a share of the limit (0 to 1).
export function categoryBar(limit: number, left: number, day: number, days: number, notEnoughData = false) {
  if (left < 0) return { left: 0, extra: 0, over: true };
  const share = left > 0 ? Math.max(0.02, left / limit) : 0;
  const even = 1 - day / days;
  const fast = !notEnoughData && even - left / limit > 0.01;
  return { left: share, extra: fast ? Math.max(0, even - share) : 0, over: false };
}
