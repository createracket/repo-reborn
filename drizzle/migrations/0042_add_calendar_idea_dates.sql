ALTER TABLE public.campaign_report_idea_submissions
  ADD COLUMN target_month text,
  ADD COLUMN target_date date;

ALTER TABLE public.campaign_report_idea_submissions
  ADD CONSTRAINT campaign_report_idea_submissions_target_month_format
    CHECK (target_month IS NULL OR target_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  ADD CONSTRAINT campaign_report_idea_submissions_one_target
    CHECK (target_month IS NULL OR target_date IS NULL);

DROP FUNCTION public.get_calendar_idea_submissions(text);

CREATE FUNCTION public.get_calendar_idea_submissions(_slug text)
RETURNS TABLE(
  id uuid,
  category text,
  body text,
  author_name text,
  target_month text,
  target_date date,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT i.id, i.category, i.body, i.author_name, i.target_month, i.target_date, i.created_at
  FROM public.campaign_report_idea_submissions i
  JOIN public.campaign_reports r ON r.id = i.report_id
  WHERE r.slug = _slug
    AND public.calendar_idea_submissions_enabled(_slug)
  ORDER BY i.created_at DESC
  LIMIT 200;
$$;

REVOKE ALL ON FUNCTION public.get_calendar_idea_submissions(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_calendar_idea_submissions(text) TO anon, authenticated, service_role;