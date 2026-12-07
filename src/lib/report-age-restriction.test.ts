import { test } from "node:test";
import assert from "node:assert/strict";
import { reportAgeRestrictionPatch } from "./report-age-restriction";

test("age restrictions are retained when no content can be fetched", () => {
  assert.deepEqual(reportAgeRestrictionPatch({ ok: false, ageRestricted: true }), { age_restricted: true });
});
test("partial age-restricted metrics still trigger the admin warning", () => {
  assert.deepEqual(reportAgeRestrictionPatch({ ok: true, ageRestricted: true }), { age_restricted: true });
});
test("a successful unrestricted fetch clears the restriction", () => {
  assert.deepEqual(reportAgeRestrictionPatch({ ok: true }), { age_restricted: false });
});
test("ordinary fetch failures preserve the saved restriction status", () => {
  assert.deepEqual(reportAgeRestrictionPatch({ ok: false }), {});
});