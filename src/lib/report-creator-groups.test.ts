import { test } from "node:test";
import assert from "node:assert/strict";
import { reportCreatorGroups } from "./report-creator-groups";

const creators = [
  { id: "b2b", handle: "junglemerchandise" },
  { id: "b2c", handle: "merchjungle" },
  { id: "other", handle: "artist" },
];

test("Jungle combines B2B and B2C into one entry while retaining both account ids", () => {
  const groups = reportCreatorGroups("jungle", creators);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0]?.accounts.map((account) => account.id), ["b2b", "b2c"]);
  assert.equal(groups[1]?.creator.id, "other");
});

test("Other reports keep their creator entries separate", () => {
  assert.equal(reportCreatorGroups("tixel-socials", creators).length, 3);
});

test("A single Jungle channel remains an ordinary creator entry", () => {
  assert.equal(reportCreatorGroups("jungle", creators.slice(0, 1))[0]?.accounts.length, 1);
});