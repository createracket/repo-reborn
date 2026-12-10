import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  computeReportEngagementPct,
  computeReportReach,
  hasRealReportReach,
  sumReportTotals,
  withoutReposts,
  type ReportAggregatePost,
} from "./report-aggregate-metrics";

function post(overrides: Partial<ReportAggregatePost> = {}): ReportAggregatePost {
  return {
    views: null,
    likes: null,
    comments: null,
    shares: null,
    saves: null,
    followers: null,
    reach_pct: null,
    engagement_rate_pct: null,
    is_repost: false,
    ...overrides,
  };
}

test("reposts are excluded from aggregate views and post counts but unmarked posts remain", () => {
  const posts = [post({ views: 100 }), post({ views: 900, is_repost: true }), post({ views: 25, is_repost: null })];
  const included = withoutReposts(posts);
  assert.equal(included.length, 2);
  assert.equal(sumReportTotals(included).views, 125);
});

test("repost reach and reach labels do not affect report totals", () => {
  const posts = [post({ views: 100, reach_pct: 50 }), post({ views: 1000, reach_pct: 100, is_repost: true })];
  const included = withoutReposts(posts);
  assert.equal(computeReportReach(included), 50);
  assert.equal(hasRealReportReach(withoutReposts([post({ reach_pct: 100, is_repost: true })])), false);
});

test("a repost's saved engagement rate cannot skew the weighted report engagement", () => {
  const posts = [
    post({ engagement_rate_pct: 2, followers: 1000 }),
    post({ engagement_rate_pct: 99, followers: 100, is_repost: true }),
  ];
  assert.equal(computeReportEngagementPct(withoutReposts(posts)), 2);
});

test("fallback engagement uses only likes, comments, shares and saves from non-reposts", () => {
  const posts = [
    post({ likes: 10, comments: 5, shares: 5, followers: 1000 }),
    post({ likes: 5000, comments: 5000, shares: 5000, saves: 5000, followers: 100, is_repost: true }),
  ];
  assert.equal(computeReportEngagementPct(withoutReposts(posts)), 0.8);
});

test("repost-only reports have zero performance totals and no estimated engagement", () => {
  const included = withoutReposts([post({ views: 500, likes: 50, followers: 1000, engagement_rate_pct: 10, is_repost: true })]);
  assert.deepEqual(sumReportTotals(included), { views: 0, likes: 0, comments: 0, shares: 0, saves: 0, followers: 0 });
  assert.equal(computeReportReach(included), 0);
  assert.equal(computeReportEngagementPct(included), null);
});
