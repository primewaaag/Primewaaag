// Hidden MMR estimate. Riot never shows MMR, so this reads it off two things it does show:
//
// 1. Lobby rank. Matchmaking builds lobbies around MMR, not visible rank, so the average
//    rank of everyone else in your recent games is the most direct look at it.
// 2. RR swing. When your MMR sits above your rank, wins give more RR than losses take
//    (+28 / -12); below it, the other way round. Even gains and losses mean they match.
//
// Both are blended into one number on the usual 100-points-per-division scale.

import type { Account, Match, RankChange } from "./henrik";
import { eloToTier, isRanked, tierName, toElo, RADIANT_TIER } from "./ranks";

const RR_WEIGHT = 8; // elo per RR point of win/loss imbalance
const RR_CAP = 300; // the RR swing alone never moves the estimate more than 3 divisions
const NEUTRAL_RR = 20; // a typical even-MMR gain or loss, used when only wins or only losses exist

export type Confidence = "low" | "medium" | "high";

export type ScoreLine = {
  name: string;
  tag: string;
  you: boolean;
  agent?: string;
  agentIcon?: string;
  tier: number;
  kills: number;
  deaths: number;
  assists: number;
  acs: number; // average combat score per round
  hs?: number; // headshot % of all hits, when there were hits
};

export type TeamBoard = { id: string; you: boolean; won?: boolean; rounds?: number; players: ScoreLine[] };

export type GameRow = {
  matchId: string;
  agent?: string;
  agentIcon?: string;
  kda?: string;
  acs?: number;
  /** both teams, your team first, each sorted by ACS */
  teams?: TeamBoard[];
  map?: string;
  date?: string;
  result?: "win" | "loss" | "draw";
  score?: string;
  change?: number;
  lobbyTier?: number;
  lobbyName?: string;
};

export type MmrResult = {
  player: { name: string; tag: string; region: string; level: number; card?: string };
  current: { tier: number; name: string; rr: number; elo: number } | null;
  estimate: {
    elo: number;
    tier: number;
    name: string;
    diff: number; // estimate minus current, in elo (100 = one division)
    percent: number; // diff as a share of your rank's place on the ladder (Iron 1 = 0)
    confidence: Confidence;
    verdict: string;
  } | null;
  signals: {
    lobby: { elo: number; name: string; games: number } | null;
    rr: { avgWin: number; avgLoss: number; wins: number; losses: number; offset: number } | null;
  };
  games: GameRow[];
};

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Average elo of everyone else in one match, or undefined if nobody else was ranked. */
function lobbyElo(m: Match, puuid: string) {
  const others = m.players.filter((p) => p.puuid !== puuid && isRanked(p.tier));
  if (!others.length) return undefined;
  return avg(others.map((p) => toElo(p.tier, 50))); // mid-division: we don't know their RR
}

function resultFor(m: Match, puuid: string): GameRow["result"] {
  const me = m.players.find((p) => p.puuid === puuid);
  if (!me) return undefined;
  if (m.winner) return m.winner === me.team ? "win" : "loss";
  const mine = m.rounds[me.team];
  const theirs = Object.entries(m.rounds).find(([t]) => t !== me.team)?.[1];
  if (mine === undefined || theirs === undefined) return undefined;
  return mine === theirs ? "draw" : mine > theirs ? "win" : "loss";
}

function scoreFor(m: Match, puuid: string) {
  const me = m.players.find((p) => p.puuid === puuid);
  if (!me) return undefined;
  const mine = m.rounds[me.team];
  const theirs = Object.entries(m.rounds).find(([t]) => t !== me.team)?.[1];
  return mine === undefined || theirs === undefined ? undefined : `${mine}–${theirs}`;
}

function scoreboard(m: Match, puuid: string): TeamBoard[] | undefined {
  if (!m.players.length) return undefined;
  const rounds = Math.max(m.roundsPlayed, 1);
  const myTeam = m.players.find((p) => p.puuid === puuid)?.team;
  const ids = [...new Set(m.players.map((p) => p.team))].sort((a, b) => (a === myTeam ? -1 : b === myTeam ? 1 : 0));
  return ids.map((id) => ({
    id,
    you: id === myTeam,
    won: m.winner ? m.winner === id : undefined,
    rounds: m.rounds[id],
    players: m.players
      .filter((p) => p.team === id)
      .map((p) => {
        const hits = p.headshots + p.bodyshots + p.legshots;
        return {
          name: p.name,
          tag: p.tag,
          you: p.puuid === puuid,
          agent: p.agent,
          agentIcon: p.agentIcon,
          tier: p.tier,
          kills: p.kills,
          deaths: p.deaths,
          assists: p.assists,
          acs: Math.round(p.score / rounds),
          hs: hits ? Math.round((p.headshots / hits) * 100) : undefined,
        };
      })
      .sort((a, b) => b.acs - a.acs),
  }));
}

/** Display name for an estimated elo; Immortal 3 has no ceiling, so it reads "Immortal 3+". */
export function estimateName(elo: number) {
  const tier = eloToTier(elo);
  return tier === RADIANT_TIER - 1 && elo >= toElo(tier, 100) ? "Immortal 3+" : tierName(tier);
}

function verdict(diff: number) {
  const div = Math.abs(diff) / 100;
  if (div < 0.35) return "Your MMR sits right around your rank. Expect roughly even RR gains and losses.";
  const amount = div < 0.75 ? "about half a division" : `about ${round1(div)} division${round1(div) === 1 ? "" : "s"}`;
  return diff > 0
    ? `Your MMR is ${amount} above your rank. Expect bigger RR gains than losses until your rank catches up.`
    : `Your MMR is ${amount} below your rank. Expect smaller gains and bigger losses until you win it back.`;
}

export function estimateMmr(account: Account, history: RankChange[], matches: Match[]): MmrResult {
  const latest = history[0];
  const current = latest
    ? { tier: latest.tier, name: tierName(latest.tier), rr: latest.rr, elo: toElo(latest.tier, latest.rr) }
    : null;

  // --- signal 1: lobby rank ---
  const lobbies = matches
    .map((m) => lobbyElo(m, account.puuid))
    .filter((e): e is number => e !== undefined);
  const lobby = lobbies.length
    ? { elo: Math.round(avg(lobbies)), name: estimateName(avg(lobbies)), games: lobbies.length }
    : null;

  // --- signal 2: RR won vs lost ---
  const wins = history.filter((h) => h.change > 0).map((h) => h.change);
  const losses = history.filter((h) => h.change < 0).map((h) => -h.change);
  let rr: MmrResult["signals"]["rr"] = null;
  if (wins.length + losses.length >= 3) {
    const avgWin = wins.length ? avg(wins) : NEUTRAL_RR;
    const avgLoss = losses.length ? avg(losses) : NEUTRAL_RR;
    const offset = Math.max(-RR_CAP, Math.min(RR_CAP, (avgWin - avgLoss) * RR_WEIGHT));
    rr = {
      avgWin: round1(avgWin),
      avgLoss: round1(avgLoss),
      wins: wins.length,
      losses: losses.length,
      offset: Math.round(offset),
    };
  }

  // --- blend: the more lobbies we've seen, the more they count ---
  let estimate: MmrResult["estimate"] = null;
  if (current && (lobby || rr)) {
    const fromRr = current.elo + (rr?.offset ?? 0);
    const w = lobby ? (Math.min(lobby.games, 10) / 10) * 0.7 : 0;
    const elo = Math.round(lobby ? w * lobby.elo + (1 - w) * fromRr : fromRr);
    const games = Math.max(lobby?.games ?? 0, wins.length + losses.length);
    const diff = elo - current.elo;
    estimate = {
      elo,
      tier: eloToTier(elo),
      name: estimateName(elo),
      diff,
      // floor of one division so Iron 1 doesn't divide by ~0
      percent: Math.round((diff / Math.max(current.elo, 100)) * 100),
      confidence: games >= 8 && lobby ? "high" : games >= 4 ? "medium" : "low",
      verdict: verdict(diff),
    };
  }

  // --- per-game rows: matches first (they know map and score), RR from the history ---
  const byId = new Map(history.map((h) => [h.matchId, h]));
  const games: GameRow[] = matches.length
    ? matches.map((m) => {
        const l = lobbyElo(m, account.puuid);
        const board = scoreboard(m, account.puuid);
        const me = board?.flatMap((t) => t.players).find((p) => p.you);
        return {
          matchId: m.id,
          agent: me?.agent,
          agentIcon: me?.agentIcon,
          kda: me ? `${me.kills}/${me.deaths}/${me.assists}` : undefined,
          acs: me?.acs,
          teams: board,
          map: m.map,
          date: m.startedAt,
          result: resultFor(m, account.puuid),
          score: scoreFor(m, account.puuid),
          change: byId.get(m.id)?.change,
          lobbyTier: l === undefined ? undefined : eloToTier(l),
          lobbyName: l === undefined ? undefined : estimateName(l),
        };
      })
    : history.slice(0, 10).map((h) => ({
        matchId: h.matchId,
        map: h.map,
        date: h.date,
        result: h.change > 0 ? "win" : h.change < 0 ? "loss" : undefined,
        change: h.change,
      }));

  return {
    player: { name: account.name, tag: account.tag, region: account.region, level: account.level, card: account.card },
    current,
    estimate,
    signals: { lobby, rr },
    games,
  };
}
