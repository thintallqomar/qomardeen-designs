/**
 * Original illustrations for the About page "Random facts" cards.
 * They are placeholders until a real photo is added in src/components/about/factMedia.ts,
 * and the anatomy drawing is the intended picture for that fact.
 * All are decorative (the fact text carries the meaning), so they are hidden from screen readers.
 */

const VERTEBRAE = [22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44];

/** A vertebral column on anatomy-notebook grid paper. */
export const SpineArt = () => (
  <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" focusable="false">
    <defs>
      <pattern id="fa-grid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M16 0H0V16" fill="none" stroke="#2CD4EC" strokeOpacity=".12" />
      </pattern>
      {/* an x-ray light box: dark in both themes, like the other pictures */}
      <linearGradient id="fa-spine-bg" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#0d2133" />
        <stop offset="1" stopColor="#07121f" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#fa-spine-bg)" />
    <rect width="320" height="180" fill="url(#fa-grid)" />
    <g transform="translate(205 8)">
      {VERTEBRAE.map((w, i) => {
        const x = Math.round(18 * Math.sin(i / 3.2));
        return (
          <g key={i} transform={`translate(${x} ${i * 14.5})`}>
            <rect x={-w / 2} y="0" width={w} height="11" rx="5" fill="#e8e1d0" />
            <rect x={w / 2} y="3" width="10" height="5" rx="2.5" fill="#e8e1d0" fillOpacity=".65" />
            <rect x={-w / 2 - 10} y="3" width="10" height="5" rx="2.5" fill="#e8e1d0" fillOpacity=".65" />
            <rect x={-w / 2 + 3} y="11.5" width={w - 6} height="3" rx="1.5" fill="#2CD4EC" fillOpacity=".6" />
          </g>
        );
      })}
    </g>
    <g stroke="#2CD4EC" strokeOpacity=".4" fill="none">
      <path d="M24 150 H 144" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${24 + i * 10} 150 v${i % 5 ? -6 : -12}`} />)}
    </g>
    <text x="22" y="30" fontFamily="JetBrains Mono, ui-monospace, monospace" fontSize="9" fill="#2CD4EC" fillOpacity=".75">
      fig. 1 · vertebral column
    </text>
  </svg>
);

/** Interim art for the food fact: a plate of stewed beans with fried plantain (dodo). */
export const PlateArt = () => {
  // fixed positions, so the drawing is identical on every visit
  const beans = Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.39996, r = 4 + Math.sqrt(i) * 3.6;
    return { x: 146 + Math.cos(a) * r * 1.25, y: 98 + Math.sin(a) * r * 0.9, rot: (i * 47) % 180, c: ['#7a3b1c', '#8c4523', '#6b2f15', '#9a5a2e'][i % 4] };
  });
  const dodo = [[212, 74, -20], [236, 96, 15], [214, 118, -35], [240, 124, 25], [192, 138, 5]];
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" focusable="false">
      <rect width="320" height="180" fill="#1b130c" />
      <ellipse cx="170" cy="104" rx="128" ry="80" fill="#efe9dd" fillOpacity=".08" />
      <ellipse cx="170" cy="100" rx="112" ry="68" fill="#efe9dd" fillOpacity=".92" />
      <ellipse cx="170" cy="100" rx="92" ry="54" fill="#f7f3ea" />
      <ellipse cx="146" cy="98" rx="46" ry="34" fill="#8a4a24" />
      {beans.map((b, i) => (
        <ellipse key={i} cx={b.x} cy={b.y} rx="5.2" ry="3.4" transform={`rotate(${b.rot} ${b.x} ${b.y})`} fill={b.c} />
      ))}
      {dodo.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx="17" ry="11" fill="#c76a1f" />
          <ellipse rx="13" ry="8" fill="#e8a13b" />
          <ellipse rx="7" ry="4" cx="-3" cy="-2" fill="#f3c96a" fillOpacity=".7" />
        </g>
      ))}
    </svg>
  );
};

/** Interim art for the football fact: a pitch at night, in red and white. No club crest or logo. */
export const PitchArt = () => (
  <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="fa-pitch" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#3a0a0d" />
        <stop offset="1" stopColor="#14090b" />
      </linearGradient>
      <radialGradient id="fa-flood" cx=".5" cy="0" r=".9">
        <stop offset="0" stopColor="#fff" stopOpacity=".22" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="320" height="180" fill="url(#fa-pitch)" />
    <rect width="320" height="180" fill="url(#fa-flood)" />
    {Array.from({ length: 8 }, (_, i) => (
      <rect key={i} x={i * 40} y="96" width="20" height="84" fill="#c8102e" fillOpacity=".14" />
    ))}
    <g stroke="#f4f4f4" strokeOpacity=".55" strokeWidth="1.5" fill="none">
      <path d="M-10 170 L60 96 H260 L330 170" />
      <path d="M160 96 V180" />
      <ellipse cx="160" cy="132" rx="38" ry="14" />
    </g>
    <circle cx="160" cy="132" r="5" fill="#f4f4f4" />
    <g fill="#fff" fillOpacity=".8">
      <circle cx="40" cy="22" r="3" /><circle cx="52" cy="22" r="3" /><circle cx="64" cy="22" r="3" />
      <circle cx="256" cy="22" r="3" /><circle cx="268" cy="22" r="3" /><circle cx="280" cy="22" r="3" />
    </g>
  </svg>
);

/** Any other fact: a soft brand-coloured field. */
export const PlainArt = () => (
  <div className="h-full w-full" style={{ background: 'radial-gradient(120% 90% at 80% 0%, hsl(var(--primary) / 0.22), transparent 60%), hsl(var(--secondary))' }} />
);
