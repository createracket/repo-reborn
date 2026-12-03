CREATE OR REPLACE FUNCTION public.get_calendar_idea_submissions(_slug text)
RETURNS TABLE (
  id uuid,
  category text,
  body text,
  author_name text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT i.id, i.category, i.body, i.author_name, i.created_at
  FROM public.campaign_report_idea_submissions i
  JOIN public.campaign_reports r ON r.id = i.report_id
  WHERE r.slug = _slug
    AND public.calendar_idea_submissions_enabled(_slug)
  ORDER BY i.created_at DESC
  LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.get_calendar_idea_submissions(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_calendar_idea_submissions(text) TO anon, authenticated, service_role;