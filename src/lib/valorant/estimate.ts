// Hidden MMR estimate. Riot never shows MMR, so this reads it off three things it does show:
//
// 1. Lobby rank. Matchmaking builds lobbies around MMR, not visible rank, so the average
//    rank of everyone else in your recent games is the most direct look at it.
// 2. RR swing. When your MMR sits above your rank, wins give more RR than losses take
//    (+28 / -12); below it, the other way round. Even gains and losses mean they match.
// 3. Performance. Riot says playing well can raise MMR even in a loss, so out-scoring
//    your lobbies nudges the estimate up a little (and under-scoring nudges it down).
//
// They are blended into one number on the usual 100-points-per-division scale.
//
// MMR moves as you play, so newer games count more than older ones, games from an earlier
// act are left out (MMR is partly reset between acts), and a lobby is skipped when you
// queued with someone far above or below you, since the party's MMR set that lobby.

import type { Account, Match, RankChange, RankInfo } from "./henrik";
import { eloToTier, isRanked, tierName, toElo, RADIANT_TIER } from "./ranks";

const RR_WEIGHT = 8; // elo per RR point of win/loss imbalance
const RR_CAP = 300; // the RR swing alone never moves the estimate more than 3 divisions
const NEUTRAL_RR = 20; // a typical even-MMR gain or loss, used when only wins or only losses exist
const RR_OUTLIER = 50; // bigger swings are penalties or corrections, not normal games
const PERF_WEIGHT = 1.5; // elo per % of combat score above or below the lobby
const PERF_CAP = 60; // performance alone moves the estimate at most ~half a division
const IMMORTAL_TIER = 24;
const DECAY = 0.9; // each game counts 10% less than the one after it
const LOBBY_FULL = 15; // lobbies reach their full weight in the blend at this many games
const PARTY_GAP = 300; // a party member a full rank (3 divisions) away skews the lobby
const MIN_ACT_GAMES = 3; // fewer games this act than this, and older acts are used after all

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
  /** top combat score of the whole match, or of your team */
  mvp?: "match" | "team";
};

export type AgentStat = { name: string; icon?: string; games: number; wins: number };
export type MapStat = { name: string; games: number; wins: number };
/** someone who was on your team in more than one of the recent games, most likely a duo or stack */
export type Teammate = { name: string; tag: string; tier: number; games: number; wins: number };

export type MmrResult = {
  player: { name: string; tag: string; region: string; level: number; card?: string; cardWide?: string };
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
    /** your combat score vs the rest of the lobby, in % (+14 = 14% more) */
    perf: { acs: number; kd: number; lobbyKd: number; games: number; offset: number } | null;
  };
  /** things that make this estimate less reliable than usual, in plain words */
  notes: string[];
  /** stats over the detailed recent games */
  summary: {
    games: number;
    wins: number;
    losses: number;
    kd: number;
    acs: number;
    hs?: number;
    agents: AgentStat[]; // most played first, at most three
  } | null;
  /** rank-up outlook from the RR you usually win, and your current run of wins or losses */
  progress: {
    winsToRankUp?: number;
    nextRank?: string;
    streak?: { kind: "win" | "loss"; count: number };
  };
  /** best and worst map over the RR history, only maps played at least twice */
  maps: { best?: MapStat; worst?: MapStat };
  /** people you played with in two or more of the recent games, most games first, at most three */
  teammates: Teammate[];
  peak: { tier: number; name: string; season?: string } | null;
  lastAct: { tier: number; name: string; season: string; wins: number; games: number } | null;
  games: GameRow[];
};

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, cap: number) => Math.max(-cap, Math.min(cap, n));
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Weighted = { v: number; w: number };
/** weight of the i-th newest game */
const recency = (i: number) => DECAY ** i;
const wavg = (xs: Weighted[]) => xs.reduce((a, x) => a + x.v * x.w, 0) / xs.reduce((a, x) => a + x.w, 0);
/** The value that half the weight sits at or below: one odd lobby can't drag it like a mean. */
function wmedian(xs: Weighted[]) {
  const sorted = [...xs].sort((a, b) => a.v - b.v);
  const half = sorted.reduce((a, x) => a + x.w, 0) / 2;
  let acc = 0;
  for (const x of sorted) {
    acc += x.w;
    if (acc >= half) return x.v;
  }
  return sorted[sorted.length - 1].v;
}

/** Average elo of everyone else in one match, or undefined if nobody else was ranked. */
function lobbyElo(m: Match, puuid: string) {
  const others = m.players.filter((p) => p.puuid !== puuid && isRanked(p.tier));
  if (!others.length) return undefined;
  return avg(others.map((p) => toElo(p.tier, 50))); // mid-division: we don't know their RR
}

/** True when you queued with someone a full rank or more above or below you. */
function skewedParty(m: Match, puuid: string, fallbackTier?: number) {
  const me = m.players.find((p) => p.puuid === puuid);
  if (!me?.party) return false;
  const myTier = isRanked(me.tier) ? me.tier : fallbackTier;
  if (myTier === undefined || !isRanked(myTier)) return false;
  return m.players.some(
    (p) =>
      p.puuid !== puuid &&
      p.party === me.party &&
      isRanked(p.tier) &&
      Math.abs(toElo(p.tier, 50) - toElo(myTier, 50)) >= PARTY_GAP,
  );
}

/**
 * When the act changed inside the fetched games: the time of the last game of the previous
 * act, so anything at or before it can be left out. Undefined when it can't be told.
 */
function actCutoff(history: RankChange[]) {
  const now = history[0]?.season;
  if (!now) return undefined;
  const prev = history.find((h) => h.season && h.season !== now);
  const t = prev?.date ? Date.parse(prev.date) : NaN;
  return Number.isFinite(t) ? t : undefined;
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

/** Your combat score and K/D against everyone else in the same games. */
function performance(matches: Match[], puuid: string) {
  const ratios: Weighted[] = [];
  let myK = 0,
    myD = 0,
    otherK = 0,
    otherD = 0;
  for (const m of matches) {
    const me = m.players.find((p) => p.puuid === puuid);
    const others = m.players.filter((p) => p.puuid !== puuid);
    if (!me || !others.length) continue;
    const otherAcs = avg(others.map((p) => p.score));
    if (otherAcs > 0) ratios.push({ v: me.score / otherAcs, w: recency(ratios.length) });
    myK += me.kills;
    myD += me.deaths;
    otherK += others.reduce((a, p) => a + p.kills, 0);
    otherD += others.reduce((a, p) => a + p.deaths, 0);
  }
  if (!ratios.length) return null;
  const acs = Math.round((wavg(ratios) - 1) * 100);
  return {
    acs,
    kd: round2(myK / Math.max(myD, 1)),
    lobbyKd: round2(otherK / Math.max(otherD, 1)),
    games: ratios.length,
    offset: Math.round(clamp(acs * PERF_WEIGHT, PERF_CAP)),
  };
}

function summarize(matches: Match[], puuid: string): MmrResult["summary"] {
  let wins = 0,
    losses = 0,
    k = 0,
    d = 0,
    score = 0,
    rounds = 0,
    head = 0,
    hits = 0,
    games = 0;
  const agents = new Map<string, AgentStat>();
  for (const m of matches) {
    const me = m.players.find((p) => p.puuid === puuid);
    if (!me) continue;
    games++;
    const r = resultFor(m, puuid);
    if (r === "win") wins++;
    if (r === "loss") losses++;
    k += me.kills;
    d += me.deaths;
    score += me.score;
    rounds += Math.max(m.roundsPlayed, 1);
    head += me.headshots;
    hits += me.headshots + me.bodyshots + me.legshots;
    if (me.agent) {
      const a = agents.get(me.agent) ?? { name: me.agent, icon: me.agentIcon, games: 0, wins: 0 };
      a.games++;
      if (r === "win") a.wins++;
      agents.set(me.agent, a);
    }
  }
  if (!games) return null;
  return {
    games,
    wins,
    losses,
    kd: round2(k / Math.max(d, 1)),
    acs: Math.round(score / Math.max(rounds, 1)),
    hs: hits ? Math.round((head / hits) * 100) : undefined,
    agents: [...agents.values()].sort((a, b) => b.games - a.games || b.wins - a.wins).slice(0, 3),
  };
}

export function estimateMmr(account: Account, history: RankChange[], matches: Match[], info?: RankInfo): MmrResult {
  const latest = history[0];
  const current = latest
    ? { tier: latest.tier, name: tierName(latest.tier), rr: latest.rr, elo: toElo(latest.tier, latest.rr) }
    : null;
  const notes: string[] = [];

  // --- this act only: MMR is partly reset between acts ---
  const cutoff = actCutoff(history);
  const season = latest?.season;
  let actHistory = season ? history.filter((h) => !h.season || h.season === season) : history;
  let actMatches =
    cutoff === undefined ? matches : matches.filter((m) => !m.startedAt || Date.parse(m.startedAt) > cutoff);
  const rrGames = (hs: RankChange[]) => hs.filter((h) => h.change !== 0).length;
  if (rrGames(actHistory) < MIN_ACT_GAMES) actHistory = history;
  if (actMatches.length < MIN_ACT_GAMES) actMatches = matches;
  const oldGames = Math.max(history.length - actHistory.length, matches.length - actMatches.length);
  const mixedActs = actHistory === history && history.length > 0 && season !== undefined && history.some((h) => h.season && h.season !== season);

  // --- signal 1: lobby rank (weighted median; lobbies set by a far higher or lower party skipped) ---
  const solo = actMatches.filter((m) => !skewedParty(m, account.puuid, current?.tier));
  const skipped = solo.length ? actMatches.length - solo.length : 0;
  const lobbyMatches = solo.length ? solo : actMatches;
  const lobbies = lobbyMatches
    .map((m) => lobbyElo(m, account.puuid))
    .filter((e): e is number => e !== undefined)
    .map((v, i) => ({ v, w: recency(i) }));
  const lobbyValue = lobbies.length ? wmedian(lobbies) : undefined;
  const lobby =
    lobbyValue !== undefined
      ? { elo: Math.round(lobbyValue), name: estimateName(lobbyValue), games: lobbies.length }
      : null;

  // --- signal 2: RR won vs lost, newer games counting more (penalties and other odd swings left out) ---
  const normal = actHistory.filter((h) => Math.abs(h.change) <= RR_OUTLIER);
  const odd = actHistory.length - normal.length;
  const wins: Weighted[] = [];
  const losses: Weighted[] = [];
  normal.forEach((h, i) => {
    if (h.change > 0) wins.push({ v: h.change, w: recency(i) });
    if (h.change < 0) losses.push({ v: -h.change, w: recency(i) });
  });
  let rr: MmrResult["signals"]["rr"] = null;
  if (wins.length + losses.length >= 3) {
    const avgWin = wins.length ? wavg(wins) : NEUTRAL_RR;
    const avgLoss = losses.length ? wavg(losses) : NEUTRAL_RR;
    rr = {
      avgWin: round1(avgWin),
      avgLoss: round1(avgLoss),
      wins: wins.length,
      losses: losses.length,
      offset: Math.round(clamp((avgWin - avgLoss) * RR_WEIGHT, RR_CAP)),
    };
  }

  // --- signal 3: performance against the lobby ---
  const perf = performance(actMatches, account.puuid);

  // --- blend: the more lobbies we've seen, the more they count; performance is a nudge ---
  let estimate: MmrResult["estimate"] = null;
  if (current && (lobby || rr)) {
    // from Immortal up, RR follows the leaderboard more than MMR, so it counts for less there
    const rrOffset = (rr?.offset ?? 0) * (current.tier >= IMMORTAL_TIER ? 0.5 : 1);
    const fromRr = current.elo + rrOffset;
    const w = lobby ? (Math.min(lobby.games, LOBBY_FULL) / LOBBY_FULL) * 0.7 : 0;
    const elo = Math.round((lobby ? w * lobby.elo + (1 - w) * fromRr : fromRr) + (perf?.offset ?? 0));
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

  // --- notes: anything that makes this read less reliable ---
  if (info?.placementsLeft)
    notes.push(
      `Still in placements (${info.placementsLeft} game${info.placementsLeft === 1 ? "" : "s"} left), so the rank isn't settled yet.`,
    );
  const counted = wins.length + losses.length;
  if (current && counted < 5)
    notes.push(`Only ${counted} recent ranked game${counted === 1 ? "" : "s"} with RR found, so treat this as rough.`);
  if (current && current.tier >= IMMORTAL_TIER)
    notes.push("From Immortal up, RR depends on the leaderboard, so the estimate leans on lobby ranks.");
  if (odd) notes.push(`Left out ${plural(odd, "game")} with unusual RR swings, like penalties.`);
  if (oldGames > 0) notes.push(`Left out ${plural(oldGames, "game")} from the previous act, since MMR partly resets.`);
  if (mixedActs) notes.push("Only a few games played this act, so games from the previous act are included.");
  if (skipped)
    notes.push(
      `Skipped ${skipped} ${skipped === 1 ? "lobby" : "lobbies"} where you queued with someone a full rank above or below you.`,
    );
  if (!matches.length && current) notes.push("Match details weren't available, so this uses RR changes only.");

  // --- per-game rows: matches first (they know map and score), RR from the history ---
  const byId = new Map(history.map((h) => [h.matchId, h]));
  const games: GameRow[] = matches.length
    ? matches.map((m) => {
        const l = lobbyElo(m, account.puuid);
        const board = scoreboard(m, account.puuid);
        const all = board?.flatMap((t) => t.players) ?? [];
        const me = all.find((p) => p.you);
        const myTeam = board?.find((t) => t.you)?.players ?? [];
        const top = (ps: ScoreLine[]) => ps.length > 1 && me && ps.every((p) => p.you || p.acs < me.acs);
        const mvp: GameRow["mvp"] = top(all) ? "match" : top(myTeam) ? "team" : undefined;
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
          mvp,
        };
      })
    : history.slice(0, 10).map((h) => ({
        matchId: h.matchId,
        map: h.map,
        date: h.date,
        result: h.change > 0 ? "win" : h.change < 0 ? "loss" : undefined,
        change: h.change,
      }));

  // --- peak and the last finished act ---
  const peak = info?.peak ? { tier: info.peak.tier, name: tierName(info.peak.tier), season: info.peak.season } : null;
  const nowSeason = latest?.season?.toLowerCase();
  const past = (info?.acts ?? []).filter((a) => isRanked(a.tier) && a.season.toLowerCase() !== nowSeason);
  const prev = nowSeason ? past.at(-1) : (info?.acts ?? []).filter((a) => isRanked(a.tier)).at(-2);
  const lastAct = prev ? { ...prev, name: tierName(prev.tier) } : null;

  // --- rank-up outlook and streak ---
  const progress: MmrResult["progress"] = {};
  // Immortal and up rank by leaderboard thresholds, so "wins to rank up" only means something below it
  if (current && current.tier < IMMORTAL_TIER && rr && rr.avgWin > 0) {
    progress.winsToRankUp = Math.max(1, Math.ceil((100 - current.rr) / rr.avgWin));
    progress.nextRank = tierName(current.tier + 1);
  }
  const first = history.find((h) => h.change !== 0);
  if (first) {
    const kind = first.change > 0 ? "win" : "loss";
    let count = 0;
    for (const h of history) {
      if (h.change === 0) continue;
      if ((h.change > 0 ? "win" : "loss") !== kind) break;
      count++;
    }
    if (count >= 2) progress.streak = { kind, count };
  }

  // --- maps: from the longer RR history (a win gives RR, a loss takes it) ---
  const byMap = new Map<string, MapStat>();
  for (const h of history) {
    if (!h.map || h.change === 0) continue;
    const m = byMap.get(h.map) ?? { name: h.map, games: 0, wins: 0 };
    m.games++;
    if (h.change > 0) m.wins++;
    byMap.set(h.map, m);
  }
  const rate = (m: MapStat) => m.wins / m.games;
  const played = [...byMap.values()].filter((m) => m.games >= 2);
  const ranked = played.sort((a, b) => rate(b) - rate(a) || b.games - a.games);
  const maps: MmrResult["maps"] = {};
  if (ranked.length >= 2) {
    maps.best = ranked[0];
    const worst = ranked[ranked.length - 1];
    if (rate(worst) < rate(ranked[0])) maps.worst = worst;
  }

  // --- teammates who keep turning up: in 10 solo games the same random teammate twice is rare ---
  const mates = new Map<string, Teammate>();
  for (const m of matches) {
    const me = m.players.find((p) => p.puuid === account.puuid);
    if (!me) continue;
    const won = resultFor(m, account.puuid) === "win";
    for (const p of m.players) {
      if (p.puuid === account.puuid || p.team !== me.team || !p.name || !p.tag) continue;
      const t = mates.get(p.puuid) ?? { name: p.name, tag: p.tag, tier: p.tier, games: 0, wins: 0 };
      t.games++;
      if (won) t.wins++;
      mates.set(p.puuid, t);
    }
  }
  const teammates = [...mates.values()]
    .filter((t) => t.games >= 2)
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, 3);

  return {
    teammates,
    player: {
      name: account.name,
      tag: account.tag,
      region: account.region,
      level: account.level,
      card: account.card,
      cardWide: account.cardWide,
    },
    progress,
    maps,
    current,
    estimate,
    signals: { lobby, rr, perf },
    notes,
    summary: summarize(matches, account.puuid),
    peak,
    lastAct,
    games,
  };
}
