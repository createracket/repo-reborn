// Scope: only the Jungle report hides the creator's own label on its live post
// cards — no name and no handle — so the card opens with the icons that show
// where the post was made.
const CREATOR_LABEL_HIDDEN_REPORTS = new Set(["jungle"]);

export function hidesCreatorLabel(slug: string | null | undefined): boolean {
  return !!slug && CREATOR_LABEL_HIDDEN_REPORTS.has(slug);
}
