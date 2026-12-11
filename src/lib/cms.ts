import { supabase } from '@/integrations/supabase/client';

export type ContentType = 'article' | 'thinking' | 'architecture' | 'resource' | 'case_study';
export type ContentStatus = 'draft' | 'published' | 'scheduled' | 'archived';
export type ContentVisibility = 'public' | 'unlisted' | 'private';

/**
 * Structured payload for a `case_study` content item, stored in `body_json`.
 * The title/subtitle/cover_image/excerpt/tags live on the content_items row;
 * everything below is case-study specific storytelling data.
 */
export interface CaseStudyMetric {
  label: string;
  value: string;
}
export interface CaseStudySection {
  title: string;
  subtitle?: string;
  description: string;      // plain-text copy (search, reading time, fallback)
  descriptionJson?: unknown; // rich text (Tiptap JSON) — preferred when present
  image: string;
  imageAlt?: string;
  /** Optional short clip played instead of the image (the image becomes its poster). */
  video?: string;
  metrics?: CaseStudyMetric[];
}
export interface CaseStudyFrame {
  src: string;
  alt?: string;
  label?: string;
  /** Optional clip for tall screens or motion; the image is its poster. */
  video?: string;
}
/** A fact in the header row. `labelKey` uses the translated label (role, scope, platform, timeline). */
export interface CaseStudyFact {
  label: string;
  value: string;
  labelKey?: 'role' | 'scope' | 'platform' | 'timeline';
}
/** A clickable prototype, walked through in a video, with a link to try it. */
export interface CaseStudyPrototype {
  title?: string;
  description?: string;
  url?: string;
  buttonLabel?: string;
  video?: string;
  poster?: string;
}
export type BlockPlacement = 'beforeFrames' | 'afterFrames';
interface BlockBase { title: string; intro?: string; placement?: BlockPlacement; tone?: 'plain' | 'muted' }
/** Extra sections a case study can add after its story (results, decisions, how it was built…). */
export type CaseStudyBlock =
  | (BlockBase & { type: 'stats'; items: { value: number; suffix?: string; label: string }[] })
  | (BlockBase & { type: 'list'; numbered?: boolean; asideLabel?: string; items: { title: string; body: string; aside?: string }[] })
  | (BlockBase & { type: 'feature'; items: { title: string; body: string }[]; image?: string; imageAlt?: string; caption?: string; zoomImage?: string; video?: string })
  | (BlockBase & { type: 'steps'; items: { title: string; body: string }[]; columns?: { title: string; items: string[] }[] })
  | (BlockBase & { type: 'bullets'; items: string[] });
export type CaseStudyBlockType = CaseStudyBlock['type'];
export const BLOCK_TYPES: { value: CaseStudyBlockType; label: string; blurb: string }[] = [
  { value: 'stats', label: 'Numbers', blurb: 'Big rolling numbers with a short label each.' },
  { value: 'list', label: 'Numbered list', blurb: 'Title, text and an optional side note per item (e.g. decisions and trade-offs).' },
  { value: 'feature', label: 'Text + image', blurb: 'A heading, short points and one image beside them.' },
  { value: 'steps', label: 'Steps', blurb: 'Numbered steps in a row, plus optional bullet columns underneath.' },
  { value: 'bullets', label: 'Short list', blurb: 'A plain numbered list of one-liners.' },
];
/** 'full' = complete case study; 'other' = redesigns / focused work with just a few frames. */
export type ProjectKind = 'full' | 'other';
export const PROJECT_KINDS: { value: ProjectKind; label: string; blurb: string }[] = [
  { value: 'full', label: 'Full case study', blurb: 'Research, process, story sections and every frame.' },
  { value: 'other', label: 'Other project', blurb: 'Redesigns and focused UI work, often just a couple of frames.' },
];
export const projectKind = (body: unknown): ProjectKind =>
  (body as { kind?: string } | null)?.kind === 'other' ? 'other' : 'full';

export interface CaseStudyBody {
  kind?: ProjectKind;    // which group the project belongs to (defaults to 'full')
  badge?: string;        // e.g. "UI/UX Case Study"
  role?: string;         // e.g. "Product Designer (UI/UX)"
  scope?: string;        // e.g. "End-to-End Design"
  platform?: string;     // e.g. "Web App (SaaS)"
  timeline?: string;     // e.g. "8 Weeks"
  behanceUrl?: string;   // external Behance / live link
  liveLabel?: string;    // button text for the live link (default "View live")
  facts?: CaseStudyFact[];        // header row; when empty, role/scope/platform/timeline are used
  cardTitle?: string;    // title on the Projects card (defaults to the page title)
  cardNote?: string;     // one line on the Projects card (defaults to scope)
  sections: CaseStudySection[];   // story steps (the page shows up to 3)
  gallery: CaseStudyFrame[];      // full-frame gallery
  framesTitle?: string;
  framesBlurb?: string;
  prototype?: CaseStudyPrototype; // optional "tap by tap" section
  blocks?: CaseStudyBlock[];      // optional extra sections
  next?: { title: string; route: string; blurb?: string }; // the "next case study" link
}

export const emptyCaseStudyBody = (): CaseStudyBody => ({
  kind: 'full',
  badge: 'UI/UX Case Study',
  role: '',
  scope: '',
  platform: '',
  timeline: '',
  behanceUrl: '',
  sections: [],
  gallery: [],
});

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  subtitle: string | null;
  slug: string;
  cover_image: string | null;
  featured_image: string | null;
  excerpt: string | null;
  tldr: string | null;
  body_json: unknown;
  body_html: string | null;
  body_markdown: string | null;
  category: string | null;
  tags: string[];
  author_id: string | null;
  author_name: string | null;
  author_avatar: string | null;
  publish_date: string | null;
  updated_date: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_image: string | null;
  cover_image_alt: string | null;
  canonical_url: string | null;
  status: ContentStatus;
  visibility: ContentVisibility;
  is_featured: boolean;
  is_pinned: boolean;
  reading_time_minutes: number;
  word_count: number;
  resource_url: string | null;
  resource_file_type: string | null;
  resource_file_size: number | null;
  legacy_slug: string | null;
  created_at: string;
  updated_at: string;
}

export const CONTENT_TYPES: { value: ContentType; label: string; one: string; path: string; blurb: string }[] = [
  { value: 'case_study', label: 'Case Studies', one: 'Case Study', path: 'case-studies', blurb: 'Product design case studies: a short story, then every frame.' },
  { value: 'article', one: 'Article', label: 'Articles', path: 'articles', blurb: 'Long-form essays on product design, UX and systems.' },
  { value: 'thinking', one: 'Thinking', label: 'Thinking', path: 'thinking', blurb: 'Short opinion pieces, teardowns and design lessons.' },
  { value: 'architecture', one: 'Architecture', label: 'Architecture', path: 'architecture', blurb: 'PRDs, system design, user flows and decision logs.' },
  { value: 'resource', one: 'Resource', label: 'Resources', path: 'resources', blurb: 'Templates, checklists, kits and downloads.' },
];

export const typeToPath = (t: ContentType) =>
  CONTENT_TYPES.find(c => c.value === t)?.path ?? 'articles';

export const pathToType = (p: string): ContentType | undefined =>
  CONTENT_TYPES.find(c => c.path === p)?.value;

/** Words-per-minute reading estimate. */
export const estimateReading = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.round(words / 225)) };
};

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const PUBLISHED = (q: any) =>
  q.eq('status', 'published').eq('visibility', 'public').order('publish_date', { ascending: false });

export async function fetchPublished(type?: ContentType) {
  let q = supabase.from('content_items').select('*');
  // Generated database types can lag a newly added enum value until the next
  // schema sync; the runtime column already accepts every ContentType above.
  if (type) q = q.eq('type', type as 'article' | 'thinking' | 'architecture' | 'resource');
  const { data, error } = await PUBLISHED(q.not('slug', 'like', 'site-setting-%'));
  if (error) throw error;
  return (data ?? []) as unknown as ContentItem[];
}

export async function fetchBySlug(type: ContentType, slug: string) {
  const { data, error } = await supabase
    .from('content_items')
    .select('*')
    .eq('type', type as 'article' | 'thinking' | 'architecture' | 'resource')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as ContentItem) ?? null;
}

export async function fetchAllForAdmin() {
  const { data, error } = await supabase
    .from('content_items')
    .select('*')
    .not('slug', 'like', 'site-setting-%')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as ContentItem[];
}

export async function fetchRelated(sourceContentId?: string, sourceProjectSlug?: string) {
  let q = supabase.from('content_relations').select('target_content_id, sort_order');
  q = sourceContentId ? q.eq('source_content_id', sourceContentId) : q.eq('source_project_slug', sourceProjectSlug ?? '');
  const { data, error } = await q.order('sort_order');
  if (error) throw error;
  const ids = (data ?? []).map(r => r.target_content_id);
  if (!ids.length) return [] as ContentItem[];
  const { data: items, error: e2 } = await supabase
    .from('content_items')
    .select('*')
    .in('id', ids)
    .eq('status', 'published')
    .eq('visibility', 'public');
  if (e2) throw e2;
  return (items ?? []) as unknown as ContentItem[];
}

export async function setRelations(
  targetIds: string[],
  source: { contentId?: string; projectSlug?: string }
) {
  const del = supabase.from('content_relations').delete();
  const { error: delErr } = source.contentId
    ? await del.eq('source_content_id', source.contentId)
    : await del.eq('source_project_slug', source.projectSlug ?? '');
  if (delErr) throw delErr;
  if (!targetIds.length) return;
  const rows = targetIds.map((id, i) => ({
    source_content_id: source.contentId ?? null,
    source_project_slug: source.projectSlug ?? null,
    target_content_id: id,
    sort_order: i,
  }));
  const { error } = await supabase.from('content_relations').insert(rows);
  if (error) throw error;
}

/** Records a security/admin event. Never throws — logging must not break the UI. */
export async function logAudit(event: {
  event_type: string;
  target_table?: string;
  target_id?: string;
  outcome?: 'success' | 'denied' | 'error';
  details?: Record<string, unknown>;
}) {
  try {
    await supabase.functions.invoke('audit-log', { body: event });
  } catch {
    /* swallow */
  }
}
/** Create or update a content item. Returns the saved row. */
export async function saveContent(
  payload: Partial<ContentItem> & { type: ContentType; title: string; slug: string },
  id?: string
) {
  if (id) {
    const { data, error } = await supabase
      .from('content_items')
      .update(payload as never)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as unknown as ContentItem;
  }
  const { data, error } = await supabase
    .from('content_items')
    .insert(payload as never)
    .select('*')
    .single();
  if (error) throw error;
  return data as unknown as ContentItem;
}

/** Live on the site = published and public. "Off" keeps everything but hides it from visitors. */
export const isLiveItem = (i: Pick<ContentItem, 'status' | 'visibility'>) => i.status === 'published' && i.visibility === 'public';
export const isSwitchedOff = (i: Pick<ContentItem, 'visibility'>) => i.visibility === 'private';

/**
 * The on/off switch in the admin. Off = private (the database then refuses to show it to visitors).
 * On = public and published (a scheduled item stays scheduled). Nothing else changes.
 */
export async function setContentLive(item: ContentItem, on: boolean) {
  const now = new Date().toISOString();
  const patch = on
    ? {
        visibility: 'public' as const,
        status: item.status === 'scheduled' ? ('scheduled' as const) : ('published' as const),
        publish_date: item.publish_date ?? now,
      }
    : { visibility: 'private' as const };
  const saved = await saveContent({ type: item.type, title: item.title, slug: item.slug, ...patch }, item.id);
  await logAudit({
    event_type: on ? 'content.switched_on' : 'content.switched_off',
    target_table: 'content_items',
    target_id: item.id,
  });
  return saved;
}

export async function deleteContent(id: string) {
  const { error } = await supabase.from('content_items').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchById(id: string) {
  const { data, error } = await supabase
    .from('content_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as ContentItem) ?? null;
}
