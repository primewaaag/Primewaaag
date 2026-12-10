import { describe, expect, it } from "vitest";
import { estimateMmr } from "../estimate";
import type { Account, Match, MatchPlayer, RankChange } from "../henrik";

// Fixtures: a Gold 2 player at 40 RR (elo 1040) in act "a2", newest game first everywhere.

const GOLD_2 = 13;
const GOLD_3 = 14;
const DIAMOND_2 = 19;
const IMMORTAL_1 = 24;

const account: Account = { puuid: "me", name: "Tester", tag: "TEST", region: "eu", level: 100 };

function history(changes: number[], opts: { tier?: number; rr?: number; season?: string } = {}): RankChange[] {
  const tier = opts.tier ?? GOLD_2;
  const rr = opts.rr ?? 40;
  return changes.map((change, i) => ({
    matchId: `m${i}`,
    tier,
    rr,
    change,
    elo: tier * 100 + rr,
    season: opts.season ?? "a2",
    date: new Date(Date.UTC(2026, 11, 10) - i * 3_600_000).toISOString(),
  }));
}

function player(over: Partial<MatchPlayer> & Pick<MatchPlayer, "puuid">): MatchPlayer {
  return {
    name: over.puuid,
    tag: "0000",
    team: "Red",
    party: over.puuid, // solo unless a test says otherwise
    tier: GOLD_3,
    score: 100,
    kills: 15,
    deaths: 15,
    assists: 5,
    headshots: 10,
    bodyshots: 30,
    legshots: 5,
    ...over,
  };
}

/** A match where the other nine players all have `lobbyTier`. */
function match(i: number, opts: { lobbyTier?: number; myScore?: number; myTier?: number; mate?: number } = {}): Match {
  const others = Array.from({ length: 9 }, (_, k) =>
    player({ puuid: `p${i}-${k}`, team: k < 4 ? "Red" : "Blue", tier: opts.lobbyTier ?? GOLD_3 }),
  );
  // optionally: the first teammate queued with me and has another rank
  if (opts.mate !== undefined) Object.assign(others[0], { party: "duo", tier: opts.mate });
  const me = player({
    puuid: "me",
    tier: opts.myTier ?? GOLD_2,
    score: opts.myScore ?? 100,
    party: opts.mate !== undefined ? "duo" : "me",
  });
  return {
    id: `m${i}`,
    map: "Ascent",
    startedAt: new Date(Date.UTC(2026, 11, 10) - i * 3_600_000).toISOString(),
    roundsPlayed: 21,
    players: [me, ...others],
    rounds: { Red: 13, Blue: 8 },
    winner: "Red",
  };
}

const alternating = (n: number, win: number, loss: number) => Array.from({ length: n }, (_, i) => (i % 2 ? -loss : win));

describe("estimateMmr", () => {
  it("matches the worked example in the 'How my hidden MMR checker works' note", () => {
    // 12 lobbies of Gold 3 (1,150), +24 / −16 RR, and 10% more combat score than the lobby
    const matches = Array.from({ length: 12 }, (_, i) => match(i, { myScore: 110 }));
    const r = estimateMmr(account, history(alternating(12, 24, 16)), matches);

    expect(r.current).toMatchObject({ name: "Gold 2", elo: 1040 });
    expect(r.signals.lobby).toMatchObject({ elo: 1150, games: 12 });
    expect(r.signals.rr).toMatchObject({ avgWin: 24, avgLoss: 16, offset: 64 });
    expect(r.signals.perf).toMatchObject({ acs: 10, offset: 15 });
    // 0.56 × 1150 + 0.44 × 1104 + 15 = 1144.76
    expect(r.estimate).toMatchObject({ elo: 1145, name: "Gold 3", diff: 105, confidence: "high" });
    expect(r.estimate?.verdict).toMatch(/1\.1 divisions above/);
  });

  it("uses RR alone when there are no match details", () => {
    const r = estimateMmr(account, history(alternating(8, 24, 16)), []);
    expect(r.signals.lobby).toBeNull();
    expect(r.estimate).toMatchObject({ elo: 1104, confidence: "medium" });
    expect(r.notes.join(" ")).toMatch(/RR changes only/);
  });

  it("caps the RR signal at three divisions", () => {
    const r = estimateMmr(account, history(alternating(10, 50, 1)), []);
    expect(r.signals.rr?.offset).toBe(300);
  });

  it("leaves out RR penalties and corrections", () => {
    const r = estimateMmr(account, history([...alternating(8, 20, 20), -80]), []);
    expect(r.signals.rr).toMatchObject({ avgWin: 20, avgLoss: 20, offset: 0 });
    expect(r.notes.join(" ")).toMatch(/1 game with unusual RR swings/);
  });

  it("skips lobbies set by a party member a full rank away", () => {
    const matches = [
      ...Array.from({ length: 6 }, (_, i) => match(i)),
      ...Array.from({ length: 4 }, (_, i) => match(6 + i, { lobbyTier: DIAMOND_2, mate: DIAMOND_2 })),
    ];
    const r = estimateMmr(account, history(alternating(10, 20, 20)), matches);
    expect(r.signals.lobby).toMatchObject({ elo: 1150, games: 6 });
    expect(r.notes.join(" ")).toMatch(/Skipped 4 lobbies/);
  });

  it("takes the median lobby, so one odd lobby can't drag the estimate", () => {
    const matches = [match(0, { lobbyTier: DIAMOND_2 }), ...Array.from({ length: 8 }, (_, i) => match(i + 1))];
    const r = estimateMmr(account, history(alternating(9, 20, 20)), matches);
    expect(r.signals.lobby?.elo).toBe(1150);
  });

  it("leaves out games from the previous act", () => {
    const h = [...history(alternating(6, 25, 15)), ...history(alternating(6, 10, 30), { season: "a1" })];
    h.forEach((x, i) => (x.date = new Date(Date.UTC(2026, 11, 10) - i * 3_600_000).toISOString()));
    const r = estimateMmr(account, h, []);
    expect(r.signals.rr).toMatchObject({ avgWin: 25, avgLoss: 15 });
    expect(r.notes.join(" ")).toMatch(/6 games from the previous act/);
  });

  it("only counts the RR signal half from Immortal up", () => {
    const h = history(alternating(8, 24, 16), { tier: IMMORTAL_1, rr: 50 });
    const r = estimateMmr(account, h, []);
    expect(r.estimate?.elo).toBe((IMMORTAL_1 - 3) * 100 + 50 + 32);
    expect(r.progress.winsToRankUp).toBeUndefined();
  });

  it("gives no estimate without ranked games", () => {
    const r = estimateMmr(account, [], []);
    expect(r.current).toBeNull();
    expect(r.estimate).toBeNull();
  });
});
