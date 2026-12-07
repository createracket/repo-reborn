import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveReportSortMode, showsByCreatorSort } from "./report-creator-sort";

test("by creator is offered only when a report shows more than one creator", () => {
  assert.equal(showsByCreatorSort(0), false);
  assert.equal(showsByCreatorSort(1), false);
  assert.equal(showsByCreatorSort(2), true);
  assert.equal(showsByCreatorSort(9), true);
});

test("a single-creator report falls back to latest first", () => {
  assert.equal(resolveReportSortMode("creator", false), "latest");
  assert.equal(resolveReportSortMode("views", false), "views");
  assert.equal(resolveReportSortMode("latest", false), "latest");
  assert.equal(resolveReportSortMode("creator", true), "creator");
});
