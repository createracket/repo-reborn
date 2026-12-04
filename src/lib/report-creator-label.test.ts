import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { hidesCreatorLabel } from "./report-creator-label";

describe("creator label on live post cards", () => {
  test("only the Jungle report hides the creator name and handle for now", () => {
    assert.equal(hidesCreatorLabel("jungle"), true);
    assert.equal(hidesCreatorLabel("chats-socials"), false);
    assert.equal(hidesCreatorLabel("stat-socials"), false);
    assert.equal(hidesCreatorLabel("tixel-report"), false);
    assert.equal(hidesCreatorLabel(null), false);
  });
});
