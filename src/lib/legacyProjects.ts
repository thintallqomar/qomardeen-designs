import uptimeCover from '@/assets/uptime-cover.webp';
import up01 from '@/assets/uptime/frame-01.webp';
import up02 from '@/assets/uptime/frame-02.webp';
import up03 from '@/assets/uptime/frame-03.webp';
import up04 from '@/assets/uptime/frame-04.webp';
import up05 from '@/assets/uptime/frame-05.webp';
import up06 from '@/assets/uptime/frame-06.webp';
import up07 from '@/assets/uptime/frame-07.webp';
import up08 from '@/assets/uptime/frame-08.webp';
import up09 from '@/assets/uptime/frame-09.webp';
import up10 from '@/assets/uptime/frame-10.webp';
import wp01 from '@/assets/walpay/frame-01.webp';
import wp02 from '@/assets/walpay/frame-02.webp';
import wp03 from '@/assets/walpay/frame-03.webp';
import wp04 from '@/assets/walpay/frame-04.webp';
import wp05 from '@/assets/walpay/frame-05.webp';
import wp06 from '@/assets/walpay/frame-06.webp';
import wp07 from '@/assets/walpay/frame-07.webp';
import wp08 from '@/assets/walpay/frame-08.webp';
import wp09 from '@/assets/walpay/frame-09.webp';
import wp10 from '@/assets/walpay/frame-10.webp';
import wp11 from '@/assets/walpay/frame-11.webp';
import wp12 from '@/assets/walpay/frame-12.webp';
import wp13 from '@/assets/walpay/frame-13.webp';
import { supabase } from '@/integrations/supabase/client';
import { saveContent, estimateReading, type CaseStudyBody } from '@/lib/cms';
import { uploadMedia, uploadVideo } from '@/lib/media';
import type { BuiltInCaseStudy } from '@/content/builtInCaseStudies';

/**
 * The two flagship projects that were originally built as fixed pages through Lovable chat.
 * "Import" copies them into the admin (text + images) so they can be edited like any other
 * case study. Nothing is removed: the original pages stay as a fallback until an imported
 * copy is published.
 */

const ASSETS: Record<string, string> = {
  'uptime/cover': uptimeCover,
  'uptime/01': up01,
  'uptime/02': up02,
  'uptime/03': up03,
  'uptime/04': up04,
  'uptime/05': up05,
  'uptime/06': up06,
  'uptime/07': up07,
  'uptime/08': up08,
  'uptime/09': up09,
  'uptime/10': up10,
  'walpay/01': wp01,
  'walpay/02': wp02,
  'walpay/03': wp03,
  'walpay/04': wp04,
  'walpay/05': wp05,
  'walpay/06': wp06,
  'walpay/07': wp07,
  'walpay/08': wp08,
  'walpay/09': wp09,
  'walpay/10': wp10,
  'walpay/11': wp11,
  'walpay/12': wp12,
  'walpay/13': wp13,
};

interface LegacySection {
  title: string; subtitle: string; description: string; imageKey: string; imageAlt: string;
  metrics?: { label: string; value: string }[];
}
export interface LegacyProject {
  slug: string; title: string; subtitle: string; excerpt: string; tags: string[];
  badge: string; role: string; scope: string; platform: string; timeline?: string; liveUrl: string;
  coverKey: string; coverAlt: string;
  sections: LegacySection[];
  gallery: { key: string; alt: string; label: string }[];
}

export const LEGACY_PROJECTS: LegacyProject[] = [
  {
    slug: 'uptime',
    title: 'UpTime CMMS',
    subtitle: 'A powerful maintenance and equipment tracking tool that reduces downtime through scheduled tasks, offline functionality, and smart reporting.',
    excerpt: 'CMMS platform for asset tracking & maintenance workflows',
    tags: ['UI/UX', 'SaaS', 'Dashboard', 'CMMS'],
    badge: 'UI/UX Case Study', role: 'Product Designer (Contract), UpTime HQ', scope: 'Research to Developer Handoff', platform: 'Web App (SaaS)', timeline: 'Aug 2025 – Jan 2026',
    liveUrl: 'https://www.behance.net/gallery/239892845/UpTime',
    coverKey: 'uptime/cover', coverAlt: 'UpTime CMMS case study cover',
    sections: [
      { title: 'The Problem', subtitle: 'Discovery', imageKey: 'uptime/06', imageAlt: 'Empathy map for Tunde, the field technician persona',
        description: 'Oil and gas field technicians kept maintenance records in notebooks and WhatsApp messages. Where the internet was poor, logs went in late or got lost, tasks were missed and audits meant chasing paper. Our persona, Tunde, maintains pumps and compressors at remote sites, and his need was simple: something that works offline.' },
      { title: 'The Solution', subtitle: 'Design', imageKey: 'uptime/08', imageAlt: 'Team manager dashboard with critical issues',
        description: 'A maintenance web app that works offline and syncs when signal returns. Engineers manage an equipment registry with QR codes, schedule and assign maintenance, and get SMS or WhatsApp reminders, while managers see overdue and critical work on one dashboard. I also designed sign-in, payments, support and the marketing landing page.' },
      { title: 'The Result', subtitle: 'Testing', imageKey: 'uptime/09', imageAlt: 'Equipment registry and task detail screens',
        description: 'I worked with project managers and engineers in an Agile team, from research and wireframes to Figma prototypes and developer handoff. We ran a demo with about five senior engineers during design and development. Their feedback was encouraging, and some of them said they would use the product once it launched.' },
    ],
    gallery: [
      { key: 'uptime/01', alt: 'UpTime Cover - UI/UX Case Study', label: 'Cover' },
      { key: 'uptime/02', alt: 'Product Overview - Frustrations and Solutions', label: 'Product Overview' },
      { key: 'uptime/03', alt: 'Design Approach - Core Features', label: 'Design Approach' },
      { key: 'uptime/04', alt: 'Project Timeline', label: 'Project Timeline' },
      { key: 'uptime/05', alt: 'User Persona', label: 'User Persona' },
      { key: 'uptime/06', alt: 'Empathy Map', label: 'Empathy Map' },
      { key: 'uptime/07', alt: 'Brand Identity', label: 'Brand Identity' },
      { key: 'uptime/08', alt: 'Dashboard Design', label: 'Dashboard' },
      { key: 'uptime/09', alt: 'Equipment Registry & Task Management', label: 'Key Features' },
      { key: 'uptime/10', alt: 'Settings & Integration', label: 'Settings & Integration' }
    ],
  },
  {
    slug: 'walpay',
    title: 'WalPay',
    subtitle: 'A digital wallet and currency exchange platform designed to remove the friction from international finance, enabling instant transfers with institutional-grade rates.',
    excerpt: 'Fintech platform for seamless international transfers',
    tags: ['UX Design', 'UI Design', 'Fintech', 'iOS App'],
    badge: 'UI/UX Case Study', role: 'Product Designer (UI/UX)', scope: 'End-to-End Design', platform: 'iOS App & Website', timeline: '8 Weeks',
    liveUrl: 'https://www.behance.net/gallery/242927925/WalPay-UI-UX-Case-Study',
    coverKey: 'walpay/01', coverAlt: 'WalPay case study cover',
    sections: [
      { title: 'The Challenge', subtitle: 'Discovery', imageKey: 'walpay/03', imageAlt: 'Frustrations and Solutions',
        description: 'Cross-border transfers meant hidden fees, slow processing and no idea where the money was.',
        metrics: [{ label: 'Avg. Transfer Fee', value: '7.5%' }, { label: 'Processing Time', value: '3-5 days' }] },
      { title: 'Understanding Users', subtitle: 'Research', imageKey: 'walpay/05', imageAlt: 'User Persona - Sarah Jenkins',
        description: 'Expatriates and freelancers who send money abroad told us what they need: trust, speed and transparency.' },
      { title: 'Design Language', subtitle: 'Visual System', imageKey: 'walpay/09', imageAlt: 'Style Guide',
        description: 'A fintech product demands trust. We built a design system around clean geometry, a confidence-inspiring blue palette, and typography that balances authority with approachability.' },
      { title: 'Mobile-First Experience', subtitle: 'Final Designs', imageKey: 'walpay/10', imageAlt: 'Onboarding Screens',
        description: 'Built for thumbs. Sending money went from 8 steps to 3, with live rates and instant confirmation.',
        metrics: [{ label: 'Steps Reduced', value: '62%' }, { label: 'Task Success', value: '97%' }] },
    ],
    gallery: [
      { key: 'walpay/01', alt: 'WalPay Cover - UI/UX Case Study', label: 'Cover' },
      { key: 'walpay/02', alt: 'Product Overview - Digital Wallet Platform', label: 'Product Overview' },
      { key: 'walpay/03', alt: 'Frustrations and Solutions', label: 'Frustrations & Solutions' },
      { key: 'walpay/04', alt: 'Design Process - Double Diamond', label: 'Design Process' },
      { key: 'walpay/05', alt: 'User Persona - Sarah Jenkins', label: 'User Persona' },
      { key: 'walpay/06', alt: 'Empathy Mapping', label: 'Empathy Mapping' },
      { key: 'walpay/07', alt: 'User Flow', label: 'User Flow' },
      { key: 'walpay/08', alt: 'Website Design', label: 'Website Design' },
      { key: 'walpay/09', alt: 'Style Guide - Typography & Colors', label: 'Style Guide' },
      { key: 'walpay/10', alt: 'High Fidelity Mobile Designs - Onboarding', label: 'Onboarding Screens' },
      { key: 'walpay/11', alt: 'Send Money & Wallet Transactions', label: 'Send Money & Transactions' },
      { key: 'walpay/12', alt: 'Profile Settings & Preferences', label: 'Profile & Settings' },
      { key: 'walpay/13', alt: 'KYC Verification Flow', label: 'KYC Flow' }
    ],
  },
];

const toFile = async (key: string, name: string) => {
  const res = await fetch(ASSETS[key]);
  if (!res.ok) throw new Error(`Could not read image ${key}`);
  const blob = await res.blob();
  return new File([blob], name, { type: blob.type || 'image/png' });
};

/** Uploads one image into the media library (compressed to WebP) and returns its URL. */
const uploadKey = async (cache: Map<string, string>, key: string, slug: string, alt: string) => {
  const cached = cache.get(key);
  if (cached) return cached;
  const file = await toFile(key, `${slug}-${key.split('/')[1]}.png`);
  const asset = await uploadMedia(file, 'projects', alt);
  cache.set(key, asset.public_url);
  return asset.public_url;
};

export const legacyImageCount = (p: LegacyProject) => new Set([p.coverKey, ...p.sections.map(s => s.imageKey), ...p.gallery.map(g => g.key)]).size;

export async function importLegacyProject(
  p: LegacyProject,
  author: { userId: string | null; email: string | null },
  onStep?: (done: number, total: number) => void,
) {
  // Never overwrite something that already exists with this slug.
  const { data: clash } = await supabase.from('content_items').select('id').eq('type', 'case_study' as never).eq('slug', p.slug).maybeSingle();
  if (clash) return null;

  const total = legacyImageCount(p);
  let done = 0;
  const cache = new Map<string, string>();
  const up = async (key: string, alt: string) => {
    const before = cache.size;
    const url = await uploadKey(cache, key, p.slug, alt);
    if (cache.size > before) onStep?.(++done, total);
    return url;
  };

  const cover = await up(p.coverKey, p.coverAlt);
  const sections: CaseStudyBody['sections'] = [];
  for (const s of p.sections) {
    sections.push({ title: s.title, subtitle: s.subtitle, description: s.description, image: await up(s.imageKey, s.imageAlt), imageAlt: s.imageAlt, metrics: s.metrics });
  }
  const gallery: CaseStudyBody['gallery'] = [];
  for (const g of p.gallery) gallery.push({ src: await up(g.key, g.alt), alt: g.alt, label: g.label });

  const body: CaseStudyBody = {
    kind: 'full', badge: p.badge, role: p.role, scope: p.scope, platform: p.platform, timeline: p.timeline ?? '',
    behanceUrl: p.liveUrl, sections, gallery,
  };
  const reading = estimateReading([p.excerpt, ...p.sections.map(s => `${s.title} ${s.description}`)].join(' '));
  const now = new Date().toISOString();
  return saveContent({
    type: 'case_study', title: p.title, subtitle: p.subtitle, slug: p.slug, excerpt: p.excerpt, tags: p.tags,
    cover_image: cover, cover_image_alt: p.coverAlt, seo_title: null, seo_description: null, resource_url: p.liveUrl,
    status: 'published', visibility: 'public', is_featured: true, publish_date: now, updated_date: now,
    body_json: body, reading_time_minutes: reading.minutes, word_count: reading.words,
    author_id: author.userId, author_name: author.email,
  } as never);
}

/* ── The coded case studies (portfolio, Leafie, Unwind) ──
 * Their content already has the admin's shape (src/content/builtInCaseStudies.ts), so import walks
 * it, uploads every image and video into the media library, and saves the copy with the new links. */

const MEDIA_KEYS = new Set(['image', 'src', 'video', 'poster', 'zoomImage']);
const isLocalAsset = (v: unknown): v is string =>
  typeof v === 'string' && (v.startsWith('/') || v.startsWith('data:') || v.startsWith(location.origin));

const collectMedia = (node: unknown, out: Set<string>) => {
  if (Array.isArray(node)) node.forEach(n => collectMedia(n, out));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (MEDIA_KEYS.has(k) && isLocalAsset(v)) out.add(v);
      else collectMedia(v, out);
    }
  }
};
const replaceMedia = (node: unknown, map: Map<string, string>): unknown => {
  if (Array.isArray(node)) return node.map(n => replaceMedia(n, map));
  if (node && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([k, v]) =>
      [k, MEDIA_KEYS.has(k) && typeof v === 'string' && map.has(v) ? map.get(v) : replaceMedia(v, map)]));
  }
  return node;
};

export const builtInMediaCount = (cs: BuiltInCaseStudy) => {
  const set = new Set<string>([cs.card]);
  collectMedia(cs.body, set);
  return set.size;
};

const fileName = (url: string, slug: string) => {
  const base = url.split('?')[0].split('/').pop() || 'file';
  return `${slug}-${base}`;
};

export async function importBuiltInCaseStudy(
  cs: BuiltInCaseStudy,
  author: { userId: string | null; email: string | null },
  onStep?: (done: number, total: number) => void,
) {
  const { data: clash } = await supabase.from('content_items').select('id').eq('type', 'case_study' as never).eq('slug', cs.slug).maybeSingle();
  if (clash) return null;

  const urls = new Set<string>([cs.card]);
  collectMedia(cs.body, urls);
  const total = urls.size;
  const map = new Map<string, string>();
  let done = 0;
  for (const url of urls) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not read ${url}`);
    const blob = await res.blob();
    const isVideo = /\.(mp4|webm)(\?|$)/i.test(url) || blob.type.startsWith('video/');
    const name = fileName(url, cs.slug);
    const file = new File([blob], name, { type: blob.type || (isVideo ? 'video/mp4' : 'image/webp') });
    const asset = isVideo
      ? await uploadVideo(file, `projects/${cs.slug}`, '')
      : await uploadMedia(file, `projects/${cs.slug}`, '');
    map.set(url, asset.public_url);
    onStep?.(++done, total);
  }

  const body = replaceMedia(cs.body, map) as CaseStudyBody;
  const words = [cs.lead, ...cs.body.sections.map(s => `${s.title} ${s.description}`)].join(' ');
  const reading = estimateReading(words);
  const now = new Date().toISOString();
  return saveContent({
    type: 'case_study', title: cs.title, subtitle: cs.lead, slug: cs.slug, excerpt: cs.excerpt, tags: cs.tags,
    cover_image: map.get(cs.card) ?? null, cover_image_alt: cs.cardAlt,
    seo_title: cs.seoTitle, seo_description: cs.seoDescription, resource_url: body.behanceUrl || null,
    status: 'published', visibility: 'public', is_featured: body.kind !== 'other', publish_date: now, updated_date: now,
    body_json: body, reading_time_minutes: reading.minutes, word_count: reading.words,
    author_id: author.userId, author_name: author.email,
  } as never);
}
