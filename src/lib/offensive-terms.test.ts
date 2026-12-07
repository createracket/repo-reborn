import { describe, expect, it } from "vitest";
import { containsOffensiveTerms } from "./offensive-terms";
describe("containsOffensiveTerms", () => {
  it("flags obvious slurs and swearing", () => {
    expect(containsOffensiveTerms("you f*cking idiot")).toBe(true);
    expect(containsOffensiveTerms("great idea", "Shit name")).toBe(true);
  });
  it("ignores clean text and words containing terms", () => {
    expect(containsOffensiveTerms("Scunthorpe classic merch drop", "Dickens")).toBe(false);
    expect(containsOffensiveTerms(null, "")).toBe(false);
  });
});
