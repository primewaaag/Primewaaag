import { describe, expect, it } from "vitest";
import { parsePlayerSlug, parseRiotId, playerPath } from "../riot-id";

describe("parseRiotId", () => {
  it("splits name and tag at the last #", () => {
    expect(parseRiotId("  Some Name#EUW1 ")).toEqual({ name: "Some Name", tag: "EUW1" });
    expect(parseRiotId("we#ird#123")).toEqual({ name: "we#ird", tag: "123" });
  });

  it("accepts letters and digits from any script in the tag", () => {
    expect(parseRiotId("Spieler#ÄÖÜ")).toEqual({ name: "Spieler", tag: "ÄÖÜ" });
  });

  it("rejects ids Riot can't have", () => {
    for (const bad of [null, undefined, "", "NoTag", "#TAG", "ab#TAG", "x".repeat(17) + "#TAG", "Name#AB", "Name#TOOLONG", "Name#A-B1"]) {
      expect(parseRiotId(bad)).toBeNull();
    }
  });
});

describe("player slugs", () => {
  it("round-trips names with dashes, spaces and accents", () => {
    for (const [name, tag] of [
      ["Primewaaag", "1234"],
      ["dash-in-name", "EUW"],
      ["Zoë Space", "ÉTÉ1"],
    ]) {
      const slug = playerPath(name, tag).split("/").pop()!;
      expect(parsePlayerSlug(slug)).toEqual({ name, tag });
      expect(parsePlayerSlug(decodeURIComponent(slug))).toEqual({ name, tag });
    }
  });

  it("rejects slugs without a tag", () => {
    expect(parsePlayerSlug("NoTagHere")).toBeNull();
    expect(parsePlayerSlug("%E0%A4%A")).toBeNull(); // broken encoding doesn't throw
  });
});
