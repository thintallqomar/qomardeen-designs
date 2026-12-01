import { describe, expect, it } from 'vitest';
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

/** Anonymous (signed-out) client — exactly what a random visitor gets. */
const anon = createClient(url, key, { auth: { persistSession: false } });

const BUILT_IN_PUBLIC_ARTICLE_SLUGS = [
  'the-designer-who-ships',
  'building-scalable-design-systems',
  'designing-ai-native-products',
  'ai-assisted-design-workflows',
  'dashboard-design-clarity-over-complexity',
  'designing-trust-fintech-interfaces',
  'systems-thinking-product-design',
  'from-fashion-to-product-design',
  'mobile-banking-onboarding-ux',
  'notion-design-system-teardown',
  'ai-beyond-chatbots',
  'systems-thinking-for-designers',
];

async function getPublicArticleSlugs() {
  const [content, legacy] = await Promise.all([
    anon.from('content_items').select('slug').eq('status', 'published').eq('visibility', 'public'),
    anon.from('ai_blog_posts').select('slug').eq('status', 'published'),
  ]);
  expect(content.error).toBeFalsy();
  expect(legacy.error).toBeFalsy();
  return new Set([
    ...BUILT_IN_PUBLIC_ARTICLE_SLUGS,
    ...(content.data ?? []).map((item) => item.slug),
    ...(legacy.data ?? []).map((item) => item.slug),
  ]);
}

const denied = (error: unknown, data: unknown) =>
  !!error || (Array.isArray(data) && data.length === 0);

describe('RLS: anonymous visitors cannot publish', () => {
  it('blocks anon inserts into content_items', async () => {
    const { error } = await anon.from('content_items').insert({
      type: 'article', title: 'rls probe', slug: `rls-probe-${Date.now()}`, status: 'published',
    } as never);
    expect(error).toBeTruthy();
  });

  it('blocks anon updates that would publish existing content', async () => {
    const { error, data } = await anon
      .from('content_items')
      .update({ status: 'published' } as never)
      .neq('id', '00000000-0000-0000-0000-000000000000')
      .select('id');
    expect(denied(error, data)).toBe(true);
  });

  it('blocks anon deletes of content', async () => {
    const { error, data } = await anon
      .from('content_items')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
      .select('id');
    expect(denied(error, data)).toBe(true);
  });

  it('blocks anon inserts into ai_blog_posts', async () => {
    const { error } = await anon.from('ai_blog_posts').insert({
      title: 'rls probe', slug: `rls-probe-${Date.now()}`, content: 'x', excerpt: 'x', status: 'published',
    } as never);
    expect(error).toBeTruthy();
  });

  it('only ever exposes published, public content to anon reads', async () => {
    const { data, error } = await anon.from('content_items').select('status, visibility');
    expect(error).toBeFalsy();
    for (const row of data ?? []) {
      expect(row.status).toBe('published');
      expect(row.visibility).toBe('public');
    }
  });
});

describe('RLS: privileged data stays private', () => {
  it('never exposes guest commenter emails', async () => {
    const direct = await anon.from('blog_comments').select('guest_email');
    expect(direct.error).toBeTruthy();

    const contacts = await anon.from('comment_contacts' as never).select('email');
    expect(denied(contacts.error, contacts.data)).toBe(true);

    const view = await anon.from('blog_comments_public' as never).select('*').limit(1);
    expect(view.error).toBeFalsy();
    for (const row of (view.data as Record<string, unknown>[]) ?? []) {
      expect(Object.keys(row)).not.toContain('guest_email');
    }
  });

  it('does not let anon read or grant roles', async () => {
    const read = await anon.from('user_roles').select('*');
    expect(denied(read.error, read.data)).toBe(true);

    const escalate = await anon.from('user_roles').insert({
      user_id: '00000000-0000-0000-0000-000000000000', role: 'admin',
    } as never);
    expect(escalate.error).toBeTruthy();
  });

  it('does not let anonymous visitors query account role status', async () => {
    const result = await anon.rpc('has_role', {
      _user_id: '00000000-0000-0000-0000-000000000000',
      _role: 'admin',
    });
    expect(result.error).toBeTruthy();
  });

  it('keeps the audit log unreadable and unforgeable for anon', async () => {
    const read = await anon.from('audit_log').select('*');
    expect(denied(read.error, read.data)).toBe(true);

    const write = await anon.from('audit_log').insert({ event_type: 'forged' } as never);
    expect(write.error).toBeTruthy();
  });

  it('only exposes comments attached to built-in or published articles', async () => {
    const [comments, publicSlugs] = await Promise.all([
      anon.from('blog_comments_public' as never).select('article_slug'),
      getPublicArticleSlugs(),
    ]);
    expect(comments.error).toBeFalsy();
    for (const comment of (comments.data ?? []) as Array<{ article_slug: string }>) {
      expect(publicSlugs.has(comment.article_slug)).toBe(true);
    }
  });

  it('limits public likes to built-in or published articles and hides voter identifiers', async () => {
    const [likes, publicSlugs] = await Promise.all([
      anon.from('blog_likes').select('article_slug'),
      getPublicArticleSlugs(),
    ]);
    expect(likes.error).toBeFalsy();
    for (const like of likes.data ?? []) {
      expect(publicSlugs.has(like.article_slug)).toBe(true);
    }

    const identifiers = await anon.from('blog_likes').select('user_id, visitor_id').limit(1);
    expect(identifiers.error).toBeTruthy();
  });

  it('keeps media-library records unavailable to anonymous visitors', async () => {
    const media = await anon.from('media_assets').select('id').limit(1);
    expect(media.error).toBeTruthy();
  });

  it('only exposes categories and tags referenced by published content', async () => {
    const [categories, tags, items] = await Promise.all([
      anon.from('content_categories').select('name'),
      anon.from('content_tags').select('name, slug'),
      anon.from('content_items').select('category, tags').eq('status', 'published').eq('visibility', 'public'),
    ]);
    expect(categories.error).toBeFalsy();
    expect(tags.error).toBeFalsy();
    expect(items.error).toBeFalsy();
    const publicItems = items.data ?? [];

    for (const category of categories.data ?? []) {
      expect(publicItems.some((item) => item.category === category.name)).toBe(true);
    }
    for (const tag of tags.data ?? []) {
      expect(publicItems.some((item) => item.tags.includes(tag.name) || item.tags.includes(tag.slug))).toBe(true);
    }
  });

  it('only exposes relationships connecting published content', async () => {
    const [relations, content] = await Promise.all([
      anon.from('content_relations').select('source_content_id, source_project_slug, target_content_id'),
      anon.from('content_items').select('id, slug').eq('status', 'published').eq('visibility', 'public'),
    ]);
    expect(relations.error).toBeFalsy();
    expect(content.error).toBeFalsy();
    const ids = new Set((content.data ?? []).map((item) => item.id));
    const slugs = new Set((content.data ?? []).map((item) => item.slug));

    for (const relation of relations.data ?? []) {
      expect(ids.has(relation.target_content_id)).toBe(true);
      expect(
        (relation.source_content_id !== null && ids.has(relation.source_content_id)) ||
        (relation.source_project_slug !== null && slugs.has(relation.source_project_slug)),
      ).toBe(true);
    }
  });
});
