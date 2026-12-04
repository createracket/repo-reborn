// Scope: only the Jungle report hides the creator title above the brand icons
// on its live post cards, so the cards open with the channel icons themselves.
const CREATOR_NAME_HIDDEN_REPORTS = new Set(["jungle"]);

export function hidesCreatorName(slug: string | null | undefined): boolean {
  return !!slug && CREATOR_NAME_HIDDEN_REPORTS.has(slug);
}
