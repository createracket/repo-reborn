import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CALENDAR_IDEA_CATEGORIES,
  CALENDAR_IDEA_CATEGORY_LABELS,
  calendarIdeaFeatureEnabled,
  calendarIdeaSubmissionSchema,
} from "./report-calendar-ideas";

test("Jungle is the only report with public calendar idea submissions", () => {
  assert.equal(calendarIdeaFeatureEnabled("jungle"), true);
  assert.equal(calendarIdeaFeatureEnabled("chats-socials"), false);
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
