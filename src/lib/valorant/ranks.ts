// Valorant competitive tiers as Riot numbers them: 0-2 unranked, 3 = Iron 1 ... 27 = Radiant.
// "Elo" here is the usual community scale: 100 points per division, Iron 1 at 0 RR = 0.

export const RANKS = ["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal"] as const;

export const MIN_TIER = 3;
export const RADIANT_TIER = 27;

export function isRanked(tier: number) {
  return tier >= MIN_TIER && tier <= RADIANT_TIER;
}

export function tierName(tier: number): string {
  if (!isRanked(tier)) return "Unranked";
  if (tier === RADIANT_TIER) return "Radiant";
  const i = tier - MIN_TIER;
  return `${RANKS[Math.floor(i / 3)]} ${(i % 3) + 1}`;
}

/** The rank family ("Gold"), used for colours. */
export function tierFamily(tier: number): string {
  if (!isRanked(tier)) return "Unranked";
  if (tier === RADIANT_TIER) return "Radiant";
  return RANKS[Math.floor((tier - MIN_TIER) / 3)];
}

export function toElo(tier: number, rr: number) {
  return (tier - MIN_TIER) * 100 + rr;
}

/**
 * The tier an elo value falls in. Immortal 3 has no RR ceiling (Radiant is a leaderboard
 * spot, not a number), so anything above it stays Immortal 3.
 */
export function eloToTier(elo: number) {
  const tier = MIN_TIER + Math.floor(Math.max(0, elo) / 100);
  return Math.min(tier, RADIANT_TIER - 1);
}

// Rough headshot % for a typical player in each rank family (Iron .. Radiant). Community
// tracker averages, rounded; good enough to say "above or below most players at your rank".
const TYPICAL_HS = [12, 14, 16, 18, 20, 22, 24, 26, 28];

/** Typical headshot % at this tier, or undefined for unranked. */
export function typicalHs(tier: number) {
  if (!isRanked(tier)) return undefined;
  return TYPICAL_HS[Math.min(Math.floor((tier - MIN_TIER) / 3), TYPICAL_HS.length - 1)];
}
