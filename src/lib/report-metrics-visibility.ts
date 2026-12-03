export type ReportView = "posts" | "calendar" | "listening" | "review";

/**
 * The metric boxes (total views, reach, engagement, creators, live posts) belong to the
 * Posts tab only. Calendar, Listening and Review hide them so those views stay readable
 * at a glance; the "Since / Last updated" line remains on every tab.
 */
export function showsReportMetrics(view: ReportView | string): boolean {
  return view === "posts";
}
