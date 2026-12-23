import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldUploadInPieces, uploadPercent } from "./resumable-upload-rules";

test("files over 6 MB upload in pieces, smaller ones in one go", () => {
  assert.equal(shouldUploadInPieces(6 * 1024 * 1024), false);
  assert.equal(shouldUploadInPieces(6 * 1024 * 1024 + 1), true);
});

test("progress never shows 100% before the upload is confirmed", () => {
  assert.equal(uploadPercent(0, 100), 0);
  assert.equal(uploadPercent(50, 100), 50);
  assert.equal(uploadPercent(100, 100), 99);
  assert.equal(uploadPercent(5, 0), 0);
});
