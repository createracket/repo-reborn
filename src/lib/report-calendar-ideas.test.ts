import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CALENDAR_IDEA_CATEGORIES,
  CALENDAR_IDEA_CATEGORY_LABELS,
  calendarIdeaCalendarEvents,
  calendarIdeaCalendarTag,
  calendarIdeaFeatureEnabled,
  calendarIdeaSubmissionSchema,
  calendarIdeaTimingLabel,
  mergeAcceptedIdeaEvent,
  splitCalendarIdeasByAccepted,
  acceptCalendarIdeaSchema,
} from "./report-calendar-ideas";

test("ideas kept in Key events leave the submitted ideas list", () => {
  const { pending, kept } = splitCalendarIdeasByAccepted([
    { id: "a", accepted: true },
    { id: "b", accepted: false },
    { id: "c" },
  ]);
  assert.deepEqual(kept.map((idea) => idea.id), ["a"]);
  assert.deepEqual(pending.map((idea) => idea.id), ["b", "c"]);
});

test("Jungle ideas allow either channel, both, or neither with both off by default", () => {
  const base = { slug: "jungle", category: "event", body: "An in-store event" };
  assert.deepEqual(calendarIdeaSubmissionSchema.parse(base).channels, []);
  for (const channels of [["Jungle Merch"], ["Merch Jungle"], ["Jungle Merch", "Merch Jungle"]]) {
    assert.deepEqual(calendarIdeaSubmissionSchema.parse({ ...base, channels }).channels, channels);
  }
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, channels: ["other"] }).success, false);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, channels: ["Jungle Merch", "Jungle Merch"] }).success, false);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, slug: "chats-socials", channels: ["Jungle Merch"] }).success, false);
});

test("dated ideas carry both selected channels onto the calendar", () => {
  const idea = calendarIdeaSubmissionSchema.parse({ slug: "jungle", category: "event", body: "Launch", date: "2026-12-15", channels: ["Jungle Merch", "Merch Jungle"] });
  assert.deepEqual(calendarIdeaCalendarEvents([{ ...idea, target_date: idea.date }])[0]?.brand_channels, {
    "Jungle Merch": { enabled: true }, "Merch Jungle": { enabled: true },
  });
});

test("calendar idea submissions stay limited to selected reports", () => {
  assert.equal(calendarIdeaFeatureEnabled("jungle"), true);
  assert.equal(calendarIdeaFeatureEnabled("tixel-brand-ads"), false);
});

test("visitors can choose exactly the six requested idea categories", () => {
  assert.deepEqual(Object.values(CALENDAR_IDEA_CATEGORY_LABELS), [
    "Event",
    "Website promo",
    "In-store promo",
    "Artist collab",
    "Creator collab",
    "General promo",
  ]);
  for (const category of CALENDAR_IDEA_CATEGORIES) {
    assert.equal(calendarIdeaSubmissionSchema.safeParse({ slug: "jungle", body: "A launch post", category }).success, true);
  }
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ slug: "jungle", body: "A launch post", category: "other" }).success, false);
});

test("the idea is required and the visitor name is optional", () => {
  const base = { slug: "jungle", category: "event" } as const;
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, body: "" }).success, false);
  const parsed = calendarIdeaSubmissionSchema.parse({ ...base, body: "  A launch event  " });
  assert.equal(parsed.body, "A launch event");
  assert.equal(parsed.name, "");
});

test("idea text is capped at 2,000 characters and names at 80", () => {
  const base = { slug: "jungle", category: "general_promo", body: "a" } as const;
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, body: "a".repeat(2000), name: "n".repeat(80) }).success, true);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, body: "a".repeat(2001) }).success, false);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, name: "n".repeat(81) }).success, false);
});

test("visitors can optionally choose one valid month or exact date", () => {
  const base = { slug: "jungle", category: "event", body: "A launch event" } as const;
  const undated = calendarIdeaSubmissionSchema.parse(base);
  assert.equal(undated.month, "");
  assert.equal(undated.date, "");
  assert.equal(calendarIdeaSubmissionSchema.parse({ ...base, month: "2027-01" }).month, "2027-01");
  assert.equal(calendarIdeaSubmissionSchema.parse({ ...base, date: "2027-01-15" }).date, "2027-01-15");
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, month: "2027-13" }).success, false);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, date: "2027-02-30" }).success, false);
  assert.equal(calendarIdeaSubmissionSchema.safeParse({ ...base, month: "2027-01", date: "2027-01-15" }).success, false);
});

test("only exact-date ideas become calendar entries with their short type label", () => {
  const exact = { body: "Launch party", category: "event", target_date: "2027-01-15" } as const;
  const monthOnly = { body: "Launch month", category: "website_promo", target_date: null } as const;
  const undated = { body: "Someday", category: "general_promo", target_date: null } as const;
  assert.deepEqual(calendarIdeaCalendarEvents([exact, monthOnly, undated]), [
    { date: "2027-01-15", label: "Launch party", idea_label: "Event" },
  ]);
});

test("long idea types use concise calendar labels", () => {
  assert.equal(calendarIdeaCalendarTag("event"), "Event");
  assert.equal(calendarIdeaCalendarTag("website_promo"), "Website");
  assert.equal(calendarIdeaCalendarTag("in_store_promo"), "In-store");
  assert.equal(calendarIdeaCalendarTag("artist_collab"), "Artist");
  assert.equal(calendarIdeaCalendarTag("creator_collab"), "Creator");
  assert.equal(calendarIdeaCalendarTag("general_promo"), "Promo");
  assert.equal(calendarIdeaCalendarTag(null), "Idea");
});

test("idea cards format exact dates and month-only choices without shifting timezones", () => {
  assert.equal(calendarIdeaTimingLabel({ target_date: "2027-01-15", target_month: null }), "15 January 2027");
  assert.equal(calendarIdeaTimingLabel({ target_date: null, target_month: "2027-01" }), "January 2027");
  assert.equal(calendarIdeaTimingLabel({ target_date: null, target_month: null }), null);
});

test("content ideas are enabled on Chats and Stand Atlantic reports", () => {
  assert.equal(calendarIdeaFeatureEnabled("chats-socials"), true);
  assert.equal(calendarIdeaFeatureEnabled("stat-socials"), true);
});

test("ticking creates one linked Key event without changing unsaved calendar rows", () => {
  const unsaved: { label: string; date: string; idea_id?: string } = { label: "Unsaved change", date: "" };
  const event = { label: "The Cribs ex-stock", date: "2026-12-08", idea_id: "idea-1" };
  const once = mergeAcceptedIdeaEvent([unsaved], "idea-1", event);
  assert.deepEqual(once, [event, unsaved]);
  assert.deepEqual(mergeAcceptedIdeaEvent(once, "idea-1", event), [event, unsaved]);
});

test("unticking removes only the corresponding Key event", () => {
  const other = { idea_id: "idea-2", label: "Other event" };
  assert.deepEqual(mergeAcceptedIdeaEvent([{ idea_id: "idea-1", label: "Accepted idea" }, other], "idea-1", null), [other]);
});

test("acceptance requires a boolean tick and validates the chosen calendar date", () => {
  const base = { reportId: "00000000-0000-4000-8000-000000000001", ideaId: "00000000-0000-4000-8000-000000000002" };
  assert.equal(acceptCalendarIdeaSchema.safeParse({ ...base, accepted: true, date: "2026-12-08" }).success, true);
  assert.equal(acceptCalendarIdeaSchema.safeParse({ ...base, accepted: true, date: "2026-02-30" }).success, false);
  assert.equal(acceptCalendarIdeaSchema.safeParse({ ...base, accepted: "true" }).success, false);
});

test("content ideas are enabled on the Xavier Rudd report", () => {
  assert.equal(calendarIdeaFeatureEnabled("xavier-rudd"), true);
});

test("dated ideas awaiting review show a TBC flag on Jungle and Xavier Rudd only", () => {
  const idea = { body: "Launch", category: "event" as const, target_date: "2027-01-15" };
  assert.deepEqual(calendarIdeaCalendarEvents([idea], "xavier-rudd")[0]?.platforms, ["TBC"]);
  assert.deepEqual(calendarIdeaCalendarEvents([idea], "jungle")[0]?.platforms, ["TBC"]);
  assert.equal("platforms" in (calendarIdeaCalendarEvents([idea], "chats-socials")[0] ?? {}), false);
  assert.deepEqual(calendarIdeaCalendarEvents([{ ...idea, target_date: null }], "jungle"), []);
});
