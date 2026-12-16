/**
 * The site's public address, in one place.
 * Used for canonical links, social previews, structured data, the sitemap, robots.txt and llms.txt
 * (the build fills those in from here). When the site moves to its own domain, change this one line.
 */
export const SITE_ORIGIN = 'https://qomardeentijani.lovable.app';

/** The site's languages, in the order used for alternates. English is the default (x-default). */
export const SITE_LANGS = ['en', 'fr', 'es', 'de', 'pt', 'ru', 'ar', 'yo', 'ha', 'ig', 'pcm'] as const;

/**
 * Social preview images (1200x630, in public/og) for pages that have their own. Used by PageSEO in the browser and
 * by the build's pre-rendered pages, so a link shared on LinkedIn, X or WhatsApp shows the project, not the site card.
 */
export const PAGE_SOCIAL_IMAGES: Record<string, { src: string; alt: string }> = {
  '/projects/trakam': { src: '/og/trakam.jpg', alt: 'Trakam, a spending tracker: the Home and Budgets screens' },
  '/projects/uptime': { src: '/og/uptime.jpg', alt: 'UpTime CMMS case study: the redesigned dashboard beside the offline task checklist on a phone' },
  '/projects/gtbank': { src: '/og/gtbank.jpg', alt: 'GTBank dashboard redesign: the old home screen beside the redesigned one on GTCO orange' },
  '/projects/westeros-trivia': { src: '/og/westeros-trivia.jpg', alt: 'Westeros Trivia: the signed-in Welcome screen on two iPhones, in the Classic look beside the heraldry look' },
  '/projects/walpay-wallet': { src: '/og/walpay.jpg', alt: 'WalPay: Pounds stay pounds. A multi-currency wallet for sending money home' },
};
