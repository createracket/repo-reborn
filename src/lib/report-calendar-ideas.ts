import { z } from "zod";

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
  created_at: string;
};

export const MAX_CALENDAR_IDEA_LENGTH = 2000;
export const MAX_CALENDAR_IDEAS_PER_REPORT = 200;

/** Public idea submissions are limited to the Jungle report for now. */
export function calendarIdeaFeatureEnabled(slug: string) {
  return slug === "jungle";
}

export function calendarIdeaCategoryLabel(category: CalendarIdeaCategory) {
  return CALENDAR_IDEA_CATEGORY_LABELS[category];
}

export const calendarIdeaSubmissionSchema = z.object({
  slug: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1, "Add your idea").max(MAX_CALENDAR_IDEA_LENGTH),
  name: z.string().trim().max(80).optional().default(""),
  category: z.enum(CALENDAR_IDEA_CATEGORIES),
  // Honeypot: real visitors never see or complete this field.
  website: z.string().max(0).optional().default(""),
});

export const calendarIdeaReportSchema = z.object({ reportId: z.string().uuid() });
export const deleteCalendarIdeaSchema = calendarIdeaReportSchema.extend({ ideaId: z.string().uuid() });
