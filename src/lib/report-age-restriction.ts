/** Unrelated fetch failures must not erase a previously confirmed restriction. */
export function reportAgeRestrictionPatch(result: { ok: boolean; ageRestricted?: boolean }) {
  if (result.ageRestricted === true) return { age_restricted: true };
  if (result.ok) return { age_restricted: false };
  return {};
}