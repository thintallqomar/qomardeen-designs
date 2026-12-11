import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { SITE_ORIGIN, SITE_LANGS } from './src/config/site';

/**
 * Build step for search engines and link previews.
 *
 * The site renders in the browser, so every URL used to send the same empty page with the home title.
 * Google runs the scripts later; Bing, LinkedIn, X and AI crawlers mostly do not. After the build, this writes
 * one real HTML file per main page and language (dist/<lang>/<page>.html) with that page's own title,
 * description, canonical link, language alternates and a short readable summary. The app then starts as before
 * and replaces the summary with the full page.
 *
 * It also writes sitemap.xml, robots.txt and llms.txt from SITE_ORIGIN (src/config/site.ts), so moving to a
 * new domain is a one-line change there.
 */

const DEFAULT_ORIGIN = 'https://qomardeentijani.lovable.app';
const RTL = new Set(['ar']);

type Locale = {
  seo: Record<string, { title: string; description: string }>;
  nav: Record<string, string>;
  aboutIntro?: { lead?: string };
  hire?: { intro?: string };
};

/** Pages that get their own pre-built HTML. `seo` is the key in the locale files' "seo" block. */
const PAGES: { path: string; seo?: string; title?: string; description?: string; changefreq: string; priority: string; extra?: (l: Locale) => string | undefined }[] = [
  { path: '', seo: 'home', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', seo: 'about', changefreq: 'monthly', priority: '0.8', extra: l => l.aboutIntro?.lead },
  { path: '/projects', seo: 'projects', changefreq: 'monthly', priority: '0.9' },
  { path: '/hire', seo: 'hire', changefreq: 'monthly', priority: '0.9', extra: l => l.hire?.intro },
  { path: '/projects/walpay', title: 'WalPay — Fintech UI/UX Case Study by Qomardeen Tijani', description: 'How I designed WalPay, a digital wallet and currency exchange app for cross-border transfers.', changefreq: 'monthly', priority: '0.8' },
  { path: '/projects/uptime', title: 'UpTime CMMS — UI/UX Case Study by Qomardeen Tijani', description: 'How I designed UpTime, a maintenance and equipment tracking web app for asset-heavy teams.', changefreq: 'monthly', priority: '0.8' },
  { path: '/projects/portfolio', title: 'This Portfolio — Case Study by Qomardeen Tijani', description: 'How this portfolio was designed and built: decisions, trade-offs and measured results.', changefreq: 'monthly', priority: '0.7' },
  { path: '/projects/trakam', title: 'Trakam — Spending Tracker, Designed and Built by Qomardeen Tijani', description: 'Trakam: a spending tracker that turns bank alert emails into records you categorise, tracks a monthly budget and its pace, and counts the cash you take out.', changefreq: 'monthly', priority: '0.7' },
  { path: '/projects/walpay-wallet', title: 'WalPay: a multi-currency wallet for sending money home, by Qomardeen Tijani', description: 'WalPay is a money transfer app for people in the UK, US and Canada sending money to family in Africa. Qomardeen Tijani designed its multi-currency wallet, sign-up, identity check and send money flows on contract.', changefreq: 'monthly', priority: '0.7' },
  { path: '/architecture', seo: 'architecture', changefreq: 'monthly', priority: '0.6' },
  { path: '/explore', seo: 'explore', changefreq: 'weekly', priority: '0.7' },
  { path: '/explore/articles', seo: 'articles', changefreq: 'weekly', priority: '0.7' },
  { path: '/explore/thinking', seo: 'thinking', changefreq: 'weekly', priority: '0.6' },
  { path: '/explore/architecture', seo: 'exploreArchitecture', changefreq: 'monthly', priority: '0.5' },
  { path: '/explore/resources', seo: 'resources', changefreq: 'monthly', priority: '0.5' },
];

/** Individual articles: listed in the sitemap (their pages load their own text and tags in the browser). */
const ARTICLES = [
  '/explore/articles/the-designer-who-ships',
  '/explore/articles/complex-workflows-simple-screens',
  '/explore/articles/running-a-design-project',
  '/explore/thinking/trust-is-a-design-material',
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function setMeta(html: string, attr: 'name' | 'property', key: string, value: string) {
  const re = new RegExp(`<meta\\s+${attr}="${key.replace(/[.:]/g, '\\$&')}"\\s+content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function alternates(p: string) {
  return [
    ...SITE_LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}/${l}${p}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/en${p}" />`,
  ].join('\n    ');
}

export default function seoPrerender(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'seo-prerender',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); root = c.root; },
    // The address in index.html follows SITE_ORIGIN.
    transformIndexHtml(html) { return html.split(DEFAULT_ORIGIN).join(SITE_ORIGIN); },
    closeBundle() {
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const locales = Object.fromEntries(SITE_LANGS.map(l => [l, JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', `${l}.json`), 'utf8')) as Locale]));
      const en = locales.en;
      let written = 0;

      for (const lang of SITE_LANGS) {
        const loc = locales[lang];
        const nav = { ...en.nav, ...loc.nav };
        for (const page of PAGES) {
          const seo = page.seo ? (loc.seo?.[page.seo] ?? en.seo[page.seo]) : { title: page.title!, description: page.description! };
          const url = `${SITE_ORIGIN}/${lang}${page.path}`;
          let html = template
            .replace(/<html[^>]*>/, `<html lang="${lang}" dir="${RTL.has(lang) ? 'rtl' : 'ltr'}">`)
            .replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`);
          html = setMeta(html, 'name', 'description', seo.description);
          html = setMeta(html, 'property', 'og:title', seo.title);
          html = setMeta(html, 'property', 'og:description', seo.description);
          html = setMeta(html, 'property', 'og:url', url);
          html = setMeta(html, 'property', 'og:locale', lang);
          html = setMeta(html, 'name', 'twitter:title', seo.title);
          html = setMeta(html, 'name', 'twitter:description', seo.description);
          html = html.replace('</head>', `    <link rel="canonical" href="${url}" />\n    ${alternates(page.path)}\n  </head>`);

          // A short readable version of the page for crawlers that do not run scripts. Visually hidden so there is
          // no flash before the app starts; React replaces it with the full page (same content, nothing hidden from people).
          const extra = page.extra?.(loc);
          const links = [['', 'Qomardeen Tijani'], ['/projects', nav.projects], ['/about', nav.about], ['/hire', nav.hire], ['/explore', nav.explore]]
            .map(([p, label]) => `<a href="/${lang}${p}">${esc(label ?? '')}</a>`).join(' ');
          const summary =
            `<div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">` +
            `<nav>${links}</nav><main><h1>${esc(seo.title)}</h1><p>${esc(seo.description)}</p>` +
            (extra ? `<p>${esc(extra)}</p>` : '') + `</main></div>`;
          html = html.replace('<div id="root"></div>', `<div id="root">${summary}</div>`);

          const file = path.join(outDir, lang, `${page.path ? page.path.slice(1) : 'index'}.html`);
          // "/en" itself is en.html; "/en/about" is en/about.html (served for the clean URL by static hosts).
          const target = page.path ? file : path.join(outDir, `${lang}.html`);
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.writeFileSync(target, html);
          written++;
        }
      }

      // Sitemap: every page in every language, with alternates.
      const today = new Date().toISOString().slice(0, 10);
      const entry = (p: string, changefreq: string, priority: string) => [
        '  <url>',
        `    <loc>${SITE_ORIGIN}/en${p}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        ...SITE_LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}/${l}${p}"/>`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/en${p}"/>`,
        '  </url>',
      ].join('\n');
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<!-- Written at build time by seo-prerender.ts. Every page exists in 11 languages; the alternates say which is which. -->',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...PAGES.map(p => entry(p.path, p.changefreq, p.priority)),
        ...ARTICLES.map(p => entry(p, 'monthly', '0.6')),
        '</urlset>',
        '',
      ].join('\n');
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);

      // robots.txt and llms.txt come from public/ and follow SITE_ORIGIN too.
      for (const f of ['robots.txt', 'llms.txt']) {
        const p = path.join(outDir, f);
        if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split(DEFAULT_ORIGIN).join(SITE_ORIGIN));
      }
      this.info?.(`seo-prerender: ${written} pages, sitemap with ${PAGES.length + ARTICLES.length} URLs x ${SITE_LANGS.length} languages`);
    },
  };
}
