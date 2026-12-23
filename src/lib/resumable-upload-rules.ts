/** Files above this size upload in pieces, so a dropped connection resumes instead of starting again. */
export const RESUMABLE_UPLOAD_THRESHOLD_BYTES = 6 * 1024 * 1024;

export function shouldUploadInPieces(size: number) {
  return size > RESUMABLE_UPLOAD_THRESHOLD_BYTES;
}

/** Whole-number percentage, capped at 99 until the upload is confirmed complete. */
export function uploadPercent(sent: number, total: number) {
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(99, Math.floor((sent / total) * 100)));
}
