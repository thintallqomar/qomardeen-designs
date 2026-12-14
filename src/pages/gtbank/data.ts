/**
 * The GTBank page's own look and content.
 * A practice redesign of the GTBank mobile dashboard, not work for GTBank. Every word below comes from
 * Qomardeen's audit and redesign boards and the case study saved in the admin, or describes what the two screens show.
 * No research, users or results are claimed, so never add any.
 */
import before from '@/assets/gtbank/before.webp';
import after from '@/assets/gtbank/after.webp';

/** Warm paper and ink, with GTCO's own orange as the one loud colour. */
export const G = {
  paper: '#f3ede4',
  paperDeep: '#ece4d7',
  card: '#fbf8f3',
  ink: '#1a1410',
  body: '#4a3f36',
  muted: 'rgba(26,20,16,0.62)',
  line: 'rgba(26,20,16,0.14)',
  orange: '#e2500b',
  /** Orange dark enough for small text on paper (AA). */
  orangeText: '#a93a05',
  orangeSoft: '#fbe0cf',
  night: '#15100c',
  nightCard: '#211a14',
  nightText: '#f6efe6',
  nightMuted: 'rgba(246,239,230,0.66)',
  nightLine: 'rgba(246,239,230,0.14)',
};

export const SERIF = "'Instrument Serif', Georgia, 'Times New Roman', serif";
export const SANS = "'Instrument Sans', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
export const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500&display=swap';

export const SLUG = 'gtbank';
export const SEO = {
  title: 'GTBank mobile dashboard redesign (practice), by Qomardeen Tijani',
  description: 'A practice redesign of the GTBank mobile banking dashboard by Qomardeen Tijani: a UX audit of the home screen, five problems found, and a card-based redesign with clearer quick actions, transactions, services and navigation, in light and dark mode.',
};
/** The LinkedIn post saved with the admin copy of this project. */
export const POST_URL = 'https://lnkd.in/p/eNGYQAe5';

/**
 * Each phone screen as an image, with its pixel size. `inner` is where the screen sits inside the phone frame,
 * in % of the image width, so a close-up can leave the frame out.
 */
export const SCREENS = {
  before: { src: before, w: 524, h: 1100, inner: { x: 2.9, w: 93.9 }, bg: '#f2f4f5', alt: 'The current GTBank dashboard: a ₦69.34 balance, three action chips, a row of shortcuts, an empty transaction history, an investments banner, and five tabs including Transfers and Finances' },
  after: { src: after, w: 520, h: 1203, inner: { x: 2.7, w: 94.8 }, bg: '#f8fafb', alt: 'The redesigned dashboard: an orange balance card, a Quick Actions card led by Transfer, a six-tile Services grid, transaction cards in red and green, and tabs for Home, Products, Payments, Cards and Profile' },
} as const;

export type Finding = {
  /** The strip of the old screen that shows the problem and of the new screen that shows the fix: top and height in % of the image. */
  cropBefore: { y: number; h: number };
  cropAfter: { y: number; h: number };
  problem: string;
  problemBody: string;
  fix: string;
  fixBody: string;
};

export const FINDINGS: Finding[] = [
  {
    cropBefore: { y: 11.4, h: 20 }, cropAfter: { y: 29.9, h: 14.1 },
    problem: 'Weak visual hierarchy',
    problemBody: 'Fund Account, Transfer and Account Details compete with the secondary shortcuts, so nothing reads as the main action.',
    fix: 'Streamlined quick actions',
    fixBody: 'A dedicated Quick Actions card, with Transfer as the one filled button and Add Money and Account Details beside it.',
  },
  {
    cropBefore: { y: 50.5, h: 16.8 }, cropAfter: { y: 69.4, h: 17 },
    problem: 'Poor transaction feedback',
    problemBody: 'The transactions preview offers little guidance, and an empty list just says there is nothing to show.',
    fix: 'Clearer transactions',
    fixBody: 'Each transaction is its own card, with an arrow for direction, the amount in red or green, and its status.',
  },
  {
    cropBefore: { y: 11.4, h: 39.6 }, cropAfter: { y: 13.3, h: 31.6 },
    problem: 'Lack of sectional grouping',
    problemBody: 'Balance, shortcuts and transactions blend together, which makes the screen hard to scan.',
    fix: 'Card-based layout',
    fixBody: 'The balance sits on its own orange card, and every section after it is a separate card with clear space around it.',
  },
  {
    cropBefore: { y: 33.2, h: 15.9 }, cropAfter: { y: 45.3, h: 22.4 },
    problem: 'Buried shortcuts',
    problemBody: 'Buy Airtime, FX Sales and Near Me fade into the background and are easy to miss.',
    fix: 'Services you can find',
    fixBody: 'Near Me, Airtime/Data, Quick Credit, FX Sales and Utilities each get a tile in one Services grid.',
  },
  {
    cropBefore: { y: 90, h: 7.2 }, cropAfter: { y: 87.7, h: 7.1 },
    problem: 'Redundant navigation',
    problemBody: 'Finances has no active value, and Transfers repeats an action already on the screen.',
    fix: 'A leaner bottom bar',
    fixBody: 'Finances and Transfers leave the bar, and Cards and Profile take their places.',
  },
];

/** The closing line of each board, in Qomardeen's words. */
export const VERDICT = {
  before: 'The dashboard had the right features, but the hierarchy made them harder to find and act on.',
  after: 'The redesigned dashboard delivers a simpler, smarter and more engaging banking experience.',
};
