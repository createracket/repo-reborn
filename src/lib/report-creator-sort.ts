export type ReportSortMode = "creator" | "latest" | "views" | "followers";

/**
 * "By creator" groups posts under a creator heading. When a report only shows a
 * single creator that grouping adds nothing, so the option is hidden entirely.
 */
export function showsByCreatorSort(creatorCount: number): boolean {
  return creatorCount > 1;
}

/**
 * A report that cannot group by creator never stays in that mode, even if something
 * (a calendar link, a saved preference) asked for it: it falls back to the
 * chronological "Latest first" ordering.
 */
export function resolveReportSortMode(
  mode: ReportSortMode,
  canGroupByCreator: boolean,
): ReportSortMode {
  return !canGroupByCreator && mode === "creator" ? "latest" : mode;
}
