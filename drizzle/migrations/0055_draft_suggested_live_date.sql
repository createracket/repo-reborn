ALTER TABLE public.report_draft_posts ADD COLUMN suggested_live_date date;
GRANT SELECT (suggested_live_date), INSERT (suggested_live_date), UPDATE (suggested_live_date) ON public.report_draft_posts TO authenticated;
GRANT ALL ON public.report_draft_posts TO service_role;