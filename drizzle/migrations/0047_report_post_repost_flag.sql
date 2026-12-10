ALTER TABLE public.campaign_report_posts ADD COLUMN IF NOT EXISTS is_repost boolean NOT NULL DEFAULT false;
GRANT SELECT (is_repost) ON public.campaign_report_posts TO anon, authenticated;
GRANT INSERT (is_repost), UPDATE (is_repost) ON public.campaign_report_posts TO authenticated;