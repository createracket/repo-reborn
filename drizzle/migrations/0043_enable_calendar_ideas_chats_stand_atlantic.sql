CREATE OR REPLACE FUNCTION public.calendar_idea_submissions_enabled(_slug text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.campaign_report_idea_settings s
    JOIN public.campaign_reports r ON r.id = s.report_id
    WHERE r.slug = _slug
      AND r.slug IN ('jungle', 'chats-socials', 'stat-socials')
      AND r.published = true AND r.access_code IS NULL AND r.show_calendar = true
      AND s.accept_submissions = true
  );
$function$;