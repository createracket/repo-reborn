import { test } from "node:test";
import assert from "node:assert/strict";
import { reportPostSource } from "./report-post-link";

test("Fetched metrics retain the entered Instagram post URL", () => {
  assert.deepEqual(reportPostSource(" https://www.instagram.com/p/DeoOSTfEkxQ/?img_index=1 ", "instagram"), { post_url: "https://www.instagram.com/p/DeoOSTfEkxQ/?img_index=1", platform: "instagram" });
});
test("An empty source cannot be saved with fetched metrics", () => {
  assert.throws(() => reportPostSource(" ", "instagram"), /Enter a post URL first/);
});