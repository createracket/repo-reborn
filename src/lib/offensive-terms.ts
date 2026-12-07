// Obvious offensive terms and slurs; matched as whole words (with simple plural/-ing endings).
const TERMS = [
  "fuck", "fucking", "fucker", "motherfucker", "shit", "bullshit", "cunt", "bitch", "bastard", "dick", "cock", "pussy",
  "asshole", "arsehole", "wanker", "twat", "slut", "whore", "nigger", "nigga", "faggot", "fag", "retard", "retarded",
  "spic", "chink", "gook", "kike", "wetback", "tranny", "dyke", "coon", "paki", "raghead", "towelhead", "abo", "boong",
  "nazi", "rape", "rapist", "kys",
];
const PATTERN = new RegExp(`\\b(?:${TERMS.join("|")})(?:s|es|ed|ing)?\\b`, "i");

/** True when the text contains an obvious offensive term or slur. */
export function containsOffensiveTerms(...texts: Array<string | null | undefined>) {
  return texts.some((text) => !!text && PATTERN.test(text.normalize("NFKD").replace(/[*@$0]/g, (c) => ({ "*": "u", "@": "a", "$": "s", "0": "o" } as Record<string, string>)[c])));
}
