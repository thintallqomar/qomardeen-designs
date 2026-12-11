/**
 * The edge-case screens, exported unchanged from the WalPay Figma file ("Portfolio export" section).
 * Each new state sits beside the original screen it grew from. Notes describe what each screen shows.
 */
const files = import.meta.glob('../../assets/walpay/real/*.webp', { eager: true, import: 'default' }) as Record<string, string>;

/** Screens are 780 px wide. Most are 1688 tall; full-screen states are 1528 and long screens scroll. */
const TALL: Record<string, number> = {
  'a-core-01-wallet': 1918,
  'f-send-04-send-money-4': 1854,
  'g-send-edge-06-send-money-4-rate-changed': 1902,
};
const SHORT = new Set([
  'c-signin-edge-02-log-in-account-locked', 'c-signin-edge-10-session-expired', 'e-kyc-edge-04-selfie-check-failed',
  'e-kyc-edge-07-identity-verification-rejected', 'g-send-edge-08-send-money-5-pin-locked', 'h-addmoney-05-add-money-card-declined',
  'h-addmoney-06-add-money-apple-pay-failed', 'i-wallet-edge-05-add-new-account-account-not-created',
  'k-everywhere-01-no-internet-connection', 'k-everywhere-02-server-error',
]);

export type Screen = { src: string; h: number; name: string };

const screen = (name: string): Screen => {
  const src = files[`../../assets/walpay/real/${name}.webp`];
  if (!src) throw new Error(`Missing WalPay screen ${name}`);
  return { src, name, h: TALL[name] ?? (SHORT.has(name) ? 1528 : 1688) };
};

export type EdgeCase = { title: string; note: string; edge: Screen; original: Screen | null };
export type EdgeGroup = { group: string; blurb: string; cases: EdgeCase[] };

const c = (title: string, edge: string, original: string | null, note: string): EdgeCase => ({
  title, note, edge: screen(edge), original: original ? screen(original) : null,
});

export const EDGE_GROUPS: EdgeGroup[] = [
  {
    group: 'Sending money',
    blurb: 'Every step of a transfer can stop. Each stop says what happened to the money.',
    cases: [
      c('Checking the recipient', 'g-send-edge-01-add-new-recipient-verifying', 'f-send-02-add-new-recipient', 'The account is checked with the bank while you wait. "Checking account details" under the field gives the pause a reason.'),
      c('Recipient found', 'g-send-edge-02-add-new-recipient-found', 'f-send-02-add-new-recipient', "The account holder's name appears under the number before you continue, so you can see who the money is going to."),
      c('Recipient not found', 'g-send-edge-03-add-new-recipient-not-found', 'f-send-02-add-new-recipient', 'The message names the two things to check, the account number and the bank, instead of a bare "invalid".'),
      c('Over the limit', 'g-send-edge-04-send-money-over-limit', 'f-send-03-send-money-2', 'The amount you typed stays put. The message gives the 2,000 GBP single-transfer limit, and Continue stays off until the amount fits.'),
      c('Under the minimum', 'g-send-edge-05-send-money-below-minimum', 'f-send-03-send-money-2', 'The same pattern for the floor: it states the 1.00 GBP minimum and keeps Continue off.'),
      c('Rate changed', 'g-send-edge-06-send-money-4-rate-changed', 'f-send-04-send-money-4', 'If the rate moves while you review, the screen says it changed from 1 GBP = 1915 NGN and shows the new amount before you pay.'),
      c('Wrong PIN', 'g-send-edge-07-send-money-5-wrong-pin', 'f-send-06-send-money-5-filled', 'It tells you how many tries are left, 2, before anything gets locked.'),
      c('PIN locked', 'g-send-edge-08-send-money-5-pin-locked', 'f-send-06-send-money-5-filled', 'Too many wrong tries pause transfers for 30 minutes. The one button leads straight to resetting the PIN.'),
      c('Reset PIN: prove it is you', 'g-send-edge-09-reset-pin-verify-its-you', 'f-send-05-send-money-5', 'A 6-digit code sent to your phone comes before a new PIN can be set.'),
      c('Reset PIN: a new PIN', 'g-send-edge-10-reset-pin-create-new-pin', 'f-send-05-send-money-5', 'The new PIN goes in on the same keypad as before, with Face ID still there.'),
      c('Transfer failed', 'g-send-edge-11-send-money-6-transfer-failed', 'f-send-07-send-money-6', 'The failure and the refund arrive together: the 5.00 GBP has gone back to your GBP balance.'),
      c('What happened', 'g-send-edge-12-send-money-7-transfer-failed', 'f-send-08-send-money-7', "The same timeline as a good transfer shows where it stopped, when the money came back, and the bank's reason."),
    ],
  },
  {
    group: 'Signing in and up',
    blurb: 'Getting in should never be the hard part, so every wrong turn has a way back.',
    cases: [
      c('Wrong password', 'c-signin-edge-01-log-in-wrong-password', 'b-onboarding-02-log-in', 'It says 2 attempts are left and puts "Recover your account" right under the error.'),
      c('Account locked', 'c-signin-edge-02-log-in-account-locked', 'b-onboarding-02-log-in', 'Too many wrong passwords lock the account for 30 minutes. Recover account is the way back in right now.'),
      c('Recover by phone', 'c-signin-edge-03-recover-account-enter-phone-number', 'b-onboarding-02-log-in', 'Recovery starts from your phone number, the same field as logging in.'),
      c('A new password', 'c-signin-edge-04-recover-account-set-new-password', 'b-onboarding-05-create-password', 'The same password rules as sign-up, ticked off as you type.'),
      c('Wrong code', 'c-signin-edge-05-verify-number-wrong-code', 'b-onboarding-04-sign-up', 'The error sits under the six boxes, and the resend timer keeps running.'),
      c('Code expired', 'c-signin-edge-06-verify-number-code-expired', 'b-onboarding-04-sign-up', 'Once the timer runs out, the error says the code has expired and Resend code appears.'),
      c('Number already used', 'c-signin-edge-07-sign-up-number-already-registered', 'b-onboarding-03-sign-up', 'Sign-up spots an existing account and points you to log in instead.'),
      c('Under 18', 'c-signin-edge-08-sign-up-under-18', null, 'The age check happens on the form itself: "You must be 18 or over to use WalPay."'),
      c("Passwords don't match", 'c-signin-edge-09-create-password-passwords-dont-match', 'b-onboarding-05-create-password', 'Both fields can pass every rule and still differ, so that gets its own message.'),
      c('Logged out', 'c-signin-edge-10-session-expired', 'a-core-01-wallet', 'After 5 minutes without activity you are logged out, and the screen says why.'),
    ],
  },
  {
    group: 'Identity check',
    blurb: 'A failed check is where people give up. Each one says what to fix.',
    cases: [
      c('BVN not valid', 'e-kyc-edge-02-bvn-not-valid', 'd-kyc-03-bvn-registration-input', 'It asks you to check the 11 digits and keeps the tip for finding a forgotten BVN.'),
      c('Name does not match', 'e-kyc-edge-03-bvn-name-doesnt-match', 'd-kyc-03-bvn-registration-input', "It says the name on the BVN doesn't match the one you entered, with support as the fallback."),
      c('Selfie failed', 'e-kyc-edge-04-selfie-check-failed', 'd-kyc-08-face-verification-successful-upload', 'The fixes in plain words: good lighting, no glasses or hats, and your face inside the frame.'),
      c('Blurry photo', 'e-kyc-edge-05-photo-id-blurry-photo', 'd-kyc-06-photo-id-upload', 'The message sits on the photo preview, so you see the problem picture while you read what to fix.'),
      c('Expired ID', 'e-kyc-edge-06-photo-id-expired-document', 'd-kyc-06-photo-id-upload', "It names the problem and what works instead: a valid document that hasn't passed its expiry date."),
      c('Check rejected', 'e-kyc-edge-07-identity-verification-rejected', 'd-kyc-10-review-processing-notice', "The final no says what to resubmit and offers support if you think it's a mistake."),
      c('Camera turned off', 'e-kyc-edge-08-camera-access-turned-off', 'd-kyc-04-camera-permission', 'If camera access was turned off, Open Settings takes you to turn it back on.'),
      c('Email link expired', 'e-kyc-edge-09-email-link-expired', 'd-kyc-02-sent-email-notification', 'It shows where the link went, with Resend email and a way to change the address.'),
    ],
  },
  {
    group: 'Wallet and history',
    blurb: 'Money going out, and the quiet moments when a list is empty or a bank says no.',
    cases: [
      c('Withdraw: amount', 'i-wallet-edge-01-withdraw-enter-amount', 'f-send-03-send-money-2', 'Withdrawing reuses the send card: two currencies with the rate between them.'),
      c('Withdraw: choose a bank', 'i-wallet-edge-02-withdraw-choose-bank-account', 'f-send-01-send-money-1', 'Built on the recipient picker: search, add a bank, then your saved accounts.'),
      c('Withdrawal on its way', 'i-wallet-edge-03-withdraw-in-progress', 'f-send-07-send-money-6', 'The same promise as a transfer in progress: it is on its way, and you will hear when it lands.'),
      c('No filter results', 'i-wallet-edge-04-transactions-no-filter-results', 'a-core-04-transactions', 'An empty list explains itself and suggests another status or currency.'),
      c("Account couldn't open", 'i-wallet-edge-05-add-new-account-account-not-created', 'a-core-01-wallet', "If the bank can't create a USD account, the screen says your other accounts aren't affected."),
    ],
  },
  {
    group: 'Adding money',
    blurb: 'When a top-up fails, the first thing people want to know is whether they were charged.',
    cases: [
      c('Card declined', 'h-addmoney-05-add-money-card-declined', 'h-addmoney-02-add-money-enter-amount-uk', 'It says no money was taken, then offers another card or a bank transfer.'),
      c('Apple Pay failed', 'h-addmoney-06-add-money-apple-pay-failed', 'h-addmoney-01-add-money', 'The same reassurance, no money taken, with Try again.'),
      c('Card expired', 'h-addmoney-07-add-money-add-new-card-expired-card', 'h-addmoney-03-add-money-add-new-card-detailed', 'Caught on the form, with the month it expired, before any payment is tried.'),
    ],
  },
  {
    group: 'Profile',
    blurb: 'Small settings screens still need an answer when the input is wrong.',
    cases: [
      c('No statement data', 'j-profile-06-account-statement-no-transactions-in-range', 'j-profile-04-profile-account-information-account-statement', 'An empty date range is caught before you download anything, with a prompt to pick other dates.'),
      c('Wrong current password', 'j-profile-07-reset-password-wrong-current-password', 'o-extra-04-profile-security-and-privacy-reset-password', 'Two ways out: try again, or log out and recover the account.'),
    ],
  },
  {
    group: 'Everywhere',
    blurb: 'Two states any screen can fall into.',
    cases: [
      c('No connection', 'k-everywhere-01-no-internet-connection', 'a-core-01-wallet', 'It says your money and transactions are safe while you check your Wi-Fi or mobile data.'),
      c('Server error', 'k-everywhere-02-server-error', 'a-core-01-wallet', 'It owns the problem, "on our side", and suggests trying again in a few minutes.'),
    ],
  },
];
