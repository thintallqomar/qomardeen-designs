/**
 * WalPay's own look and sample data, used by the one-off WalPay page.
 * Colours, type and the two exchange rates come from the WalPay Figma file.
 * Every balance and amount on the page is sample data.
 */

/** WalPay's palette, from the Figma variables (Purple and Mint scales, text colours). */
export const W = {
  paper: '#fbf9fc',
  bg: '#f5f0f6',
  card: '#ffffff',
  ink: '#1f1223',
  title: '#2f1b35',
  body: '#474747',
  muted: 'rgba(31,18,35,0.64)',
  line: 'rgba(47,27,53,0.12)',
  plum: '#5e366a',
  plumDeep: '#3f2447',
  night: '#130b15',
  night2: '#1f1223',
  lilac: '#c9bccd',
  lilacSoft: '#f3eaf5',
  mint: '#0cca98',
  mintText: '#067a5c',
  mintSoft: '#cef4ea',
  amber: '#f79009',
  red: '#f04438',
  nightText: '#f7f1f8',
  nightMuted: 'rgba(247,241,248,0.66)',
  nightLine: 'rgba(247,241,248,0.12)',
};

export const DISPLAY = "'Poppins', 'Inter', system-ui, sans-serif";
export const BODY = "'Inter', system-ui, sans-serif";
export const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap';

export type Code = 'GBP' | 'USD' | 'CAD' | 'EUR' | 'NGN';

export const CURRENCIES: Record<Code, { symbol: string; name: string; short: string; tint: string; ink: string }> = {
  GBP: { symbol: '£', name: 'British pound', short: 'pound', tint: '#5e366a', ink: '#ffffff' },
  USD: { symbol: '$', name: 'US dollar', short: 'US dollar', tint: '#0aa87f', ink: '#ffffff' },
  CAD: { symbol: 'C$', name: 'Canadian dollar', short: 'Canadian dollar', tint: '#f04438', ink: '#ffffff' },
  EUR: { symbol: '€', name: 'Euro', short: 'euro', tint: '#2f6fd6', ink: '#ffffff' },
  NGN: { symbol: '₦', name: 'Nigerian naira', short: 'naira', tint: '#0cca98', ink: '#1f1223' },
};

/** Naira for one unit. Pounds and US dollars are the rates on the screens in the Figma file; the other two are samples. */
export const RATE_TO_NGN: Record<Exclude<Code, 'NGN'>, number> = { GBP: 1915, USD: 1450, CAD: 1050, EUR: 1700 };
export const RATE_FROM_FILE: Record<Code, boolean> = { GBP: true, USD: true, CAD: false, EUR: false, NGN: true };

/** Sample balances for the wallet on this page. */
export const BALANCES: { code: Code; amount: number }[] = [
  { code: 'GBP', amount: 1240.5 },
  { code: 'USD', amount: 860 },
  { code: 'CAD', amount: 410 },
  { code: 'EUR', amount: 95.2 },
  { code: 'NGN', amount: 182500 },
];

export const money = (code: Code, n: number, dp?: number) => {
  const d = dp ?? (code === 'NGN' ? 0 : 2);
  return `${CURRENCIES[code].symbol}${n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};

export const toNgn = (code: Code, n: number) => (code === 'NGN' ? n : n * RATE_TO_NGN[code]);

export const FACTS: [string, string][] = [
  ['Role', 'Product Designer, on contract'],
  ['Timeline', 'Dec 2025 to Sep 2026'],
  ['Platform', 'iOS app and marketing website'],
  ['Tools', 'Figma'],
];

export const PURPLE = [
  ['10', '#f3eaf5'], ['50', '#dfd7e1'], ['100', '#c9bccd'], ['200', '#ae9ab4'], ['300', '#94799c'], ['400', '#795883'],
  ['500', '#5e366a'], ['600', '#4e2d58'], ['700', '#3f2447'], ['800', '#2f1b35'], ['900', '#1f1223'], ['950', '#130b15'],
] as const;

export const MINT = [
  ['50', '#cef4ea'], ['100', '#aeeddd'], ['200', '#85e4cb'], ['300', '#5ddcba'], ['400', '#35d3a9'], ['500', '#0cca98'],
  ['600', '#0aa87f'], ['700', '#088765'], ['800', '#06654c'], ['900', '#044333'], ['950', '#02281e'],
] as const;
