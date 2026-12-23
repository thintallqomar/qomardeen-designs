/**
 * Trakam's own look and sample data, used by the one-off Trakam page.
 * Colours, names and amounts come from the Trakam Figma file. Every naira amount is sample data.
 */
import dHome from '@/assets/trakam/x/d-home.webp';
import dBudgets from '@/assets/trakam/x/d-budgets.webp';
import dNotif from '@/assets/trakam/x/d-notif.webp';
import dChoose from '@/assets/trakam/x/d-choose.webp';
import dCash from '@/assets/trakam/x/d-cash.webp';
import dSetupCash from '@/assets/trakam/x/d-setupcash.webp';
import dPayment from '@/assets/trakam/x/d-payment.webp';
import dActivity from '@/assets/trakam/x/d-activity.webp';
import dInsights from '@/assets/trakam/x/d-insights.webp';
import dIntro1 from '@/assets/trakam/x/d-intro1.webp';
import dIntro2 from '@/assets/trakam/x/d-intro2.webp';
import dIntro3 from '@/assets/trakam/x/d-intro3.webp';
import lHome from '@/assets/trakam/x/l-home.webp';
import lBudgets from '@/assets/trakam/x/l-budgets.webp';
import cHome from '@/assets/trakam/x/c-d-home.webp';
import cBudgets from '@/assets/trakam/x/c-d-budgets.webp';
import cInsights from '@/assets/trakam/x/c-d-insights.webp';
import cLHome from '@/assets/trakam/x/c-l-home.webp';
import cLBudgets from '@/assets/trakam/x/c-l-budgets.webp';

/** Trakam's dark theme, from the Figma file. */
export const T = {
  bg: '#0c1022',
  deep: '#0a0e1e',
  card: '#151a33',
  line: 'rgba(243,244,250,0.10)',
  text: '#f3f4fa',
  muted: 'rgba(243,244,250,0.62)',
  action: '#8e97ff',
  actionLight: '#3d47d6',
  over: '#ff6b78',
  ok: '#5fd07f',
  wait: '#ffc83d',
};

export const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";

export interface Category { id: string; name: string; short: string; light: string; dark: string }
/** The 12 category colours in the file, light and dark. Used for data only, never on a button. */
export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & groceries', short: 'Food', light: '#c2255c', dark: '#e0457a' },
  { id: 'transport', name: 'Transport', short: 'Transport', light: '#d9780f', dark: '#e98a2a' },
  { id: 'eating', name: 'Eating out', short: 'Eating out', light: '#00768f', dark: '#1fa3bf' },
  { id: 'airtime', name: 'Airtime & data', short: 'Airtime', light: '#6b4bc8', dark: '#a27bf0' },
  { id: 'bills', name: 'Bills & utilities', short: 'Bills', light: '#2a7f3b', dark: '#3fa65a' },
  { id: 'rent', name: 'Rent & housing', short: 'Rent', light: '#bc3f25', dark: '#e0603f' },
  { id: 'shopping', name: 'Shopping', short: 'Shopping', light: '#2a66c4', dark: '#3c8ce6' },
  { id: 'fun', name: 'Entertainment', short: 'Entertainment', light: '#a8459e', dark: '#cf69c3' },
  { id: 'health', name: 'Health', short: 'Health', light: '#806200', dark: '#b8901a' },
  { id: 'family', name: 'Family & gifts', short: 'Family', light: '#7a5c45', dark: '#a9805f' },
  { id: 'fees', name: 'Fees & charges', short: 'Fees', light: '#5c6470', dark: '#7f8896' },
  { id: 'other', name: 'Other', short: 'Other', light: '#3f4650', dark: '#6a7380' },
];
export const cat = (id: string) => CATEGORIES.find(c => c.id === id) ?? CATEGORIES[11];

export const naira = (n: number, dp = 0) =>
  '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: dp, maximumFractionDigits: dp });

/** Screens at 393 × 852: exported from Figma, except Budgets, which is drawn from the coded app (CodedApp.tsx) to match the live app's Tide card. `scroll` is the part of the screen that scrolls, in 393 units; `stop` is how far down it goes (0 to 1). */
export interface Screen { src: string; alt: string; scroll?: { top: number; height: number; content: string; contentH: number; stop?: number } }
export const SCREENS = {
  home: { src: dHome, alt: 'Home: ₦118,260 left to spend, 61% of the month\'s limit spent', scroll: { top: 124, height: 651, content: cHome, contentH: 1303 } },
  budgets: { src: dBudgets, alt: 'Budgets: the whole-month card as a tank of navy water, ₦118,260 left, with a yellow band for spending ahead of the month', scroll: { top: 168, height: 607, content: cBudgets, contentH: 1220, stop: 0.5 } },
  insights: { src: dInsights, alt: 'Insights: a day-by-day colour strip and December so far', scroll: { top: 173, height: 602, content: cInsights, contentH: 1166 } },
  notif: { src: dNotif, alt: 'Notifications: 2 payments need a category' },
  choose: { src: dChoose, alt: 'Choose a category for ₦2,500.00, POS PURCHASE MAMA PUT' },
  payment: { src: dPayment, alt: 'Payment detail: changing the category never changes your total' },
  activity: { src: dActivity, alt: 'Activity: payments by day, with one marked Needs a category' },
  setupCash: { src: dSetupCash, alt: 'Cash setup: ₦30,000 taken out, ₦7,500 counted later, ₦22,500 spent' },
  cash: { src: dCash, alt: 'Cash: How much is left now?' },
  intro1: { src: dIntro1, alt: 'Onboarding, step 1' },
  intro2: { src: dIntro2, alt: 'Onboarding: Your month, in colour' },
  intro3: { src: dIntro3, alt: 'Onboarding, step 3' },
  lightHome: { src: lHome, alt: 'Home in light mode', scroll: { top: 124, height: 651, content: cLHome, contentH: 1293 } },
  lightBudgets: { src: lBudgets, alt: 'Budgets in light mode, with the whole-month tank', scroll: { top: 168, height: 607, content: cLBudgets, contentH: 1220 } },
} satisfies Record<string, Screen>;

/** Sample debit alerts, as a bank would email them. */
export interface Alert { id: number; merchant: string; amount: number; hint: string; when: string }
export const ALERTS: Alert[] = [
  { id: 1, merchant: 'SPOTIFY', amount: 1900, hint: 'fun', when: '12:42' },
  { id: 2, merchant: 'TRANSFER TO AMAKA OBI', amount: 5000, hint: 'family', when: '14:35' },
  { id: 3, merchant: 'AIRTIME TOP-UP', amount: 1000, hint: 'airtime', when: '16:10' },
  { id: 4, merchant: 'POS PURCHASE PHARMACY', amount: 4800, hint: 'health', when: '18:02' },
  { id: 5, merchant: 'RIDE TO YABA', amount: 3400, hint: 'transport', when: '19:20' },
  { id: 6, merchant: 'ELECTRICITY TOKEN', amount: 15000, hint: 'bills', when: '20:05' },
];

/** December so far, as the Home screen's bar in the file shows it (with ₦13,500 not yet sorted, ₦181,740 in all). */
export const START_SPEND: Record<string, number> = {
  food: 48140, shopping: 46200, bills: 30000, fees: 20900, eating: 13320, transport: 9680,
};
/** Not yet sorted: the ₦2,500 and ₦11,000 payments shown on Home in the file. */
export const START_UNSORTED = 13500;
export const LIMIT = 300000;
export const DAYS_IN_MONTH = 31;
export const TODAY = 11;

/** A sample December, one colour per day: the category most of that day's money went to. Days after today are empty. */
export const MONTH: { day: number; cat: string; amount: number }[] = (
  [
    ['food', 14200], ['transport', 8400], ['shopping', 26000], ['eating', 9300], ['food', 17600], ['fees', 9200],
    ['bills', 30000], ['food', 15300], ['shopping', 20200], ['transport', 21540], ['food', 10000],
  ] as [string, number][]
).map(([c, a], i) => ({ day: i + 1, cat: c, amount: a })); // sums to ₦181,740, the month so far
