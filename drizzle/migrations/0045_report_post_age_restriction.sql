ALTER TABLE public.campaign_report_posts ADD COLUMN age_restricted boolean NOT NULL DEFAULT false;
GRANT SELECT (age_restricted), UPDATE (age_restricted), INSERT (age_restricted) ON public.campaign_report_posts TO authenticated;
GRANT ALL ON public.campaign_report_posts TO service_role;
COMMENT ON COLUMN public.campaign_report_posts.age_restricted IS 'Scraper-confirmed restriction status, displayed only in the admin builder.';
UPDATE public.campaign_report_posts SET age_restricted = true WHERE post_url ~ '/(DfLkBabmRgo|DfoBjRFAeIJ|DfWhEcSSBvV)(/|\?|$)';