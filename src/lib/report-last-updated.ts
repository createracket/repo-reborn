type UpdatedEntry = { updated_at?: string | null; created_at?: string | null };

/** Uses saved timestamps, never a viewer's current time or signed-media expiry. */
export function latestReportUpdate(publishedAt: string | null, posts: UpdatedEntry[], drafts: UpdatedEntry[]): Date | null {
  const timestamps = [publishedAt, ...posts.map((p) => p.updated_at ?? p.created_at), ...drafts.map((d) => d.updated_at ?? d.created_at)]
    .flatMap((value) => {
      const time = value ? Date.parse(value) : NaN;
      return Number.isFinite(time) ? [time] : [];
    });
  return timestamps.length ? new Date(Math.max(...timestamps)) : null;
}