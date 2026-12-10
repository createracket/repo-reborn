import { containsOffensiveTerms } from "./offensive-terms";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  MAX_CALENDAR_IDEAS_PER_REPORT,
  calendarIdeaCategoryLabel,
  calendarIdeaFeatureEnabled,
  calendarIdeaReportSchema,
  calendarIdeaSubmissionSchema,
  calendarIdeaTimingLabel,
  deleteCalendarIdeaSchema,
  acceptCalendarIdeaSchema,
  type CalendarIdeaSubmission,
} from "./report-calendar-ideas";

const COMMUNITY_EMAIL = "community@createracket.com";
const SITE = "https://createracket.com";

async function assertAdminJungleReport(supabase: any, userId: string, reportId: string) {
  const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (roleError || !isAdmin) throw new Error("Admin access required");
  const { data: report, error } = await supabase.from("campaign_reports").select("id, slug").eq("id", reportId).maybeSingle();
  if (error || !report || !calendarIdeaFeatureEnabled(report.slug)) throw new Error("Calendar ideas are not enabled for this report");
  return report;
}

async function loadPublicIdeaReport(slug: string) {
  if (!calendarIdeaFeatureEnabled(slug)) throw new Error("Calendar ideas are not available for this report");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: enabled, error: enabledError } = await supabaseAdmin.rpc("calendar_idea_submissions_enabled", { _slug: slug });
  if (enabledError || !enabled) throw new Error("Idea submissions are currently closed");
  const { data: report, error } = await supabaseAdmin
    .from("campaign_reports")
    .select("id, owner_id, title")
    .eq("slug", slug)
    .eq("published", true)
    .is("access_code", null)
    .eq("show_calendar", true)
    .maybeSingle();
  if (error || !report) throw new Error("Calendar not found");
  return { admin: supabaseAdmin, report };
}

export const getCalendarIdeaAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => calendarIdeaReportSchema.parse(input))
  .handler(async ({ context, data }) => {
    const sb = context.supabase as any;
    await assertAdminJungleReport(sb, context.userId, data.reportId);
    const [settings, ideas] = await Promise.all([
      sb.from("campaign_report_idea_settings").select("accept_submissions").eq("report_id", data.reportId).maybeSingle(),
      sb.from("campaign_report_idea_submissions").select("id, category, body, author_name, target_month, target_date, created_at, accepted, channels").eq("report_id", data.reportId).order("created_at", { ascending: false }).limit(MAX_CALENDAR_IDEAS_PER_REPORT),
    ]);
    if (settings.error || ideas.error) throw new Error("Could not load calendar ideas");
    return { enabled: settings.data?.accept_submissions === true, ideas: (ideas.data ?? []) as CalendarIdeaSubmission[] };
  });

export const setCalendarIdeaSubmissions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => calendarIdeaReportSchema.extend({ enabled: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    const sb = context.supabase as any;
    await assertAdminJungleReport(sb, context.userId, data.reportId);
    const { error } = await sb.from("campaign_report_idea_settings").upsert({ report_id: data.reportId, accept_submissions: data.enabled });
    if (error) throw new Error("Could not save calendar idea setting");
    return { ok: true, enabled: data.enabled };
  });

export const deleteCalendarIdea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => deleteCalendarIdeaSchema.parse(input))
  .handler(async ({ context, data }) => {
    const sb = context.supabase as any;
    await assertAdminJungleReport(sb, context.userId, data.reportId);
    const { data: removed, error } = await sb.from("campaign_report_idea_submissions").delete().eq("id", data.ideaId).eq("report_id", data.reportId).select("id").maybeSingle();
    if (error || !removed) throw new Error("Could not remove idea");
    return { ok: true };
  });

export const setCalendarIdeaAccepted = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => acceptCalendarIdeaSchema.parse(input))
  .handler(async ({ context, data }) => {
    const sb = context.supabase as any;
    await assertAdminJungleReport(sb, context.userId, data.reportId);
    const { data: events, error } = await sb.rpc("set_calendar_idea_accepted", {
      _report_id: data.reportId, _idea_id: data.ideaId, _accepted: data.accepted, _date: data.date || null,
    });
    if (error) throw new Error(error.message || "Could not update idea");
    return { events: events as Array<{ idea_id?: string; date: string; label: string; idea_label?: string }> };
  });

export const submitCalendarIdea = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => calendarIdeaSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const { admin, report } = await loadPublicIdeaReport(data.slug);
    const { count, error: countError } = await admin
      .from("campaign_report_idea_submissions")
      .select("id", { count: "exact", head: true })
      .eq("report_id", report.id);
    if (countError) throw new Error("Could not submit your idea");
    if ((count ?? 0) >= MAX_CALENDAR_IDEAS_PER_REPORT) throw new Error("The idea inbox is full. Please contact the campaign team.");

    const { data: inserted, error } = await admin
      .from("campaign_report_idea_submissions")
      .insert({
        report_id: report.id,
        category: data.category,
        body: data.body,
        author_name: data.name || null,
        target_month: data.month || null,
        target_date: data.date || null,
        channels: data.channels,
      })
      .select("id, category, body, author_name, target_month, target_date, created_at, channels")
      .single();
    if (error || !inserted) throw new Error("Could not submit your idea");
    const idea = (inserted as unknown) as CalendarIdeaSubmission;
    const categoryLabel = calendarIdeaCategoryLabel(idea.category);
    const timingLabel = calendarIdeaTimingLabel(idea);

    try {
      let taskUserId = report.owner_id as string | null;
      if (!taskUserId) {
        const { data: role } = await admin.from("user_roles").select("user_id").eq("role", "admin").limit(1).maybeSingle();
        taskUserId = role?.user_id ?? null;
      }
      if (taskUserId) {
        const { data: firstTask } = await admin.from("admin_tasks").select("sort_order").order("sort_order", { ascending: true }).limit(1).maybeSingle();
        const { error: taskError } = await admin.from("admin_tasks").insert({
          user_id: taskUserId,
          title: `${containsOffensiveTerms(idea.body, idea.author_name) ? "[Flagged: possible offensive language] " : ""}New ${report.title || "report"} ${categoryLabel.toLowerCase()} idea${idea.author_name ? ` from ${idea.author_name}` : ""}`,
          notes: timingLabel ? `Timing: ${timingLabel}\n\n${idea.body}` : idea.body,
          link_url: `/campaign-reports?edit=${report.id}`,
          related_label: "Calendar idea",
          sort_order: (firstTask?.sort_order ?? 0) - 1,
        });
        if (taskError) throw taskError;
      }
    } catch (notificationError) {
      console.error("Calendar idea admin task failed", notificationError instanceof Error ? notificationError.message : "Unknown error");
    }

    try {
      const { enqueueTransactionalEmail } = await import("@/lib/email/send.server");
      const result = await enqueueTransactionalEmail({
        templateName: "calendar-idea-submitted",
        recipientEmail: COMMUNITY_EMAIL,
        templateData: {
          campaignTitle: report.title,
          categoryLabel,
          authorName: idea.author_name || "",
          flagged: containsOffensiveTerms(idea.body, idea.author_name),
          body: idea.body,
          timingLabel,
          builderUrl: `${SITE}/campaign-reports?edit=${report.id}`,
          calendarUrl: `${SITE}/report/${data.slug}?view=calendar`,
        },
        idempotencyKey: `calendar-idea-submitted-${idea.id}`,
      });
      if (!result.success) throw new Error("Email was not accepted");
    } catch (emailError) {
      console.error("Calendar idea email failed", emailError instanceof Error ? emailError.message : "Unknown error");
    }

    return { ok: true, idea };
  });
