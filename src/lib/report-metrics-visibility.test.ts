import assert from "node:assert/strict";
import { test } from "node:test";
import { showsReportMetrics } from "./report-metrics-visibility";

test("metric boxes show only on the posts tab", () => {
  assert.equal(showsReportMetrics("posts"), true);
  assert.equal(showsReportMetrics("calendar"), false);
  assert.equal(showsReportMetrics("listening"), false);
  assert.equal(showsReportMetrics("review"), false);
});
