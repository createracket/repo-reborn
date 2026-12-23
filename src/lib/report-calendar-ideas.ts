import { z } from "zod";
import { JUNGLE_CHANNELS, type JungleChannel, type CalendarBrandChannels } from "./report-calendar-channels";

export const CALENDAR_IDEA_CATEGORIES = [
  "event",
  "website_promo",
  "in_store_promo",
  "artist_collab",
  "creator_collab",
  "general_promo",
] as const;

export type CalendarIdeaCategory = (typeof CALENDAR_IDEA_CATEGORIES)[number];

export const CALENDAR_IDEA_CATEGORY_LABELS: Record<CalendarIdeaCategory, string> = {
  event: "Event",
  website_promo: "Website promo",
  in_store_promo: "In-store promo",
  artist_collab: "Artist collab",
  creator_collab: "Creator collab",
  general_promo: "General promo",
};

export type CalendarIdeaSubmission = {
  id: string;
  category: CalendarIdeaCategory;
  body: string;
  author_name: string | null;
  target_month: string | null;
  target_date: string | null;
  created_at: string;
  accepted?: boolean;
  channels?: JungleChannel[];
};

/** Ideas kept in Key events leave the submitted-ideas list; un-ticked and missing flags stay pending. */
export function splitCalendarIdeasByAccepted<T extends { accepted?: boolean }>(ideas: T[]) {
  return {
    pending: ideas.filter((idea) => idea.accepted !== true),
    kept: ideas.filter((idea) => idea.accepted === true),
  };
}

/** Merge only the linked event; other unsaved calendar rows must remain untouched. */
export function mergeAcceptedIdeaEvent<T extends { idea_id?: string }>(rows: T[], ideaId: string, event: T | null): T[] {
  const remaining = rows.filter((row) => row.idea_id !== ideaId);
  return event ? [event, ...remaining] : remaining;
}

export const MAX_CALENDAR_IDEA_LENGTH = 2000;
export const MAX_CALENDAR_IDEAS_PER_REPORT = 200;

/** Public idea submissions are enabled for selected reports. */
export function calendarIdeaFeatureEnabled(slug: string) {
  return slug === "jungle" || slug === "chats-socials" || slug === "stat-socials" || slug === "xavier-rudd";
}

/** On these reports, dated ideas awaiting admin review carry a TBC tag on the calendar. */
export function calendarIdeaFlagsUnreviewed(slug: string) {
  return slug === "jungle" || slug === "xavier-rudd";
}

export function calendarIdeaCategoryLabel(category: CalendarIdeaCategory) {
  return CALENDAR_IDEA_CATEGORY_LABELS[category];
}

function validDateOnly(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

const optionalMonth = z.string().trim().max(7).optional().default("")
  .refine((value) => !value || /^\d{4}-(0[1-9]|1[0-2])$/.test(value), "Choose a valid month");
const optionalDate = z.string().trim().max(10).optional().default("")
  .refine((value) => !value || validDateOnly(value), "Choose a valid date");

export const calendarIdeaSubmissionSchema = z.object({
  slug: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1, "Add your idea").max(MAX_CALENDAR_IDEA_LENGTH),
  name: z.string().trim().max(80).optional().default(""),
  category: z.enum(CALENDAR_IDEA_CATEGORIES),
  month: optionalMonth,
  date: optionalDate,
  channels: z.array(z.enum(JUNGLE_CHANNELS)).max(2).optional().default([]),
  // Honeypot: real visitors never see or complete this field.
  website: z.string().max(0).optional().default(""),
}).superRefine((value, context) => {
  if (value.slug !== "jungle" && value.channels.length) {
    context.addIssue({ code: "custom", path: ["channels"], message: "Brand channels are only available on Jungle" });
  }
  if (new Set(value.channels).size !== value.channels.length) {
    context.addIssue({ code: "custom", path: ["channels"], message: "Choose each channel once" });
  }
  if (value.month && value.date) {
    context.addIssue({ code: "custom", path: ["date"], message: "Choose a month or a specific date, not both" });
  }
});

export function calendarIdeaTimingLabel(idea: Pick<CalendarIdeaSubmission, "target_month" | "target_date">) {
  if (idea.target_date) {
    return new Date(`${idea.target_date}T00:00:00Z`).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }
  if (idea.target_month) {
    return new Date(`${idea.target_month}-01T00:00:00Z`).toLocaleDateString("en-AU", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }
  return null;
}

export const CALENDAR_IDEA_CALENDAR_TAGS: Record<CalendarIdeaCategory, string> = {
  event: "Event",
  website_promo: "Website",
  in_store_promo: "In-store",
  artist_collab: "Artist",
  creator_collab: "Creator",
  general_promo: "Promo",
};

export function calendarIdeaCalendarTag(category?: CalendarIdeaCategory | null) {
  return category ? CALENDAR_IDEA_CALENDAR_TAGS[category] : "Idea";
}

/** Only exact-date submissions become calendar entries; month-only ideas remain in the ideas list. */
export function calendarIdeaBrandChannels(channels: JungleChannel[] = []): CalendarBrandChannels {
  return Object.fromEntries(channels.map((name) => [name, { enabled: true }]));
}

export function calendarIdeaCalendarEvents(ideas: Array<Pick<CalendarIdeaSubmission, "body" | "category" | "target_date" | "channels">>, slug = "") {
  const unreviewed = calendarIdeaFlagsUnreviewed(slug) ? { platforms: ["TBC"] } : {};
  return ideas.flatMap((idea) => idea.target_date
    ? [{ date: idea.target_date, label: idea.body, idea_label: calendarIdeaCalendarTag(idea.category), ...unreviewed, ...(idea.channels?.length ? { brand_channels: calendarIdeaBrandChannels(idea.channels) } : {}) }]
    : []);
}

export const calendarIdeaReportSchema = z.object({ reportId: z.string().uuid() });
export const deleteCalendarIdeaSchema = calendarIdeaReportSchema.extend({ ideaId: z.string().uuid() });
export const acceptCalendarIdeaSchema = deleteCalendarIdeaSchema.extend({ accepted: z.boolean(), date: optionalDate });
