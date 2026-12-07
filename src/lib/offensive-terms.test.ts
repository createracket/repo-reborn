import assert from "node:assert/strict";
import { test } from "node:test";
import { containsOffensiveTerms } from "./offensive-terms";

test("flags obvious slurs and swearing", () => {
  assert.equal(containsOffensiveTerms("you f*cking idiot"), true);
  assert.equal(containsOffensiveTerms("great idea", "Shit name"), true);
});

test("ignores clean text and words containing terms", () => {
  assert.equal(containsOffensiveTerms("Scunthorpe classic merch drop", "Dickens"), false);
  assert.equal(containsOffensiveTerms(null, ""), false);
});
