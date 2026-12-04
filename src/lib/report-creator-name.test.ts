import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { hidesCreatorName } from "./report-creator-name";

describe("creator title on live post cards", () => {
  test("only the Jungle report hides the creator title for now", () => {
    assert.equal(hidesCreatorName("jungle"), true);
    assert.equal(hidesCreatorName("chats-socials"), false);
    assert.equal(hidesCreatorName("stat-socials"), false);
    assert.equal(hidesCreatorName("tixel-report"), false);
    assert.equal(hidesCreatorName(null), false);
  });
});
