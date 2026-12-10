export type ReportAggregatePost = {
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  followers: number | null;
  reach_pct: number | null;
  engagement_rate_pct: number | null;
  is_repost?: boolean | null;
};

/** Native repost results include the original post's results, so exclude them from report totals. */
export function withoutReposts<T extends { is_repost?: boolean | null }>(posts: T[]): T[] {
  return posts.filter((post) => !post.is_repost);
}

// Negative values are unavailable-metric sentinels from social scrapers.
const num = (value: number | null | undefined) => (value == null || value < 0 ? 0 : value);

export function sumReportTotals(posts: ReportAggregatePost[]) {
  return posts.reduce(
    (acc, post) => ({
      views: acc.views + num(post.views),
      likes: acc.likes + num(post.likes),
      comments: acc.comments + num(post.comments),
      shares: acc.shares + num(post.shares),
      saves: acc.saves + num(post.saves),
      followers: acc.followers + num(post.followers),
    }),
    { views: 0, likes: 0, comments: 0, shares: 0, saves: 0, followers: 0 },
  );
}

// Saved per-post ERs are follower-weighted; otherwise use the aggregate estimate.
export function computeReportEngagementPct(posts: ReportAggregatePost[]): number | null {
  const withEr = posts.filter((post) => post.engagement_rate_pct != null && post.engagement_rate_pct >= 0);
  if (withEr.length > 0) {
    const useFollowers = withEr.some((post) => num(post.followers) > 0);
    let weightSum = 0;
    let weighted = 0;
    withEr.forEach((post) => {
      const weight = useFollowers ? num(post.followers) : 1;
      if (weight <= 0) return;
      weightSum += weight;
      weighted += weight * (post.engagement_rate_pct as number);
    });
    if (weightSum > 0) return weighted / weightSum;
  }
  const totals = sumReportTotals(posts);
  const engagement = totals.likes + totals.comments + totals.shares + totals.saves;
  return totals.followers > 0 ? (engagement / totals.followers) * 0.4 * 100 : null;
}

export function computeReportReach(posts: ReportAggregatePost[]): number {
  return Math.round(
    posts.reduce(
      (total, post) => total + num(post.views) * ((post.reach_pct != null && post.reach_pct >= 0 ? post.reach_pct : 80) / 100),
      0,
    ),
  );
}

export function hasRealReportReach(posts: ReportAggregatePost[]): boolean {
  return posts.some((post) => post.reach_pct != null && post.reach_pct >= 0);
}
