/**
 * The site's public address, in one place.
 * Used for canonical links, social previews, structured data, the sitemap, robots.txt and llms.txt
 * (the build fills those in from here). When the site moves to its own domain, change this one line.
 */
export const SITE_ORIGIN = 'https://qomardeentijani.lovable.app';

/** The site's languages, in the order used for alternates. English is the default (x-default). */
export const SITE_LANGS = ['en', 'fr', 'es', 'de', 'pt', 'ru', 'ar', 'yo', 'ha', 'ig', 'pcm'] as const;
