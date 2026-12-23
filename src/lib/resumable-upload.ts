import { supabase } from "@/integrations/supabase/client";

import { RESUMABLE_UPLOAD_THRESHOLD_BYTES, uploadPercent } from "./resumable-upload-rules";

/**
 * Uploads a large file to a private bucket in 6 MB pieces, retrying each piece on a
 * weak connection. Browser only: call from an event handler.
 */
export async function uploadInPieces(opts: { bucket: string; path: string; file: File; contentType: string; onProgress?: (percent: number) => void }) {
  const { Upload } = await import("tus-js-client");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Your sign-in has expired. Refresh the page, sign in and try again.");
  const base = String(import.meta.env["VITE_SUPABASE_URL"] ?? "").replace(/\/$/, "");
  await new Promise<void>((resolve, reject) => {
    const upload = new Upload(opts.file, {
      endpoint: `${base}/storage/v1/upload/resumable`,
      retryDelays: [0, 2000, 5000, 10000, 20000, 30000],
      headers: { authorization: `Bearer ${token}`, "x-upsert": "false" },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: RESUMABLE_UPLOAD_THRESHOLD_BYTES,
      metadata: { bucketName: opts.bucket, objectName: opts.path, contentType: opts.contentType, cacheControl: "3600" },
      onProgress: (sent, total) => opts.onProgress?.(uploadPercent(sent, total)),
      onError: () => reject(new Error("The upload stopped before it finished. Check your connection and try again.")),
      onSuccess: () => resolve(),
    });
    upload.start();
  });
}
