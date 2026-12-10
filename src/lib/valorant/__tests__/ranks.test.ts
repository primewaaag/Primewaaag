import { describe, expect, it } from "vitest";
import { eloToTier, isRanked, tierName, toElo } from "../ranks";

describe("ranks", () => {
  it("names tiers the way the game does", () => {
    expect(tierName(3)).toBe("Iron 1");
    expect(tierName(13)).toBe("Gold 2");
    expect(tierName(26)).toBe("Immortal 3");
    expect(tierName(27)).toBe("Radiant");
    expect(tierName(0)).toBe("Unranked");
  });

  it("uses 100 points per division from Iron 1", () => {
    expect(toElo(3, 0)).toBe(0);
    expect(toElo(13, 40)).toBe(1040);
    expect(eloToTier(1040)).toBe(13);
    expect(eloToTier(1099)).toBe(13);
    expect(eloToTier(1100)).toBe(14);
  });

  it("never goes below Iron 1 or above Immortal 3", () => {
    expect(eloToTier(-50)).toBe(3);
    expect(eloToTier(99_999)).toBe(26);
    expect(isRanked(2)).toBe(false);
    expect(isRanked(27)).toBe(true);
  });
});
