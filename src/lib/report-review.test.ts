import { test } from "node:test";
import { strict as assert } from "node:assert";
import { sortDraftsBySuggestedDate, formatSuggestedLiveDate, reviewEnabled, calendarEventKey, findCalendarEvent, reviewCommentSchema, reviewApproveSchema, draftDecisionPatch, normalizeDraftLink, draftDisplayTags, draftReviewRank, sortDraftsForReview, draftUploadMedia, draftContentLabelSchema, draftContentLabel, shouldAutoThumbnail, draftInProduction } from "./report-review";

test("Xavier Rudd production tag works independently with every content label and hidden banners", () => {
  for (const content_label of ["draft", "example", "redit"] as const) {
    const draft = { content_label, in_production: true, hide_banner: true, approval_status: "approved" };
    assert.equal(draftInProduction("xavier-rudd", draft), true);
    assert.equal(draft.content_label, content_label);
    assert.equal(draft.approval_status, "approved");
  }
});
test("Production tag is off by default, reversible and limited to Xavier Rudd", () => {
  assert.equal(draftInProduction("xavier-rudd", {}), false);
  assert.equal(draftInProduction("xavier-rudd", { in_production: false }), false);
  assert.equal(draftInProduction("jungle", { in_production: true }), false);
});

test("Content labels accept draft, example and redit only", () => {
  assert.equal(draftContentLabelSchema.parse("draft"), "draft");
  assert.equal(draftContentLabelSchema.parse("example"), "example");
  assert.equal(draftContentLabelSchema.parse("redit"), "redit");
  assert.equal(draftContentLabel("redit"), "Repurpose");
  assert.equal(draftContentLabelSchema.safeParse("approved").success, false);
});
test("Repurpose labels preserve decisions and do not take Draft sorting priority", () => {
  const redit = { id: "redit", content_label: "redit", hide_banner: false, approval_status: "pending" };
  const draft = { id: "draft", content_label: "draft", hide_banner: false, approval_status: "approved" };
  assert.deepEqual(sortDraftsForReview([redit, draft]).map((d) => d.id), ["draft", "redit"]);
  assert.equal(redit.approval_status, "pending");
});
test("YT Shorts is displayed independently of YT and linked calendar tags", () => {
  assert.deepEqual(draftDisplayTags(["YT Shorts"], ["YT"]), ["YT Shorts"]);
  assert.deepEqual(draftDisplayTags(["YT", "YT Shorts"], null), ["YT", "YT Shorts"]);
});
test("Examples do not take priority over Draft-tagged content or change approval", () => {
  const example = { id: "example", content_label: "example", hide_banner: false, approval_status: "approved" };
  const draft = { id: "draft", content_label: "draft", hide_banner: false, approval_status: "pending" };
  assert.deepEqual(sortDraftsForReview([example, draft]).map((d) => d.id), ["draft", "example"]);
  assert.equal(example.approval_status, "approved");
});

test("Hold explicitly marks content as not approved and clears approval details", () => {
  const decision = reviewApproveSchema.parse({ draftId: "00000000-0000-4000-8000-000000000000", approved: false, held: true });
  assert.deepEqual(draftDecisionPatch(decision, "2026-12-07T01:20:00Z"), { approval_status: "hold", approved_at: null, approved_by_name: null });
});
test("Approval replaces hold and removing hold returns to pending", () => {
  assert.equal(draftDecisionPatch({ approved: true, held: false, name: "" }, "2026-12-07T01:20:00Z").approval_status, "approved");
  assert.deepEqual(draftDecisionPatch({ approved: false, held: false, name: "" }, "2026-12-07T01:20:00Z"), { approval_status: "pending", approved_at: null, approved_by_name: null });
});
test("Conflicting hold and approval are rejected; older approval requests still work", () => {
  const draftId = "00000000-0000-4000-8000-000000000000";
  assert.equal(reviewApproveSchema.safeParse({ draftId, approved: true, held: true }).success, false);
  assert.equal(reviewApproveSchema.parse({ draftId, approved: true }).held, false);
});

test("MOV uploads with a generic file type are saved as playable videos", () => {
  assert.deepEqual(draftUploadMedia({ name: "Chats.MOV", type: "application/octet-stream" }), { contentType: "video/quicktime", media_type: "video", ext: "mov" });
});
test("MP4 uploads with no file type are saved as videos", () => {
  assert.equal(draftUploadMedia({ name: "Chats.mp4", type: "" }).media_type, "video");
});
test("Photos remain images and unrelated files cannot become draft media", () => {
  assert.equal(draftUploadMedia({ name: "cover.png", type: "image/png" }).media_type, "image");
  assert.throws(() => draftUploadMedia({ name: "notes.pdf", type: "application/pdf" }));
});

test("Xavier Rudd supports Draft Content review", () => {
  assert.equal(reviewEnabled("xavier-rudd"), true);
});
test("Review tab remains limited to selected reports", () => {
  assert.equal(reviewEnabled("chats-socials"), true);
  assert.equal(reviewEnabled("tixel-brand-ads"), true);
  assert.equal(reviewEnabled("jungle"), true);
  assert.equal(reviewEnabled("tixel-report"), false);
  assert.equal(reviewEnabled("stat-socials"), false);
});
test("Draft links resolve to the calendar entry and its platform tags", () => {
  const events = [{ date: "2026-11-10", time: "17:00", label: "Tour post", platforms: ["IG", "FB"] }];
  const key = calendarEventKey(events[0]);
  assert.deepEqual(findCalendarEvent(events, key)?.platforms, ["IG", "FB"]);
  assert.equal(findCalendarEvent(events, "nope"), null);
});
test("Comments are required and capped at 1000 characters", () => {
  const id = "00000000-0000-4000-8000-000000000000";
  assert.equal(reviewCommentSchema.safeParse({ draftId: id, body: " " }).success, false);
  assert.equal(reviewCommentSchema.safeParse({ draftId: id, body: "x".repeat(1001) }).success, false);
  assert.equal(reviewCommentSchema.safeParse({ draftId: id, body: "Change caption" }).success, true);
});
test("Draft content links accept web links only", () => {
  assert.equal(normalizeDraftLink("dropbox.com/s/abc"), "https://dropbox.com/s/abc");
  assert.equal(normalizeDraftLink("https://drive.google.com/x"), "https://drive.google.com/x");
  assert.equal(normalizeDraftLink("javascript:alert(1)"), null);
  assert.equal(normalizeDraftLink("   "), null);
});
test("Draft toggles are used first, then the linked calendar entry's tags", () => {
  assert.deepEqual(draftDisplayTags(["IG", "TBC"], ["TT"]), ["IG", "TBC"]);
  assert.deepEqual(draftDisplayTags([], ["TT", "FB"]), ["TT", "FB"]);
  assert.deepEqual(draftDisplayTags([], null), []);
});
test("Draft-tagged entries sort ahead of approved and untagged ones", () => {
  const drafts = [
    { id: "untagged-approved", hide_banner: true, approval_status: "approved" },
    { id: "tagged-approved", hide_banner: false, approval_status: "approved" },
    { id: "tagged-pending", hide_banner: false, approval_status: "pending" },
    { id: "tagged-amends", hide_banner: false, approval_status: "amends" },
    { id: "untagged-pending", hide_banner: true, approval_status: "pending" },
  ];
  assert.deepEqual(
    sortDraftsForReview(drafts).map((d) => d.id),
    ["tagged-pending", "tagged-amends", "tagged-approved", "untagged-approved", "untagged-pending"],
  );
  assert.equal(draftReviewRank({ hide_banner: false, approval_status: "pending" }), 0);
  assert.equal(draftReviewRank({ hide_banner: false, approval_status: "approved" }), 1);
  assert.equal(draftReviewRank({ hide_banner: true, approval_status: "approved" }), 2);
  assert.equal(sortDraftsForReview(drafts).length, drafts.length, "sorting must not drop entries");
});

test("Live Review puts all In production entries last regardless of label or approval", () => {
  const drafts = [
    { id: "production-draft", in_production: true, content_label: "draft", approval_status: "pending" },
    { id: "ready-example", in_production: false, content_label: "example", approval_status: "pending" },
    { id: "production-approved", in_production: true, content_label: "draft", approval_status: "approved" },
    { id: "ready-draft", content_label: "draft", approval_status: "pending" },
    { id: "production-repurpose", in_production: true, content_label: "redit", hide_banner: true },
  ];
  assert.deepEqual(sortDraftsForReview(drafts, true).map((d) => d.id), [
    "ready-draft", "ready-example", "production-draft", "production-approved", "production-repurpose",
  ]);
  assert.equal(drafts[0]?.id, "production-draft", "sorting does not mutate saved order");
  assert.equal(sortDraftsForReview(drafts)[0]?.id, "production-draft", "admin ordering stays unchanged");
  const ready = drafts.map((d) => ({ ...d, in_production: false }));
  assert.equal(sortDraftsForReview(ready, true)[0]?.id, "production-draft", "switching production off restores normal priority");
});

test("Draft uploads over 200 MB are refused with a clear message; 200 MB is allowed", () => {
  assert.throws(() => draftUploadMedia({ name: "a.mp4", type: "video/mp4", size: 200 * 1024 * 1024 + 1 }), /over 200 MB/);
  assert.equal(draftUploadMedia({ name: "a.mp4", type: "video/mp4", size: 200 * 1024 * 1024 }).media_type, "video");
});
test("Uploaded videos get an automatic thumbnail unless one was chosen by hand", () => {
  const v = { media_type: "video", media_path: "r/a.mp4" };
  assert.equal(shouldAutoThumbnail({ ...v, thumbnail_path: null }), true);
  assert.equal(shouldAutoThumbnail({ ...v, thumbnail_path: "r/a-thumb-1.jpg" }), false);
  assert.equal(shouldAutoThumbnail({ ...v, thumbnail_path: "r/a-thumb-1.jpg" }, true), false);
  assert.equal(shouldAutoThumbnail({ ...v, thumbnail_path: "r/a-autothumb-1.jpg" }, true), true);
  assert.equal(shouldAutoThumbnail({ media_type: "image", media_path: "r/a.jpg", thumbnail_path: null }), false);
  assert.equal(shouldAutoThumbnail({ media_type: "video", media_path: null, thumbnail_path: null }), false);
});

test("Suggested Live Date retains the entered calendar day and hides empty dates", () => {
  assert.equal(formatSuggestedLiveDate("2026-12-23"), "23 Dec 2026");
  assert.equal(formatSuggestedLiveDate("2027-01-01"), "01 Jan 2027");
  assert.equal(formatSuggestedLiveDate(null), null);
  assert.equal(formatSuggestedLiveDate(""), null);
});

test("Suggested date ordering puts soonest first across months and years regardless of draft status", () => {
  const drafts = [
    { id: "next-year", suggested_live_date: "2027-01-01", content_label: "draft" },
    { id: "later", suggested_live_date: "2026-12-31", content_label: "draft" },
    { id: "soonest", suggested_live_date: "2026-11-30", in_production: true, content_label: "example" },
  ];
  assert.deepEqual(sortDraftsBySuggestedDate(drafts).map((d) => d.id), ["soonest", "later", "next-year"]);
  assert.equal(drafts[0]?.id, "next-year", "display sorting does not mutate drafts");
});

test("Suggested date ordering keeps undated drafts last and preserves ties", () => {
  const drafts = [
    { id: "no-date", suggested_live_date: null },
    { id: "first-tie", suggested_live_date: "2026-12-23" },
    { id: "empty-date", suggested_live_date: "" },
    { id: "second-tie", suggested_live_date: "2026-12-23" },
    { id: "missing-date" },
  ];
  assert.deepEqual(sortDraftsBySuggestedDate(drafts).map((d) => d.id), ["first-tie", "second-tie", "no-date", "empty-date", "missing-date"]);
});
