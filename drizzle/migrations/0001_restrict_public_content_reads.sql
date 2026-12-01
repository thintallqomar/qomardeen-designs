DROP POLICY IF EXISTS "Public can read comments" ON public.blog_comments;
CREATE POLICY "Public can read comments"
  ON public.blog_comments
  FOR SELECT
  TO anon, authenticated
  USING (
    article_slug = ANY (ARRAY[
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
      'systems-thinking-for-designers'
    ]::text[])
    OR EXISTS (
      SELECT 1
      FROM public.content_items AS item
      WHERE item.slug = blog_comments.article_slug
        AND item.status = 'published'::public.content_status
        AND item.visibility = 'public'::public.content_visibility
        AND (item.publish_date IS NULL OR item.publish_date <= now())
    )
    OR EXISTS (
      SELECT 1
      FROM public.ai_blog_posts AS item
      WHERE item.slug = blog_comments.article_slug
        AND item.status = 'published'
    )
  );

DROP POLICY IF EXISTS "Anyone can read likes" ON public.blog_likes;
CREATE POLICY "Anyone can read likes"
  ON public.blog_likes
  FOR SELECT
  TO anon, authenticated
  USING (
    article_slug = ANY (ARRAY[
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
      'systems-thinking-for-designers'
    ]::text[])
    OR EXISTS (
      SELECT 1
      FROM public.content_items AS item
      WHERE item.slug = blog_likes.article_slug
        AND item.status = 'published'::public.content_status
        AND item.visibility = 'public'::public.content_visibility
        AND (item.publish_date IS NULL OR item.publish_date <= now())
    )
    OR EXISTS (
      SELECT 1
      FROM public.ai_blog_posts AS item
      WHERE item.slug = blog_likes.article_slug
        AND item.status = 'published'
    )
  );
REVOKE SELECT ON TABLE public.blog_likes FROM PUBLIC, anon, authenticated;
REVOKE SELECT (id, article_slug, user_id, visitor_id, created_at)
  ON TABLE public.blog_likes FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, article_slug) ON TABLE public.blog_likes TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read media" ON public.media_assets;
REVOKE SELECT ON TABLE public.media_assets FROM PUBLIC, anon, authenticated;
REVOKE SELECT (id, storage_path, public_url, file_name, mime_type, file_size, width, height, alt_text, folder, uploaded_by, created_at, updated_at)
  ON TABLE public.media_assets FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.media_assets TO authenticated;

DROP POLICY IF EXISTS "Anyone can read categories" ON public.content_categories;
CREATE POLICY "Anyone can read categories"
  ON public.content_categories
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.content_items AS item
      WHERE item.category = content_categories.name
        AND item.status = 'published'::public.content_status
        AND item.visibility = 'public'::public.content_visibility
        AND (item.publish_date IS NULL OR item.publish_date <= now())
    )
  );

DROP POLICY IF EXISTS "Anyone can read tags" ON public.content_tags;
CREATE POLICY "Anyone can read tags"
  ON public.content_tags
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.content_items AS item
      WHERE (item.tags @> ARRAY[content_tags.name]::text[] OR item.tags @> ARRAY[content_tags.slug]::text[])
        AND item.status = 'published'::public.content_status
        AND item.visibility = 'public'::public.content_visibility
        AND (item.publish_date IS NULL OR item.publish_date <= now())
    )
  );

DROP POLICY IF EXISTS "Anyone can read relations" ON public.content_relations;
CREATE POLICY "Anyone can read relations"
  ON public.content_relations
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.content_items AS target
      WHERE target.id = content_relations.target_content_id
        AND target.status = 'published'::public.content_status
        AND target.visibility = 'public'::public.content_visibility
        AND (target.publish_date IS NULL OR target.publish_date <= now())
    )
    AND (
      EXISTS (
        SELECT 1
        FROM public.content_items AS source
        WHERE source.id = content_relations.source_content_id
          AND source.status = 'published'::public.content_status
          AND source.visibility = 'public'::public.content_visibility
          AND (source.publish_date IS NULL OR source.publish_date <= now())
      )
      OR EXISTS (
        SELECT 1
        FROM public.content_items AS source
        WHERE source.slug = content_relations.source_project_slug
          AND source.status = 'published'::public.content_status
          AND source.visibility = 'public'::public.content_visibility
          AND (source.publish_date IS NULL OR source.publish_date <= now())
      )
    )
  );