import { z } from "zod";

/** The Review (draft approval) tab is only on selected reports for now. */
const REVIEW_REPORTS = new Set(["chats-socials", "tixel-brand-ads", "jungle", "xavier-rudd"]);
export function reviewEnabled(slug: string) {
  return REVIEW_REPORTS.has(slug);
}

type CalEvent = { date?: string | null; time?: string | null; label?: string | null; platforms?: string[] | null };

/** Stable link key for a calendar entry (calendar events have no ids). */
export function calendarEventKey(e: CalEvent) {
  return `${e.date ?? ""}|${(e.time ?? "").trim()}|${(e.label ?? "").trim()}`;
}

export function findCalendarEvent<T extends CalEvent>(events: T[] | null | undefined, key: string | null | undefined): T | null {
  if (!key) return null;
  return (events ?? []).find((e) => calendarEventKey(e) === key) ?? null;
}

export const reviewCommentSchema = z.object({
  draftId: z.string().uuid(),
  name: z.string().trim().max(80).optional().default(""),
  body: z.string().trim().min(1, "Add a comment").max(1000),
});
export const reviewApproveSchema = z.object({
  draftId: z.string().uuid(),
  name: z.string().trim().max(80).optional().default(""),
  approved: z.boolean(),
  held: z.boolean().optional().default(false),
}).refine((data) => !(data.approved && data.held), "Content cannot be approved and held at the same time");

export function draftDecisionPatch(data: { approved: boolean; held: boolean; name: string }, now: string) {
  return {
    approval_status: data.held ? "hold" : data.approved ? "approved" : "pending",
    approved_at: data.approved && !data.held ? now : null,
    approved_by_name: data.approved && !data.held ? data.name || null : null,
  };
}
export const MAX_COMMENTS_PER_DRAFT = 50;

/** Private bucket for draft uploads; files are only reachable via short-lived signed links. */
export const DRAFT_MEDIA_BUCKET = "report-draft-media";
/** Signed links for the Review tab expire after an hour (the page re-signs on refresh). */
export const DRAFT_MEDIA_URL_TTL_SECONDS = 60 * 60;

/** Largest single draft upload the private bucket accepts. */
export const DRAFT_MEDIA_MAX_BYTES = 200 * 1024 * 1024;
/** Thumbnails made automatically from the video carry this marker, so a replaced video refreshes them but a hand-picked thumbnail is kept. */
export const AUTO_THUMBNAIL_MARKER = "-autothumb-";
export function shouldAutoThumbnail(d: { media_type: string; media_path: string | null; thumbnail_path: string | null }, mediaReplaced = false) {
  if (d.media_type !== "video" || !d.media_path) return false;
  if (!d.thumbnail_path) return true;
  return mediaReplaced && d.thumbnail_path.includes(AUTO_THUMBNAIL_MARKER);
}

/** Some browsers supply an empty/generic MIME type for MOV files. */
export function draftUploadMedia(file: { name: string; type: string; size?: number }) {
  if (file.size !== undefined && file.size > DRAFT_MEDIA_MAX_BYTES) throw new Error("This file is over 200 MB. Compress it, or add a content link instead.");
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const videoTypes: Record<string, string> = { mov: "video/quicktime", mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", ogv: "video/ogg" };
  const imageTypes: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };
  const contentType = videoTypes[ext] ?? imageTypes[ext] ?? file.type;
  if (!contentType.startsWith("video/") && !contentType.startsWith("image/")) throw new Error("Choose a video or photo file");
  const media_type = contentType.startsWith("video/") ? "video" : "image";
  return { contentType, media_type, ext: ext || (media_type === "video" ? "mp4" : "jpg") };
}

/** Accepts an http(s) content link (adding https:// when missing); anything else returns null. */
export function normalizeDraftLink(input: string | null | undefined): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export type ReviewDraftComment = { id: string; author_name: string | null; body: string; created_at: string; resolved?: boolean };
export type DraftContentLabel = "draft" | "example" | "redit";
export const draftContentLabelSchema = z.enum(["draft", "example", "redit"]);
export function draftContentLabel(value: string | null | undefined): "Draft" | "Example" | "Repurpose" {
  return value === "redit" ? "Repurpose" : value === "example" ? "Example" : "Draft";
}
/** Production is independent of labels, banners and approval decisions. */
export function draftInProduction(slug: string, draft: { in_production?: boolean | null }): boolean {
  return slug === "xavier-rudd" && draft.in_production === true;
}
/** Calendar-only dates keep their day regardless of the viewer's timezone. */
export function formatSuggestedLiveDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}
export type ReviewDraft = {
  updated_at?: string | null; created_at?: string | null; in_production?: boolean; suggested_live_date?: string | null;
  id: string; calendar_event_key: string | null; platform: string | null; media_url: string | null; media_type: string; thumbnail_url?: string | null;
  link_url: string | null; platforms?: string[] | null; caption: string; notes?: string; content_label?: DraftContentLabel; hide_banner?: boolean; approval_status: string; approved_at: string | null; approved_by_name: string | null;
  comments: ReviewDraftComment[];
};

type DraftOrderInput = { content_label?: string | null; hide_banner?: boolean | null; approval_status?: string | null; in_production?: boolean | null };

/**
 * Review-list rank: entries still showing the Draft tag come first, then approved
 * ones that still show it, then anything without the tag. Ties keep their saved order.
 */
export function draftReviewRank(d: DraftOrderInput): number {
  const showsTag = !d.hide_banner && (d.content_label == null || d.content_label === "draft");
  const approved = d.approval_status === "approved";
  if (showsTag && !approved) return 0;
  if (showsTag && approved) return 1;
  return 2;
}

/** Sorts drafts for display without mutating the input. */
export function sortDraftsBySuggestedDate<T extends { suggested_live_date?: string | null }>(drafts: T[]): T[] {
  return [...drafts].sort((a, b) => {
    const aDate = a.suggested_live_date || null;
    const bDate = b.suggested_live_date || null;
    if (!aDate) return bDate ? 1 : 0;
    if (!bDate) return -1;
    return aDate.localeCompare(bDate);
  });
}

/** Sorts drafts for display without mutating the input. */
export function sortDraftsForReview<T extends DraftOrderInput>(drafts: T[], productionLast = false): T[] {
  return [...drafts].sort((a, b) => {
    if (productionLast) {
      const productionOrder = Number(a.in_production === true) - Number(b.in_production === true);
      if (productionOrder !== 0) return productionOrder;
    }
    return draftReviewRank(a) - draftReviewRank(b);
  });
}

/** Tags shown on a Review card: the draft's own toggles when any are on, otherwise the linked calendar entry's. */
export function draftDisplayTags(draftPlatforms: string[] | null | undefined, eventPlatforms: string[] | null | undefined, legacy?: string | null): string[] {
  if (draftPlatforms?.length) return draftPlatforms;
  if (eventPlatforms?.length) return eventPlatforms;
  return legacy ? [legacy] : [];
}
