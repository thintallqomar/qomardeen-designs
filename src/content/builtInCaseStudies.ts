/*
 * The case studies that started as coded pages: this portfolio, Trakam, Leafie and Unwind.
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

import tCover from '@/assets/trakam/cover.webp';
import tCard from '@/assets/trakam/card.webp';
import tFlow from '@/assets/trakam/flow.webp';
import tCategorise from '@/assets/trakam/categorise.webp';
import tBudget from '@/assets/trakam/budget.webp';
import tCash from '@/assets/trakam/cash.webp';
import tThemes from '@/assets/trakam/themes.webp';
import tSystem from '@/assets/trakam/system.webp';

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


/* ───────────────────────── Trakam ───────────────────────── */
// Screens and figures come from the Trakam Figma file (Light and Dark pages, design system frame).
// What the app does, how it was built and what was learned are in Qomardeen's own words (Dec 2026).
// Everything works in the live app except choosing the cash reminder interval. Counts in "By the numbers" come from the file.
const TRAKAM_LIVE = 'https://spending-tracker-web.onrender.com/';
const trakamFrames = [
  { src: tCover, alt: 'Trakam, a spending tracker: the Home screen in dark mode showing ₦118,260 left to spend, next to the Budgets screen in light mode', label: 'Cover' },
  { src: tFlow, alt: 'Four screens in order: a notification that 2 payments need a category, choosing a category, the budget pace bar, and setting up cash tracking', label: 'From alert to answer' },
  { src: tCategorise, alt: 'The Activity list with a payment marked Needs a category, the category picker, and the payment detail that says changing the category never changes your total', label: 'Needs a category?' },
  { src: tBudget, alt: 'Home with the amount left and the daily average, Budgets with a 20-cell pace bar and a ringed cell, and Insights with a day-by-day colour strip', label: 'Where will the month end?' },
  { src: tCash, alt: 'The cash intro, cash setup showing ₦30,000 taken out, ₦7,500 counted later and ₦22,500 worked out as spent, and the cash screen asking how much is left now', label: 'Your cash counts too' },
  { src: tThemes, alt: 'Home and Budgets screens side by side in light mode and dark mode', label: 'Light and dark' },
  { src: tSystem, alt: 'The design system: ten category colours in light and dark, status colours, Plus Jakarta Sans type, and counts of tokens and screens', label: 'A colour for every category' },
];

export const TRAKAM_CASE_STUDY: BuiltInCaseStudy = {
  slug: 'trakam',
  title: 'Trakam',
  lead: 'A spending tracker for card and cash: what is left this month, how fast it is going, and where every naira went.',
  excerpt: 'Card and cash spending in one record, with a monthly pace you can read at a glance',
  tags: ['Product Design', 'Fintech', 'Design System'],
  seoTitle: 'Trakam — Spending Tracker, Designed and Built by Qomardeen Tijani',
  seoDescription: 'Trakam: a spending tracker that turns bank alert emails into records you categorise, tracks a monthly budget and its pace, and counts the cash you take out.',
  card: tCard,
  cardAlt: 'Trakam, a spending tracker: the Home screen in dark mode and the Budgets screen in light mode',
  body: {
    kind: 'full',
    badge: 'Designed & built',
    cardTitle: 'Trakam — Spending Tracker',
    cardNote: 'Payments wait for a category, a 20-cell pace bar, cash counted when reminded',
    role: 'Designer & builder (solo)',
    platform: 'Web app for phones, light and dark',
    facts: [
      { labelKey: 'role', label: 'Role', value: 'Designer & builder (solo)' },
      { labelKey: 'platform', label: 'Platform', value: 'Web app for phones, light and dark' },
      { label: 'Designed in', value: 'Figma and Claude Design' },
      { label: 'Built with', value: 'Claude Code · Supabase, Render, Resend' },
    ],
    behanceUrl: TRAKAM_LIVE,
    liveLabel: 'Open the live app',
    sections: [
      {
        subtitle: 'The problem',
        title: 'Card spending lands in your inbox. Cash leaves no trace.',
        description:
          'It started with my own spending and what friends told me about theirs. Debit alerts arrive as emails, one at a time, and cash leaves no record at all. Trakam puts both in one place, with one colour for each category.',
        image: tFlow,
        imageAlt: trakamFrames[1].alt,
      },
      {
        subtitle: 'Sorting',
        title: 'A payment comes in, the app asks once',
        description:
          'Trakam reads debit alerts from your connected email and prompts you to categorise each payment. Until you do, it shows as "Needs a category". Changing the category never changes your total.',
        image: tCategorise,
        imageAlt: trakamFrames[2].alt,
      },
      {
        subtitle: 'Pace',
        title: 'Where will the month end?',
        description:
          'Set a monthly budget and Trakam adds up toward it, shows your daily average, and projects what you will have spent by the end of the month at your current rate. A 20-cell bar, 5% each, rings where a steady month would be today.',
        image: tBudget,
        imageAlt: trakamFrames[3].alt,
      },
    ],
    gallery: trakamFrames,
    framesBlurb: 'Every image is made from screens in the Figma file. Tap one to view it full screen.',
    blocks: [
      {
        type: 'feature',
        title: 'Your cash counts too',
        intro: 'Log a cash withdrawal, and Trakam sends a reminder to your phone asking how much is left and what you spent it on. Choosing how often it asks is designed, and not built yet.',
        items: [
          { title: 'You count, it does the maths', body: 'Take out ₦30,000, count ₦7,500 later, and ₦22,500 is recorded as spent.' },
          { title: 'A withdrawal is not spending', body: 'Only the cash that is gone counts toward your budget.' },
          { title: 'Nothing is assumed', body: 'Miss a count and your balance stays as it was. Cash is marked as reported by you.' },
        ],
        image: tCash,
        imageAlt: trakamFrames[4].alt,
        zoomImage: tCash,
        caption: 'Cash setup and the cash screen. Tap to see it full size.',
      },
      {
        type: 'steps', tone: 'muted',
        title: 'How I built it: design first, then a working app',
        intro: 'Everything in this case study works in the live app, except choosing the cash reminder interval.',
        items: [
          { title: 'Research', body: 'ChatGPT helped me understand the market and the people Trakam is for.' },
          { title: 'Design', body: 'Frames, logo and onboarding, made in Claude Design and Figma side by side.' },
          { title: 'Build', body: 'Claude Code built the frontend and backend, hosted on Render and Supabase.' },
          { title: 'Email and testing', body: 'Resend sends the email. Testing every change kept the build moving.' },
        ],
        columns: [
          {
            title: 'What I did',
            items: [
              'Started from my own spending and talks with friends',
              'Designed the screens, logo and onboarding',
              'Directed the build and tested it as it grew',
            ],
          },
          {
            title: 'What the tools did',
            items: [
              'ChatGPT: market and user research',
              'Claude Design and Figma: frames, logo and onboarding',
              'Claude Code: frontend and backend; Render, Supabase and Resend run them',
            ],
          },
        ],
      },
      {
        type: 'list', numbered: true, asideLabel: 'Trade-off',
        title: 'Key decisions',
        intro: 'What the design does, and what it costs.',
        items: [
          {
            title: 'Ask, never guess, the category',
            body: 'A new payment waits as "Needs a category" until you pick one, so every total is one you agreed with.',
            aside: 'One tap of work for every payment.',
          },
          {
            title: 'No bank login',
            body: 'Card spending comes from the alert emails your bank already sends, and anything read from a receipt waits for you to check it.',
            aside: 'It only sees banks that send email alerts.',
          },
          {
            title: 'Cash spending is worked out, not typed in',
            body: 'You report what is left; the app subtracts. A withdrawal on its own is never counted as spending.',
            aside: 'Cash figures are only as good as your counts, so the app labels them "reported by you".',
          },
          {
            title: 'A pace bar instead of a chart',
            body: 'Twenty cells of 5% each, with a ring where a steady month would be today. Ahead of the ring means slow down.',
            aside: 'It reads in 5% steps, not exact amounts. The figures sit right under it.',
          },
          {
            title: 'Category colours are for data only',
            body: 'Each category has its own colour in charts and lists, but never on a button, so colour always means a category.',
            aside: 'Ten category colours to keep distinct in both light and dark.',
          },
        ],
      },
      {
        type: 'stats', tone: 'muted',
        title: 'By the numbers',
        intro: 'Counted in the Figma file.',
        items: [
          { value: 41, suffix: '', label: 'screens, each in light and dark' },
          { value: 44, suffix: '', label: 'colour tokens per theme, with the same names in both' },
          { value: 12, suffix: '', label: 'category colours, used for data only' },
          { value: 2, suffix: '', label: 'themes, switched without redesigning a screen' },
        ],
      },
      {
        type: 'bullets', placement: 'afterFrames',
        title: 'What I learned',
        items: [
          'Shipping a working product is a different game from design alone: there are many moving parts.',
          'I now understand how a backend works: email forwarding, API hosting on Render, and webhooks.',
          'Testing is what lets you keep building without breaking what already works.',
          'Past a working version, full production needs a team.',
        ],
      },
      {
        type: 'bullets', placement: 'afterFrames',
        title: "What's next",
        items: [
          'Build the setting that lets you choose how often the cash reminder asks.',
        ],
      },
    ],
    next: { title: 'UpTime CMMS', route: '/projects/uptime', blurb: 'Asset management with complex maintenance workflows and dashboards.' },
  },
};

export const BUILT_IN_CASE_STUDIES = [PORTFOLIO_CASE_STUDY, TRAKAM_CASE_STUDY, LEAFIE_CASE_STUDY, UNWIND_CASE_STUDY];
