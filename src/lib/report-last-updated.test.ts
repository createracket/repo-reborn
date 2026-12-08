import { test } from "node:test";
import { strict as assert } from "node:assert";
import { latestReportUpdate } from "./report-last-updated";

test("draft uploads on 8 December supersede live post updates on 7 December", () => {
  assert.equal(latestReportUpdate("2026-11-17T08:21:58Z", [{ updated_at: "2026-12-07T00:51:36Z" }], [{ updated_at: "2026-12-08T04:45:28Z" }])?.toISOString(), "2026-12-08T04:45:28.000Z");
});
test("later caption, notes or media edits advance the saved draft update date", () => {
  assert.equal(latestReportUpdate(null, [], [{ created_at: "2026-12-07T00:00:00Z", updated_at: "2026-12-08T05:00:00Z" }])?.toISOString(), "2026-12-08T05:00:00.000Z");
});
test("reports without drafts keep using the most recent live post or publication", () => {
  assert.equal(latestReportUpdate("2026-12-06T00:00:00Z", [{ updated_at: "2026-12-07T00:00:00Z" }], [])?.toISOString(), "2026-12-07T00:00:00.000Z");
});
test("empty and invalid saved dates never produce an invalid date", () => {
  assert.equal(latestReportUpdate(null, [{ updated_at: "invalid" }], []), null);
});