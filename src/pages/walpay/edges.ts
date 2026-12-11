/**
 * The edge-case screens, exported unchanged from the WalPay Figma file ("Portfolio export" section).
 * Each one sits beside the original screen it grew from. Notes describe what each screen shows.
 */
const files = import.meta.glob('../../assets/walpay/real/*.webp', { eager: true, import: 'default' }) as Record<string, string>;

/** Screens are 780 px wide. Most are 1688 tall; full-screen states are 1528 and long screens scroll. */
const TALL: Record<string, number> = {
  'a-core-01-wallet': 1918, 'f-send-04-send-money-4': 1854, 'f-send-09-send-money-8': 1904, 'g-send-edge-06-send-money-4-rate-changed': 1902,
  'a-core-02-active-dasboard': 2150,
};
const SHORT = new Set(['e-kyc-edge-04-selfie-check-failed', 'g-send-edge-08-send-money-5-pin-locked', 'h-addmoney-05-add-money-card-declined', 'k-everywhere-01-no-internet-connection', 'a-core-08-successful-conversion-modal']);

export type Screen = { src: string; h: number; name: string };

export const screen = (name: string): Screen => {
  const src = files[`../../assets/walpay/real/${name}.webp`];
  if (!src) throw new Error(`Missing WalPay screen ${name}`);
  return { src, name, h: TALL[name] ?? (SHORT.has(name) ? 1528 : 1688) };
};

export type EdgeCase = { group: string; title: string; note: string; edge: Screen; original: Screen };

/** How many error, empty and edge screens were added to the Figma file in December 2026. */
export const EDGE_TOTAL = 42;

const c = (group: string, title: string, edge: string, original: string, note: string): EdgeCase => ({
  group, title, note, edge: screen(edge), original: screen(original),
});

/** Six of the 42, the ones that tell the story best. The rest stay in the Figma file. */
export const EDGE_PICKS: EdgeCase[] = [
  c('Sending money', 'Transfer failed', 'g-send-edge-11-send-money-6-transfer-failed', 'f-send-07-send-money-6', 'The failure and the refund arrive together: the 5.00 GBP has gone back to your GBP balance.'),
  c('Sending money', 'What happened', 'g-send-edge-12-send-money-7-transfer-failed', 'f-send-08-send-money-7', "The same timeline as a good transfer shows where it stopped, when the money came back, and the bank's reason."),
  c('Signing in', 'Wrong password', 'c-signin-edge-01-log-in-wrong-password', 'b-onboarding-02-log-in', 'It says 2 attempts are left and puts "Recover your account" right under the error.'),
  c('Identity check', 'Selfie failed', 'e-kyc-edge-04-selfie-check-failed', 'd-kyc-08-face-verification-successful-upload', 'The fixes in plain words: good lighting, no glasses or hats, and your face inside the frame.'),
  c('Adding money', 'Card declined', 'h-addmoney-05-add-money-card-declined', 'h-addmoney-02-add-money-enter-amount-uk', 'It says no money was taken, then offers another card or a bank transfer.'),
  c('Everywhere', 'No connection', 'k-everywhere-01-no-internet-connection', 'a-core-01-wallet', 'It says your money and transactions are safe while you check your Wi-Fi or mobile data.'),
];
