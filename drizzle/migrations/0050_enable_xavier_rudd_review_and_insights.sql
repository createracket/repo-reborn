CREATE OR REPLACE FUNCTION public.get_report_review_drafts(_slug text)
RETURNS json LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(json_agg(json_build_object(
    'id', d.id, 'calendar_event_key', d.calendar_event_key, 'platform', d.platform, 'platforms', d.platforms,
    'media_url', d.media_url, 'media_path', d.media_path, 'media_type', d.media_type, 'thumbnail_path', d.thumbnail_path,
    'link_url', d.link_url, 'caption', d.caption, 'notes', d.notes, 'hide_banner', d.hide_banner,
    'approval_status', d.approval_status, 'approved_at', d.approved_at, 'approved_by_name', d.approved_by_name,
    'comments', coalesce((SELECT json_agg(json_build_object('id', c.id, 'author_name', c.author_name, 'body', c.body, 'created_at', c.created_at, 'resolved', c.resolved) ORDER BY c.created_at)
       FROM public.report_draft_comments c WHERE c.draft_id = d.id), '[]'::json)
  ) ORDER BY d.position, d.created_at), '[]'::json)
  FROM public.report_draft_posts d JOIN public.campaign_reports r ON r.id = d.report_id
  WHERE r.slug = _slug AND r.slug IN ('chats-socials', 'tixel-brand-ads', 'jungle', 'xavier-rudd') AND r.published = true AND r.access_code IS NULL AND d.published = true AND d.archived = false;
$$;
GRANT EXECUTE ON FUNCTION public.get_report_review_drafts(text) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.get_campaign_report_listening(_slug text)
RETURNS TABLE(id uuid, artist_name text, handle text, platform text, report_title text, created_at timestamp with time zone, analysis jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
SELECT s.id, s.artist_name, s.handle, s.platform, s.report_title, s.created_at, s.analysis
FROM public.campaign_report_listening_links l
JOIN public.campaign_reports r ON r.id = l.report_id
JOIN public.social_listening_scans s ON s.id = l.scan_id
WHERE r.slug = _slug AND r.slug IN ('chats-socials', 'stat-socials', 'jungle', 'xavier-rudd') AND r.published = true AND r.access_code IS NULL AND s.saved = true
ORDER BY s.created_at DESC;
$$;
CREATE OR REPLACE FUNCTION public.get_campaign_listening_disclaimer(_slug text)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
SELECT s.disclaimer FROM public.campaign_report_listening_settings s
JOIN public.campaign_reports r ON r.id = s.report_id
WHERE r.slug = _slug AND r.slug IN ('chats-socials', 'stat-socials', 'jungle', 'xavier-rudd') AND r.published = true AND r.access_code IS NULL;
$$;
GRANT EXECUTE ON FUNCTION public.get_campaign_report_listening(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_campaign_listening_disclaimer(text) TO anon, authenticated, service_role;