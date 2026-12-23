CREATE OR REPLACE FUNCTION public.calendar_idea_submissions_enabled(_slug text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.campaign_report_idea_settings s
    JOIN public.campaign_reports r ON r.id = s.report_id
    WHERE r.slug = _slug
      AND r.slug IN ('jungle', 'chats-socials', 'stat-socials', 'xavier-rudd')
      AND r.published = true AND r.access_code IS NULL AND r.show_calendar = true
      AND s.accept_submissions = true
  );
$function$;
CREATE OR REPLACE FUNCTION public.set_calendar_idea_accepted(_report_id uuid, _idea_id uuid, _accepted boolean, _date date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
DECLARE idea public.campaign_report_idea_submissions%ROWTYPE; events jsonb; chosen_date date; report_slug text; chosen_channels jsonb;
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501'; END IF;
SELECT r.calendar_events, r.slug INTO events, report_slug FROM public.campaign_reports r WHERE r.id = _report_id FOR UPDATE;
IF report_slug IS NULL OR report_slug NOT IN ('jungle','chats-socials','stat-socials','xavier-rudd') THEN RAISE EXCEPTION 'Calendar ideas are not enabled for this report'; END IF;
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