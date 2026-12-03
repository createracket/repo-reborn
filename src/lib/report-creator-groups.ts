type ChannelCreator = { id: string; handle: string | null };

/** Group only Jungle's two brand accounts; the saved creator identities remain separate. */
export function reportCreatorGroups<T extends ChannelCreator>(slug: string, creators: T[]): Array<{ creator: T; accounts: T[] }> {
  if (slug !== "jungle") return creators.map((creator) => ({ creator, accounts: [creator] }));
  const brandAccounts = creators.filter((creator) => ["junglemerchandise", "merchjungle"].includes((creator.handle ?? "").replace(/^@/, "").toLowerCase()));
  if (brandAccounts.length !== 2) return creators.map((creator) => ({ creator, accounts: [creator] }));
  const first = brandAccounts[0];
  if (!first) return [];
  const ids = new Set(brandAccounts.map((creator) => creator.id));
  return creators.flatMap((creator) => creator.id === first.id ? [{ creator, accounts: brandAccounts }] : ids.has(creator.id) ? [] : [{ creator, accounts: [creator] }]);
}