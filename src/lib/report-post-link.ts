/** Metrics and their source link must be persisted together. */
export function reportPostSource<T extends string>(url: string, platform: T) {
  const post_url = url.trim();
  if (!post_url) throw new Error("Enter a post URL first");
  return { post_url, platform };
}