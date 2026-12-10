ALTER TABLE public.campaign_report_idea_submissions ADD COLUMN channels text[] NOT NULL DEFAULT '{}' CHECK (channels <@ ARRAY['Jungle Merch','Merch Jungle']::text[] AND cardinality(channels) <= 2);
GRANT SELECT (channels), INSERT (channels), UPDATE (channels) ON public.campaign_report_idea_submissions TO authenticated;
GRANT ALL ON public.campaign_report_idea_submissions TO service_role;
CREATE OR REPLACE FUNCTION public.get_calendar_idea_submissions_with_channels(_slug text)
RETURNS TABLE(id uuid, category text, body text, author_name text, target_month text, target_date date, created_at timestamptz, channels text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS $$
SELECT i.id, i.category, i.body, i.author_name, i.target_month, i.target_date, i.created_at, i.channels
FROM public.campaign_report_idea_submissions i JOIN public.campaign_reports r ON r.id = i.report_id
WHERE r.slug = _slug AND public.calendar_idea_submissions_enabled(_slug) AND NOT i.accepted
ORDER BY i.created_at DESC LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.get_calendar_idea_submissions_with_channels(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_calendar_idea_submissions_with_channels(text) TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION public.set_calendar_idea_accepted(_report_id uuid, _idea_id uuid, _accepted boolean, _date date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
DECLARE idea public.campaign_report_idea_submissions%ROWTYPE; events jsonb; chosen_date date; report_slug text; chosen_channels jsonb;
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501'; END IF;
SELECT r.calendar_events, r.slug INTO events, report_slug FROM public.campaign_reports r WHERE r.id = _report_id FOR UPDATE;
IF report_slug IS NULL OR report_slug NOT IN ('jungle','chats-socials','stat-socials') THEN RAISE EXCEPTION 'Calendar ideas are not enabled for this report'; END IF;
SELECT * INTO idea FROM public.campaign_report_idea_submissions WHERE id = _idea_id AND report_id = _report_id FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Idea not found'; END IF;
IF idea.accepted = _accepted THEN RETURN coalesce(events, '[]'::jsonb); END IF;
SELECT coalesce(jsonb_agg(e.value ORDER BY e.ordinality), '[]'::jsonb) INTO events FROM jsonb_array_elements(coalesce(events, '[]'::jsonb)) WITH ORDINALITY e(value, ordinality) WHERE e.value->>'idea_id' IS DISTINCT FROM _idea_id::text;
IF _accepted THEN
chosen_date := coalesce(_date, idea.target_date);
IF chosen_date IS NULL THEN RAISE EXCEPTION 'Choose a specific date before adding this idea to Key events'; END IF;
SELECT coalesce(jsonb_object_agg(channel, jsonb_build_object('enabled', true)), '{}'::jsonb) INTO chosen_channels FROM unnest(idea.channels) channel WHERE report_slug = 'jungle';
events := jsonb_build_array(jsonb_build_object('idea_id', _idea_id, 'date', chosen_date, 'label', idea.body, 'idea_label', CASE idea.category WHEN 'event' THEN 'Event' WHEN 'website_promo' THEN 'Website' WHEN 'in_store_promo' THEN 'In-store' WHEN 'artist_collab' THEN 'Artist' WHEN 'creator_collab' THEN 'Creator' ELSE 'Promo' END, 'time', null, 'timezone', 'AEDT', 'url', null, 'platforms', '[]'::jsonb, 'brand_channels', chosen_channels, 'live', false)) || events;
END IF;
UPDATE public.campaign_reports SET calendar_events = events WHERE id = _report_id;
UPDATE public.campaign_report_idea_submissions SET accepted = _accepted WHERE id = _idea_id AND report_id = _report_id;
RETURN events;
END;
$$;
REVOKE ALL ON FUNCTION public.set_calendar_idea_accepted(uuid, uuid, boolean, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_calendar_idea_accepted(uuid, uuid, boolean, date) TO authenticated, service_role;