/**
 * WalPay's own look and sample data, used by the one-off WalPay page.
 * Colours, type and the two exchange rates come from the WalPay Figma file.
 * Every balance and amount on the page is sample data.
 */
import onbPassword from '@/assets/walpay/x/onb-password.webp';
import onbIntl from '@/assets/walpay/x/onb-intl.webp';
import sendAmount from '@/assets/walpay/x/send-amount.webp';
import sendPin from '@/assets/walpay/x/send-pin.webp';
import sendProgress from '@/assets/walpay/x/send-progress.webp';
import sendFunding from '@/assets/walpay/x/send-funding.webp';
import wallet from '@/assets/walpay/x/wallet.webp';
import accountGbp from '@/assets/walpay/x/account-gbp.webp';
import transactions from '@/assets/walpay/x/transactions.webp';
import security from '@/assets/walpay/x/security.webp';
import language from '@/assets/walpay/x/language.webp';
import kycSetup from '@/assets/walpay/x/kyc-setup.webp';
import kycEmail from '@/assets/walpay/x/kyc-email.webp';
import kycBvn from '@/assets/walpay/x/kyc-bvn.webp';
import kycCamera from '@/assets/walpay/x/kyc-camera.webp';
import kycUpload from '@/assets/walpay/x/kyc-upload.webp';
import kycFace from '@/assets/walpay/x/kyc-face.webp';
import kycReview from '@/assets/walpay/x/kyc-review.webp';
import kycVerified from '@/assets/walpay/x/kyc-verified.webp';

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

export type Shot = { src: string; alt: string; label: string };

export const SHOTS = {
  onbPassword: { src: onbPassword, alt: 'Protect your account: a password with its rules ticked off as you type', label: 'Password rules, live' },
  onbIntl: { src: onbIntl, alt: 'Set up your international account: get paid globally, swap currencies, hold several currencies, transfers in under 2 minutes', label: 'The international account' },
  sendAmount: { src: sendAmount, alt: 'Send money: You send in pounds and Receiver gets in naira, with 1 GBP = 1915 NGN between them', label: 'You send, they get' },
  sendPin: { src: sendPin, alt: 'Enter your PIN, with a Face ID option and Forgot your PIN', label: 'PIN or Face ID' },
  sendProgress: { src: sendProgress, alt: 'Transfer in progress, with a promise to notify you once it is successful', label: 'In progress, said plainly' },
  sendFunding: { src: sendFunding, alt: 'Select funding method: Apple Pay or a saved debit card', label: 'Pay from a card or Apple Pay' },
  wallet: { src: wallet, alt: 'Wallet: a total balance across 3 currencies, quick actions, and a row for naira, pounds and dollars', label: 'One wallet, every currency' },
  accountGbp: { src: accountGbp, alt: 'Pound account details: account name, sort code and number, with rules such as the sender name must match', label: 'Real UK account details' },
  transactions: { src: transactions, alt: 'Transactions grouped by date, filterable by status and currency', label: 'History by date' },
  security: { src: security, alt: 'Security and privacy: reset password, Face ID, privacy settings and hide balance', label: 'Security settings' },
  language: { src: language, alt: 'Choose your language from seven options', label: 'Language' },
  kycSetup: { src: kycSetup, alt: 'Complete your setup: verify your email next, with address, BVN and identity still pending', label: 'A checklist first' },
  kycEmail: { src: kycEmail, alt: 'Check your email, with open my email and resend', label: 'Email' },
  kycBvn: { src: kycBvn, alt: 'Enter your 11-digit BVN, with a tip for finding a forgotten one', label: 'BVN, with help' },
  kycCamera: { src: kycCamera, alt: 'Allow camera access, and why it is needed', label: 'Why the camera' },
  kycUpload: { src: kycUpload, alt: 'Uploading your ID, with retake photo', label: 'ID upload' },
  kycFace: { src: kycFace, alt: 'Face check processing', label: 'Face check' },
  kycReview: { src: kycReview, alt: 'We are verifying your identity: usually seconds, up to 24 hours', label: 'An honest wait' },
  kycVerified: { src: kycVerified, alt: 'You are verified: let us begin swift money transfers', label: 'Verified' },
} satisfies Record<string, Shot>;

/** The 42 states added to the Figma file in December 2026, after the contract, with Claude. Counts are per screen. */
export const MISSING_STATES: { group: string; count: number; items: string[] }[] = [
  { group: 'Sending money', count: 12, items: ['Transfer failed', 'Failure details', 'Wrong PIN', 'PIN locked', 'Reset PIN, two steps', 'Checking the recipient', 'Recipient found', 'Recipient not found', 'Over the limit', 'Under the minimum', 'Rate changed'] },
  { group: 'Signing in and up', count: 10, items: ['Wrong password', 'Account locked', 'Recover by phone', 'New password', 'Wrong code', 'Code expired', 'Number already used', 'Under 18', "Passwords don't match", 'Session expired'] },
  { group: 'Identity check', count: 8, items: ['A failure state for each step of the check'] },
  { group: 'Wallet and history', count: 5, items: ['Withdraw amount', 'Choose a bank', 'Withdrawal in progress', 'No filter results', 'Account not created'] },
  { group: 'Adding money', count: 3, items: ['Card declined', 'Card expired', 'Apple Pay failed'] },
  { group: 'Profile', count: 2, items: ['No statement data', 'Wrong current password'] },
  { group: 'Everywhere', count: 2, items: ['No connection', 'Server error'] },
];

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
