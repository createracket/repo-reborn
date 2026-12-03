CREATE TABLE public.campaign_report_idea_settings (
  report_id uuid PRIMARY KEY REFERENCES public.campaign_reports(id) ON DELETE CASCADE,
  accept_submissions boolean NOT NULL DEFAULT false
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaign_report_idea_settings TO authenticated;
GRANT ALL ON public.campaign_report_idea_settings TO service_role;
ALTER TABLE public.campaign_report_idea_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage calendar idea settings"
ON public.campaign_report_idea_settings
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.campaign_report_idea_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.campaign_reports(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('event', 'website_promo', 'in_store_promo', 'artist_collab', 'creator_collab', 'general_promo')),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  author_name text CHECK (author_name IS NULL OR char_length(author_name) <= 80),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.campaign_report_idea_submissions TO authenticated;
GRANT ALL ON public.campaign_report_idea_submissions TO service_role;
ALTER TABLE public.campaign_report_idea_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read calendar idea submissions"
ON public.campaign_report_idea_submissions
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete calendar idea submissions"
ON public.campaign_report_idea_submissions
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.calendar_idea_submissions_enabled(_slug text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.campaign_report_idea_settings s
    JOIN public.campaign_reports r ON r.id = s.report_id
    WHERE r.slug = _slug
      AND r.slug = 'jungle'
      AND r.published = true
      AND r.access_code IS NULL
      AND r.show_calendar = true
      AND s.accept_submissions = true
  );
$$;
REVOKE ALL ON FUNCTION public.calendar_idea_submissions_enabled(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_idea_submissions_enabled(text) TO anon, authenticated, service_role;