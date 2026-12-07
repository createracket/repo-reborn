import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { formatReportPostDate } from "./report-post-date";

describe("saved post publication date", () => {
  test("formats 1 December 2026 with the requested two-digit day and year", () => {
    assert.equal(formatReportPostDate("2026-12-01T00:00:00Z"), "01 Dec 26");
  });
  test("does not invent a publication date for missing or invalid values", () => {
    assert.equal(formatReportPostDate(null), null);
    assert.equal(formatReportPostDate("invalid"), null);
  });
});