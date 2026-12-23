/*
 * The case studies that started as coded pages: this portfolio, Trakam, WalPay, Leafie and Unwind.
 * Their content lives here once, in the same shape the admin uses, so:
 *  - the built-in pages render through the same CaseStudyView as admin-made case studies, and
 *  - "Import" in the admin can copy them (text, images and videos) without losing anything.
 * Everything written here describes the real work. No invented research, users or results.
 */
import type { CaseStudyBody } from '@/lib/cms';

import pCover from '@/assets/portfolio/cover.webp';
import pCard from '@/assets/portfolio/card.webp';
import pHero from '@/assets/portfolio/hero.webp';
import pHome from '@/assets/portfolio/home.webp';
import pHire from '@/assets/portfolio/hire.webp';
import pSystem from '@/assets/portfolio/system.webp';
import pFooter from '@/assets/portfolio/footer.webp';
import pFooterVideo from '@/assets/portfolio/footer.mp4';
import pThemes from '@/assets/portfolio/themes.webp';
import pPhones from '@/assets/portfolio/phones.webp';
import pPhonesVideo from '@/assets/portfolio/phones.mp4';
import pAdmin from '@/assets/portfolio/admin.webp';
import pAdminOverview from '@/assets/portfolio/admin-overview.webp';

import fCover from '@/assets/fragrance/cover.webp';
import fCard from '@/assets/fragrance/card.webp';
import fFlow from '@/assets/fragrance/flow.webp';
import fProduct from '@/assets/fragrance/product.webp';
import fCheckout from '@/assets/fragrance/checkout.webp';
import fSystem from '@/assets/fragrance/system.webp';
import fProtoPoster from '@/assets/fragrance/prototype.webp';
import fFlowVideo from '@/assets/fragrance/flow.mp4';
import fProductVideo from '@/assets/fragrance/product.mp4';
import fCheckoutVideo from '@/assets/fragrance/checkout.mp4';
import fProtoVideo from '@/assets/fragrance/prototype.mp4';

import wCover from '@/assets/wellness/cover.webp';
import wCard from '@/assets/wellness/card.webp';
import wFlow from '@/assets/wellness/flow.webp';
import wCheckin from '@/assets/wellness/checkin.webp';
import wSteps from '@/assets/wellness/steps.webp';
import wSystem from '@/assets/wellness/system.webp';
import wProtoPoster from '@/assets/wellness/prototype.webp';
import wFlowVideo from '@/assets/wellness/flow.mp4';
import wCheckinVideo from '@/assets/wellness/checkin.mp4';
import wStepsVideo from '@/assets/wellness/steps.mp4';
import wProtoVideo from '@/assets/wellness/prototype.mp4';

import wpCover from '@/assets/walpay/frame-01.webp';
import wpFlow from '@/assets/walpay/frame-07.webp';
import wpWebsite from '@/assets/walpay/frame-08.webp';
import wpStyle from '@/assets/walpay/frame-09.webp';
import wpOnboarding from '@/assets/walpay/frame-10.webp';
import wpSendWallet from '@/assets/walpay/frame-11.webp';
import wpProfile from '@/assets/walpay/frame-12.webp';
import wpKyc from '@/assets/walpay/frame-13.webp';
import wpStoryWallet from '@/assets/walpay/story-wallet.webp';
import wpStorySend from '@/assets/walpay/story-send.webp';
import wpStoryVerify from '@/assets/walpay/story-verify.webp';
import wpCard from '@/assets/walpay/card-new.webp';

import tCover from '@/assets/trakam/cover.webp';
import tCard from '@/assets/trakam/card.webp';
import tFlow from '@/assets/trakam/flow.webp';
import tCategorise from '@/assets/trakam/categorise.webp';
import tBudget from '@/assets/trakam/budget.webp';
import tCash from '@/assets/trakam/cash.webp';
import tThemes from '@/assets/trakam/themes.webp';
import tSystem from '@/assets/trakam/system.webp';
import tCoverVideo from '@/assets/trakam/cover.mp4';
import tFlowVideo from '@/assets/trakam/flow.mp4';
import tCategoriseVideo from '@/assets/trakam/categorise.mp4';
import tBudgetVideo from '@/assets/trakam/budget.mp4';
import tCashVideo from '@/assets/trakam/cash.mp4';
import tThemesVideo from '@/assets/trakam/themes.mp4';
import tWalkVideo from '@/assets/trakam/walkthrough.mp4';
import tWalkPoster from '@/assets/trakam/walkthrough-poster.webp';

export interface BuiltInCaseStudy {
  slug: string;
  title: string;          // page heading
  lead: string;           // line under the heading (saved as the subtitle)
  excerpt: string;        // one line on the Projects card
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  card: string;           // Projects card image (saved as the cover image)
  cardAlt: string;
  body: CaseStudyBody;
}

/* ───────────────────────── This portfolio ───────────────────────── */
// Measured on the real site at 1440px wide: footer 863px -> 199px (77% less; it now carries the
// game scenery) · Hire page 5,615px -> 3,636px (35% shorter, re-measured Nov 2026) · Hire sections 8 -> 5 · 11 languages.
const portfolioFrames = [
  { src: pCover, alt: 'This portfolio: the Home page on desktop and the Hire page on a phone', label: 'Cover' },
  { src: pHome, alt: 'Home page before and after the redesign', label: 'Home: before and after' },
  { src: pHire, alt: 'Hire page before and after the redesign', label: 'Hire: before and after' },
  { src: pSystem, alt: 'Projects and About pages sharing the same opening and type scale', label: 'One system across pages' },
  { src: pFooter, video: pFooterVideo, alt: 'Footer before (863px tall) and after (199px tall), with the game scenery changing behind it in dark and light mode', label: 'The footer: 863px to 199px' },
  { src: pThemes, alt: 'Home page in light mode and dark mode', label: 'Light by day, dark by night' },
  { src: pPhones, video: pPhonesVideo, alt: 'Home, Projects and About pages scrolling on a phone, in light mode', label: 'On a phone' },
  { src: pAdmin, alt: 'The admin: the overview, and the articles list with an on/off switch on each (email blurred)', label: 'The studio: my own admin' },
];

export const PORTFOLIO_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'portfolio',
  title: 'This portfolio',
  lead: "Show the work fast, prove I can ship. I designed this site, then built it.",
  excerpt: "The site you're on: one idea, one design system, every section earning its place",
  tags: ['Product Design', 'Design System', 'React', 'Supabase'],
  seoTitle: 'This Portfolio — Designed and Built by Qomardeen Tijani',
  seoDescription: 'How I redesigned and built my portfolio: one idea, one design system, and every section earning its place. Before-and-after, measured.',
  card: pCard,
  cardAlt: 'This portfolio: the Home page on desktop and the Hire page on a phone',
  body: {
    kind: 'full',
    badge: 'Designed & built',
    cardTitle: 'This Portfolio — Designed & Built',
    cardNote: 'Designer-who-builds positioning, one type scale across pages, measured cuts (77% smaller footer)',
    role: 'Designer & builder (solo)',
    platform: 'Responsive web, 11 languages',
    timeline: '2025, ongoing',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Designer & builder (solo)' },
      { labelKey: 'platform', label: 'Platform', value: 'Responsive web, 11 languages' },
      { label: 'Built with', value: 'Lovable, then Claude (React, Supabase)' },
      { labelKey: 'timeline', label: 'Timeline', value: '2025, ongoing' },
    ],
    sections: [
      {
        subtitle: 'The problem',
        title: 'A portfolio that said a lot and showed little',
        description:
          'It called me a designer "at the intersection of UX, AI and systems thinking". That proved nothing, and every page looked different.',
        image: pHome,
        imageAlt: 'Home page before and after the redesign',
      },
      {
        subtitle: 'Positioning',
        title: 'One idea: a designer who builds',
        description:
          'One line carries the site: "I design products. Then I build them." The Home portrait splits into both halves, and one type scale runs through every page.',
        image: pHero,
        imageAlt: 'The split-portrait Home hero: designer on one side, builder on the other',
      },
      {
        subtitle: 'Iteration',
        title: 'Every section had to earn its place',
        description:
          'If a visitor would read it twice, it went. The footer is 77% shorter with every link kept, and Hire went from 8 sections to 5.',
        image: pFooter,
        video: pFooterVideo,
        imageAlt: 'Footer before and after, with the game scenery changing behind it',
        metrics: [
          { label: 'Smaller footer', value: '77%' },
          { label: 'Hire sections', value: '8 → 5' },
        ],
      },
    ],
    gallery: portfolioFrames,
    framesBlurb: 'Every screen, before and after, taken from the real site.',
    blocks: [
      {
        type: 'stats', tone: 'muted',
        title: 'Results so far',
        intro: 'Measured on the live site, before and after.',
        items: [
          { value: 77, suffix: '%', label: 'less footer height, with the same links' },
          { value: 35, suffix: '%', label: 'shorter Hire page, with one clear next step' },
          { value: 11, suffix: '', label: 'languages, including Yoruba, Hausa, Igbo and Pidgin' },
          { value: 1, suffix: '', label: 'editor for every piece of content in the admin' },
        ],
      },
      {
        type: 'list', numbered: true, asideLabel: 'Trade-off',
        title: 'Key decisions',
        intro: 'What I chose, why, and what it cost.',
        items: [
          {
            title: 'A split portrait instead of a photo and a job title',
            body: 'A photo and a job title look like every portfolio. A split image says "designer who builds" at a glance.',
            aside: 'More motion to handle: a tap toggle on phones, a still version for reduced motion.',
          },
          {
            title: 'An honest 80/20 instead of "full-stack"',
            body: 'I design far more than I code, and About says so. No "React and TypeScript" claim I can\'t back up.',
            aside: 'A smaller claim, but one that survives an interview.',
          },
          {
            title: 'Contact merged into Hire',
            body: 'Two pages did one job. Contact links now open the form on Hire, and old links still work.',
            aside: 'A longer page, so I cut the repeated sections. Still 35% shorter.',
          },
          {
            title: 'My own admin, with an on/off switch on everything',
            body: 'Content lives in my admin, not in code, and anything can be switched off while I rework it.',
            aside: 'More to build first: roles, an editor, uploads, two-step sign-in, security rules.',
          },
          {
            title: 'Eleven languages, including Yoruba, Hausa, Igbo and Pidgin',
            body: "Speaking a visitor's language shows I think about who's on the other side of the screen.",
            aside: 'Every copy change is eleven changes.',
          },
        ],
      },
      {
        type: 'feature',
        title: 'The studio behind the site',
        intro: 'Hard to change means stale, so the site has its own admin.',
        items: [
          { title: 'Change it in minutes', body: 'A typo, a new CV or a case study is a form, not a code change.' },
          { title: "Switch off, don't delete", body: 'Hide anything while I rework it. Visitors never see a half-finished page.' },
          { title: 'Locked down', body: 'Only my account can publish, and signing in needs an authenticator code.' },
        ],
        image: pAdminOverview,
        imageAlt: 'The admin overview: published, draft and scheduled counts, shortcuts to create content, and recent activity (email blurred)',
        zoomImage: pAdmin,
        caption: 'The overview, email blurred. Tap to see the on/off switches.',
      },
      {
        type: 'steps', tone: 'muted',
        title: 'How I built it: Lovable, then Claude',
        intro: 'I make the design calls; Claude does most of the building and checking.',
        items: [
          { title: 'Built in Lovable', body: 'First pages, database and AI assistant. It got me live fast.' },
          { title: 'Moved to Claude', body: 'Credits ran out, so the code moved to GitHub. I brief Claude in plain words and screenshots.' },
          { title: 'Checked before I see it', body: 'Every change is tested in a real browser at four widths, light and dark.' },
          { title: 'I review and ship', body: 'I review each update, push it to GitHub, then publish from Lovable.' },
        ],
        columns: [
          {
            title: 'What I did',
            items: [
              'Set the direction and the honest 80/20',
              'Chose the hero and the type, spacing and colour rules',
              'Spotted problems in use and decided what to cut',
            ],
          },
          {
            title: 'What Claude did',
            items: [
              'Wrote most of the code, from the footer to the on/off switches',
              'Translated copy into 11 languages and fixed security issues',
              'Tested every change at 1440, 768, 375 and 320px',
            ],
          },
        ],
      },
      {
        type: 'bullets', placement: 'afterFrames',
        title: "What's next",
        items: [
          'Measure which case studies recruiters open, and where they leave.',
          'Add testimonials from real collaborators.',
          'Grow the building side past 20%.',
        ],
      },
    ],
    next: { title: 'UpTime CMMS', route: '/projects/uptime', blurb: 'Asset management with complex maintenance workflows and dashboards.' },
  },
};

/* ───────────────────────── Leafie ───────────────────────── */
// "Leafie" is a working name; the page address stays /projects/fragrance.
const LEAFIE_PROTOTYPE = 'https://www.figma.com/proto/ajsn9pYWQaKwRDl1MOQRO9?node-id=52-753&starting-point-node-id=52%3A753';
const leafieFrames = [
  { src: fCover, alt: 'Leafie, a fragrance shopping app: the product, home and checkout screens', label: 'Cover' },
  { src: fFlow, video: fFlowVideo, alt: 'The four screens in order, each scrolling: browse, choose, check out, paid', label: 'Four screens to a paid order' },
  { src: fProduct, video: fProductVideo, alt: 'Product page scrolling while a scent and a size are chosen, next to the chip states', label: 'Pick a scent and a size' },
  { src: fCheckout, video: fCheckoutVideo, alt: 'Checkout scrolling down to the full total, next to the payment success screen', label: 'Everything on one page' },
  { src: fSystem, alt: 'Colours, type and the tab bar states', label: 'A small system' },
];

export const LEAFIE_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'fragrance',
  title: 'Leafie',
  lead: 'A fragrance shopping app: four screens from browsing scents to a paid order.',
  excerpt: 'Four screens from browsing scents to a paid order',
  tags: ['Mobile', 'E-commerce', 'Figma'],
  seoTitle: 'Leafie — Fragrance Shopping App by Qomardeen Tijani',
  seoDescription: 'Leafie: a four-screen mobile shopping flow for a fragrance store, designed in Figma. Browse, choose, check out, paid.',
  card: fCard,
  cardAlt: 'Leafie, a fragrance shopping app',
  body: {
    kind: 'other',
    badge: 'Mobile app',
    cardTitle: 'Leafie — Fragrance Shopping App',
    cardNote: 'One job per screen, one selected look, every cost shown before paying',
    role: 'Product Designer (UI)',
    scope: 'Shopping flow, 4 screens',
    platform: 'Mobile app (iOS)',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Product Designer (UI)' },
      { labelKey: 'scope', label: 'Scope', value: 'Shopping flow, 4 screens' },
      { labelKey: 'platform', label: 'Platform', value: 'Mobile app (iOS)' },
      { label: 'Tools', value: 'Figma' },
    ],
    behanceUrl: LEAFIE_PROTOTYPE,
    liveLabel: 'Try the prototype',
    sections: [
      {
        subtitle: 'The brief',
        title: 'From browsing to paid in four screens',
        description: 'Find a scent, choose it, pay: four screens, one job each, so the next step is always clear.',
        image: fFlow, video: fFlowVideo, imageAlt: leafieFrames[1].alt,
      },
      {
        subtitle: 'Choosing',
        title: 'The bottle first, the choices second',
        description: 'A big photo up top, scent and size as simple chips, and Add To Cart within thumb reach.',
        image: fProduct, video: fProductVideo, imageAlt: leafieFrames[2].alt,
      },
      {
        subtitle: 'Paying',
        title: 'No surprises at checkout',
        description: 'Everything on one page, with tax and shipping shown before the total. Track Order answers "what now?".',
        image: fCheckout, video: fCheckoutVideo, imageAlt: leafieFrames[3].alt,
      },
    ],
    prototype: {
      title: 'The prototype, tap by tap',
      description: 'Every Figma link, in order. Unlinked buttons are tapped too, to show where the prototype ends.',
      url: LEAFIE_PROTOTYPE,
      buttonLabel: 'Try it yourself in Figma',
      video: fProtoVideo,
      poster: fProtoPoster,
    },
    gallery: leafieFrames,
    framesBlurb: 'Every screen from the Figma file. Tap one to view it full screen.',
    next: { title: 'WalPay', route: '/projects/walpay', blurb: 'A larger mobile project: a digital wallet with trust-building flows.' },
  },
};

/* ───────────────────────── Unwind ───────────────────────── */
// Made in Figma for an AltSchool Africa product design assignment (third semester, month 2, week 1).
// "Unwind" is a working name; the page address stays /projects/wellness.
const UNWIND_PROTOTYPE = 'https://www.figma.com/proto/xFT0ynq0VdlT2DLoQJFJIh?node-id=36-509&starting-point-node-id=36%3A509';
const unwindFrames = [
  { src: wCover, alt: 'Unwind, a mood and mindfulness app: the Home screen inside breathing rings, the five moods around it, with the progress and achievement cards floating free', label: 'Cover' },
  { src: wFlow, video: wFlowVideo, alt: 'The four screens in order: check in, pick a session, follow the steps, done', label: 'From check-in to done' },
  { src: wCheckin, video: wCheckinVideo, alt: 'Home screen picking a mood, adding a note and logging it, next to the mood and note field states', label: 'How are you feeling?' },
  { src: wSteps, video: wStepsVideo, alt: 'Exercise steps ticking off one by one, next to the session complete screen', label: 'One step at a time' },
  { src: wSystem, alt: 'Colours, Quicksand type, the tab bar states and the mood picker', label: 'A calm little system' },
];

export const UNWIND_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'wellness',
  title: 'Unwind',
  lead: 'A mood and mindfulness app: check in, get a fitting session, follow it step by step.',
  excerpt: 'Four screens from a mood check-in to a finished session',
  tags: ['Mobile', 'Wellness', 'Figma'],
  seoTitle: 'Unwind — Mood & Mindfulness App by Qomardeen Tijani',
  seoDescription: 'Unwind: a four-screen mood and mindfulness app designed in Figma. Check in, pick a session, follow the steps, done.',
  card: wCard,
  cardAlt: 'Unwind, a mood and mindfulness app',
  body: {
    kind: 'other',
    badge: 'Mobile app',
    cardTitle: 'Unwind — Mood & Mindfulness App',
    cardNote: 'A mood in one tap, steps that open in order, a clear ending',
    role: 'Product Designer (UI)',
    scope: 'Check-in to session, 4 screens',
    platform: 'Mobile app (iOS)',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Product Designer (UI)' },
      { labelKey: 'scope', label: 'Scope', value: 'Check-in to session, 4 screens' },
      { labelKey: 'platform', label: 'Platform', value: 'Mobile app (iOS)' },
      { label: 'Tools', value: 'Figma' },
      { label: 'Made for', value: 'AltSchool Africa assignment' },
    ],
    behanceUrl: UNWIND_PROTOTYPE,
    liveLabel: 'Try the prototype',
    sections: [
      {
        subtitle: 'The brief',
        title: 'From a check-in to a finished session',
        description: 'An AltSchool assignment: say how you feel, get a session, follow it. Four screens, one job each.',
        image: wFlow, video: wFlowVideo, imageAlt: unwindFrames[1].alt,
      },
      {
        subtitle: 'Checking in',
        title: 'A mood in one tap',
        description: 'Five moods, one clear selected state. The note is optional, and Log Mood leads straight to a workout.',
        image: wCheckin, video: wCheckinVideo, imageAlt: unwindFrames[2].alt,
      },
      {
        subtitle: 'The session',
        title: 'Steps that open in order',
        description: 'Only the current step is open. Done steps turn green, later ones stay locked, and a bar tracks progress.',
        image: wSteps, video: wStepsVideo, imageAlt: unwindFrames[3].alt,
      },
    ],
    prototype: {
      title: 'The prototype, tap by tap',
      description: 'Every Figma link, in order. The motion is my proposal for the real app: springy moods, pressable buttons, breathing illustrations.',
      url: UNWIND_PROTOTYPE,
      buttonLabel: 'Try it yourself in Figma',
      video: wProtoVideo,
      poster: wProtoPoster,
    },
    gallery: unwindFrames,
    framesBlurb: 'Every screen from the Figma file. Tap one to view it full screen.',
    next: { title: 'Leafie', route: '/projects/fragrance', blurb: 'Another short mobile flow: a fragrance shopping app, from browsing to a paid order.' },
  },
};


/* ───────────────────────── WalPay ───────────────────────── */
// Client work on contract, Dec 2025 – Sep 2026 (from Qomardeen's CV). Not involved after launch, so no usage figures.
// The Figma file was first branded KaExchange; screens and counts come from that file (Dec 2026).
// The 42 extra states were added to the file in Dec 2026, after the contract, with Claude; the page says so.
// This entry backs the new page at /projects/walpay-wallet. The old page at /projects/walpay stays as it was.
const WALPAY_BEHANCE = 'https://www.behance.net/gallery/242927925/WalPay-UI-UX-Case-Study';
const walpayFrames = [
  { src: wpCover, alt: 'WalPay case study cover', label: 'Cover' },
  { src: wpFlow, alt: 'User flow: onboarding, login or sign up, then home, with send money running through choose recipient, the converter, a summary, biometric security, and failed or successful', label: 'User flow' },
  { src: wpOnboarding, alt: 'Sign-up screens: phone number, basic information that must match your ID, a password with live rules, and the international account intro listing USD, CAD, GBP, EUR and naira', label: 'Sign up' },
  { src: wpKyc, alt: 'Identity check screens: setup checklist, check your email, BVN, camera access, ID upload, face processing, review in progress and verified', label: 'Identity check' },
  { src: wpSendWallet, alt: 'Send money: recipient, amount with the live rate, PIN and transfer in progress. Wallet: total balance across currencies, funding methods, pound account details and transactions', label: 'Send money and wallet' },
  { src: wpProfile, alt: 'Profile and settings screens', label: 'Profile and settings' },
  { src: wpStyle, alt: 'Style guide: colours and type', label: 'Style guide' },
  { src: wpWebsite, alt: 'The WalPay marketing website', label: 'Website' },
];

export const WALPAY_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'walpay-wallet',
  title: 'WalPay',
  lead: 'People in the UK, US and Canada send money to family in Africa. WalPay keeps every currency they hold in one wallet, so they send it as it is or convert it when they choose. I designed the app and its website on contract.',
  excerpt: 'A multi-currency wallet for people in the UK, US and Canada sending money to family in Africa.',
  tags: ['Product Design', 'Fintech', 'Mobile App'],
  seoTitle: 'WalPay: a multi-currency wallet for sending money home, by Qomardeen Tijani',
  seoDescription: 'WalPay is a money transfer app for people in the UK, US and Canada sending money to family in Africa. Qomardeen Tijani designed its multi-currency wallet, sign-up, identity check and send money flows on contract.',
  card: wpCard,
  cardAlt: 'WalPay: Pounds stay pounds. The wallet, send money and identity review screens',
  body: {
    kind: 'full',
    badge: 'Client work',
    cardTitle: 'WalPay: a multi-currency wallet for sending money home',
    cardNote: 'Money stays in the currency it arrived in, both amounts and the rate on one screen, pending always says pending',
    role: 'Product Designer (contract)',
    platform: 'iOS app and marketing website',
    timeline: 'Dec 2025 – Sep 2026',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Product Designer (contract)' },
      { labelKey: 'timeline', label: 'Timeline', value: 'Dec 2025 – Sep 2026' },
      { labelKey: 'platform', label: 'Platform', value: 'iOS app and marketing website' },
      { label: 'Tools', value: 'Figma' },
    ],
    behanceUrl: WALPAY_BEHANCE,
    liveLabel: 'View on Behance',
    sections: [
      {
        subtitle: 'The brief',
        title: 'Keep the money in the currency it arrived in',
        description:
          'Many transfer apps turn every payment into naira or dollars. WalPay holds pounds, US and Canadian dollars, euros and naira side by side. You send from the balance you have, or convert only when you choose to. A pound balance even comes with its own UK account details for receiving money.',
        image: wpStoryWallet,
        imageAlt: 'Wallet screen with a total balance across 3 currencies, next to pound account details with rules for who can pay in',
      },
      {
        subtitle: 'Sending',
        title: 'See what arrives before you pay',
        description:
          'You send and Receiver gets sit on one screen with the rate between them, so there is no separate converter step. A PIN or Face ID confirms it, and the next screen says the transfer is in progress until it is done.',
        image: wpStorySend,
        imageAlt: 'Send money with pounds in and naira out and the rate between them, the PIN pad, and Transfer in progress',
      },
      {
        subtitle: 'Identity check',
        title: 'A checklist, not a wall of forms',
        description:
          'You get into the app first, then a checklist shows what is done and what is still pending: email, address, BVN and a face check. Each screen says why it is needed, and the BVN screen even says how to find a forgotten number.',
        image: wpStoryVerify,
        imageAlt: 'Complete your setup checklist, check your email, enter your BVN, and allow camera access',
      },
    ],
    gallery: walpayFrames,
    framesBlurb: 'Screens from the Figma file, first made for my Behance case study. Tap one to view it full screen.',
    blocks: [
      {
        type: 'list', numbered: true, asideLabel: 'Trade-off',
        title: 'Key decisions',
        intro: 'What I chose, why, and what it costs.',
        items: [
          {
            title: 'Hold each currency as it is',
            body: 'Pounds stay pounds until you decide otherwise. You can send in the same currency or convert to another one the app lists.',
            aside: 'Several balances on one screen, so a total in the currency you pick sits on top.',
          },
          {
            title: 'Both amounts and the rate on one screen',
            body: 'You send and Receiver gets sit together, so you see what the recipient will get before you press Continue.',
            aside: 'Two inputs and a rate make the screen busier, so everything else on it stays plain.',
          },
          {
            title: 'Pending says pending',
            body: 'A transfer shows as in progress, with a promise to notify you. Identity review says it usually takes seconds but can take up to 24 hours.',
            aside: 'People sometimes wait on a screen that admits the job is not done yet.',
          },
          {
            title: 'Names must match the ID',
            body: 'Sign-up asks for your full legal name exactly as it is on your ID, and pound account details say the sender name must match too.',
            aside: 'More care asked of people at the start, to avoid rejected checks and returned payments later.',
          },
          {
            title: 'Let people in, then verify',
            body: 'The account opens straight after sign-up. A setup checklist then walks through each identity step one at a time.',
            aside: 'The app has to show clearly what still needs doing before money can move.',
          },
        ],
      },
      {
        type: 'steps', tone: 'muted',
        title: 'My part',
        intro: 'I worked on WalPay from December 2025 to September 2026, then handed the files to the client. I was not involved after launch, so I have no usage numbers to share.',
        items: [
          { title: 'Research', body: 'Who sends money home from the UK, US and Canada, and what gets in their way.' },
          { title: 'Flows', body: 'Onboarding, the identity check, the wallet, and sending, adding and converting money.' },
          { title: 'Design', body: 'High-fidelity app screens in Figma, a design system, and a marketing site for desktop, tablet and phone.' },
          { title: 'Handoff', body: 'Interactive Figma prototypes and the final design files, handed to the client.' },
        ],
      },
      {
        type: 'stats', tone: 'muted',
        title: 'The design system, by the numbers',
        intro: 'Counted in the Figma file.',
        items: [
          { value: 5, suffix: '', label: 'currencies: pounds, dollars, Canadian dollars, euros and naira' },
          { value: 82, suffix: '', label: 'colour variables, from purple and mint scales to semantic colours' },
          { value: 19, suffix: '', label: 'text styles in Poppins and Inter' },
          { value: 3, suffix: '', label: 'website sizes: desktop, tablet and phone' },
        ],
      },
      {
        type: 'feature',
        title: 'Going back for the missing states',
        intro: 'In December 2026, after the contract, I went back through the file for the moments when things go wrong. With Claude, I added 42 error, empty and edge screens, built from the same components.',
        items: [
          { title: 'Sending money', body: 'A failed transfer, a wrong or locked PIN, a recipient that cannot be found, amounts over the limit or under the minimum, and a rate that changed before you confirmed.' },
          { title: 'Adding money', body: 'A declined card, an expired card and a failed Apple Pay payment.' },
          { title: 'Signing in and up', body: 'A wrong password or code, a code that expired, a locked account and how to recover it, a number already in use, and a session that timed out.' },
          { title: 'Identity and the rest', body: 'Failed identity checks, withdrawing to a bank, a filter with no results, an empty statement, no connection and a server error.' },
        ],
      },
    ],
    next: { title: 'This portfolio', route: '/projects/portfolio', blurb: 'How I designed and built the site you are on.' },
  },
};

/* ───────────────────────── Trakam ───────────────────────── */
// Screens and figures come from the Trakam Figma file (Light and Dark pages, design system frame).
// What the app does, how it was built and what was learned are in Qomardeen's own words (Dec 2026).
// Everything works in the live app except choosing the cash reminder interval. Counts in "By the numbers" come from the file.
const TRAKAM_LIVE = 'https://trakam.slimwing.workers.dev/';
const trakamFrames = [
  { src: tCover, video: tCoverVideo, alt: 'Trakam, a spending tracker: the Home screen in dark mode scrolling from what is left to spend this month down to recent payments, next to the Budgets screen in light mode', label: 'Trakam in light and dark' },
  { src: tFlow, video: tFlowVideo, alt: 'Four screens in order, each scrolling: a notification that 2 payments need a category, choosing a category, the budget pace bar, and setting up cash tracking', label: 'Four jobs, one screen each' },
  { src: tCategorise, video: tCategoriseVideo, alt: 'The Activity list scrolling to a payment marked Needs a category, a tap on Eating out in the category picker, and the payment detail that says changing the category never changes your total', label: 'A payment comes in, the app asks once' },
  { src: tBudget, video: tBudgetVideo, alt: 'Home with the amount left and the daily average, Budgets scrolling past the 20-cell pace bar and its ringed cell, and Insights scrolling down a day-by-day colour strip', label: 'Where will the month end?' },
  { src: tCash, video: tCashVideo, alt: 'The cash intro, then ₦7,500 typed in as the cash left, with cash setup showing ₦30,000 taken out and ₦22,500 worked out as spent', label: 'Cash counts too' },
  { src: tThemes, video: tThemesVideo, alt: 'Home and Budgets screens scrolling side by side in light mode and dark mode', label: 'Light and dark, same screens' },
  { src: tSystem, alt: 'The design system: twelve category colours in light and dark, status colours, Plus Jakarta Sans type, and counts of colour tokens, screens, and spacing and radius steps', label: 'A colour for every category' },
];

export const TRAKAM_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'trakam',
  title: 'Trakam',
  lead: 'Bank alerts pile up in your inbox, and cash leaves no record. Trakam turns both into one monthly budget. I designed it and directed AI tools to ship it as a live web app.',
  excerpt: 'Turns bank alert emails and cash into one monthly budget. A live web app I designed and shipped.',
  tags: ['Product Design', 'Fintech', 'Live Web App'],
  seoTitle: 'Trakam: a spending tracker, designed and shipped by Qomardeen Tijani',
  seoDescription: 'Trakam reads debit alerts from your email, asks you to categorise each payment, projects where your monthly budget will end, and reminds you to log cash. Designed by Qomardeen Tijani and shipped as a live web app with AI tools.',
  card: tCard,
  cardAlt: 'Trakam, a spending tracker: the Home screen in dark mode and the Budgets screen in light mode',
  body: {
    kind: 'full',
    badge: 'Designed & built',
    cardTitle: 'Trakam: a live spending tracker',
    cardNote: 'No bank login, one tap to sort each payment, and a budget you read like a water tank',
    role: 'Solo designer, directed the AI build',
    platform: 'Web app, iOS and Android',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Solo designer, directed the AI build' },
      { labelKey: 'platform', label: 'Platform', value: 'Web app, iOS and Android' },
      { label: 'Status', value: 'Live. One setting still to build' },
      { label: 'Tools', value: 'Figma, Claude Design, Claude Code' },
    ],
    behanceUrl: TRAKAM_LIVE,
    liveLabel: 'Open the live app',
    sections: [
      {
        subtitle: 'The problem',
        title: 'Your bank emails every debit. Nobody adds it up.',
        description:
          'Debit alerts land in your inbox one at a time, and cash leaves no record at all. I saw it in my own spending and heard it from friends. So Trakam reads the alerts for you, asks about the cash, and shows one picture of the month.',
        image: tFlow, video: tFlowVideo,
        imageAlt: trakamFrames[1].alt,
      },
      {
        subtitle: 'Card spending',
        title: 'A payment comes in, the app asks once',
        description:
          'When a debit alert reaches your connected email, Trakam prompts you to pick a category. Until you do, the payment waits as "Needs a category", so nothing is guessed. Changing a category never changes your total.',
        image: tCategorise, video: tCategoriseVideo,
        imageAlt: trakamFrames[2].alt,
      },
      {
        subtitle: 'Pace',
        title: 'See where the month will end, before it does',
        description:
          'Set a monthly budget. Trakam adds up toward it and shows your daily average. On Budgets, the whole-month card is a tank: the water is the money left, a yellow band shows spending that ran ahead of the month, and the tank turns red if you go over.',
        image: tBudget, video: tBudgetVideo,
        imageAlt: trakamFrames[3].alt,
        metrics: [
          { label: 'States the card can show', value: '9' },
          { label: 'Seconds before the water settles', value: '~6' },
        ],
      },
    ],
    prototype: {
      title: 'The app, tap by tap',
      description: 'Sort a payment, check the pace, count your cash and switch to light mode, in one take. It is made from the Figma screens with sample amounts, and every step works in the live app.',
      url: TRAKAM_LIVE,
      buttonLabel: 'Open the live app',
      video: tWalkVideo,
      poster: tWalkPoster,
    },
    gallery: trakamFrames,
    framesBlurb: 'Every clip is made from screens in the Figma file, and the naira amounts are sample data. The last image opens full screen.',
    blocks: [
      {
        type: 'feature',
        title: 'Cash counts too',
        intro: 'Log a cash withdrawal and Trakam sends a reminder to your phone. It asks how much is left and what you spent it on, so cash lands in the same budget. Choosing how often it asks is designed but not built yet.',
        items: [
          { title: 'You count, it does the maths', body: 'Take out ₦30,000, count ₦7,500 later, and ₦22,500 is recorded as spent.' },
          { title: 'A withdrawal is not spending', body: 'Only the cash that is gone counts toward your budget.' },
          { title: 'Nothing is assumed', body: 'Miss a count and your balance stays as it was. Cash is marked as reported by you.' },
        ],
        image: tCash,
        video: tCashVideo,
        imageAlt: trakamFrames[4].alt,
        caption: 'Cash setup and the cash screen, with sample amounts.',
      },
      {
        type: 'list', numbered: true, asideLabel: 'Trade-off',
        title: 'Key decisions',
        intro: 'What I chose, why, and what it costs.',
        items: [
          {
            title: 'Read the alerts banks already send, not a bank login',
            body: 'Card spending comes from the debit alert emails in your connected inbox. No bank password needed.',
            aside: 'It only sees banks that send email alerts.',
          },
          {
            title: 'Ask, never guess, the category',
            body: 'A new payment waits as "Needs a category" until you pick one, so every total is one you agreed with.',
            aside: 'One tap of work for every payment.',
          },
          {
            title: 'Work out cash spending, never ask you to type it',
            body: 'You report what is left, and the app subtracts. A withdrawal on its own is never counted as spending.',
            aside: 'Cash figures are only as good as your counts, so the app labels them "reported by you".',
          },
          {
            title: 'A tank instead of a chart',
            body: 'The whole-month card fills like a tank: the water is the money left, drawn to scale. Spending that ran ahead of the month shows as a yellow band, and going over turns the tank red.',
            aside: 'Moving water can pull the eye, so it settles after a few seconds and stays still with Reduce Motion on.',
          },
          {
            title: 'Category colours are for data only',
            body: 'Each category has its own colour in charts and lists, but never on a button, so colour always means a category.',
            aside: 'Twelve category colours to keep distinct in both light and dark.',
          },
        ],
      },
      {
        type: 'steps', tone: 'muted',
        title: 'How I shipped it: I set the direction, AI tools wrote the code',
        intro: 'I made every design and product call. Claude Code wrote the frontend and backend. Everything in this case study works in the live app, except choosing how often the cash reminder asks.',
        items: [
          { title: 'Research', body: 'I started from my own spending and conversations with friends. ChatGPT helped me read the market and the people Trakam is for.' },
          { title: 'Design', body: 'I made the screens, logo and onboarding in Figma and Claude Design, side by side.' },
          { title: 'Build', body: 'I directed Claude Code, which wrote the frontend and backend. Render and Supabase host it, and Resend handles the email.' },
          { title: 'Test', body: 'I tested the app as it grew. Testing is what kept the build moving.' },
        ],
        columns: [
          {
            title: 'What I did',
            items: [
              'Defined the problem from my own spending and talks with friends',
              'Designed every screen, the logo and onboarding, in Figma and Claude Design',
              'Made the product calls in Key decisions',
              'Directed the build and tested it as it grew',
            ],
          },
          {
            title: 'What the AI tools and services did',
            items: [
              'ChatGPT: helped with market and user research',
              'Claude Code: wrote the frontend and backend',
              'Render and Supabase: hosting',
              'Resend: email',
            ],
          },
        ],
      },
      {
        type: 'stats', tone: 'muted',
        title: 'The design system, by the numbers',
        intro: 'Counted in the Figma file.',
        items: [
          { value: 41, suffix: '', label: 'screens, each in light and dark' },
          { value: 44, suffix: '', label: 'colour tokens per theme, with the same names in both' },
          { value: 12, suffix: '', label: 'category colours, used for data only' },
          { value: 11, suffix: '', label: 'spacing steps, plus 7 radius steps' },
        ],
      },
      {
        type: 'bullets', placement: 'afterFrames',
        title: 'What shipping taught me',
        items: [
          'Shipping a working product is a different game from design alone. There are many moving parts.',
          'I now understand how the backend fits together: email forwarding, webhooks, and hosting an API on Render.',
          'Testing is what lets you keep building without breaking what already works.',
          'Taking it to full production needs a team.',
        ],
      },
      {
        type: 'bullets', placement: 'afterFrames',
        title: "What's next",
        items: [
          'Build the setting that lets you choose how often the cash reminder asks. It is already designed.',
        ],
      },
    ],
    next: { title: 'UpTime CMMS', route: '/projects/uptime', blurb: 'Asset management with complex maintenance workflows and dashboards.' },
  },
};

export const BUILT_IN_CASE_STUDIES = [PORTFOLIO_CASE_STUDY, TRAKAM_CASE_STUDY, WALPAY_CASE_STUDY, LEAFIE_CASE_STUDY, UNWIND_CASE_STUDY];
