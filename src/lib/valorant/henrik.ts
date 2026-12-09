// Client for HenrikDev's unofficial Valorant API (https://docs.henrikdev.xyz).
// Riot only hands Valorant match data to approved production apps, so this is what
// nearly every public tracker uses. The key lives in HENRIK_API_KEY on the server;
// visitors never need one.
//
// Answers are parsed defensively: the API has had a few response shapes over the
// years, and a renamed field should give a blank, not a crash.

import { isRanked } from "./ranks";

const BASE = () => (process.env.HENRIK_API_URL || "https://api.henrikdev.xyz").replace(/\/$/, "");

export class HenrikError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// --- tiny in-memory cache: the same player looked up twice in a few minutes costs nothing ---

const TTL = 2 * 60 * 1000; // short, so a game that just ended shows up soon
const cache = new Map<string, { at: number; value: unknown }>();

async function get<T>(path: string): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;

  const key = process.env.HENRIK_API_KEY;
  if (!key) throw new HenrikError(503, "The checker isn't set up yet (missing API key).");

  let res: Response;
  try {
    res = await fetch(`${BASE()}${path}`, {
      headers: { Authorization: key, Accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
  } catch {
    throw new HenrikError(502, "Couldn't reach the Valorant data service. Try again in a moment.");
  }

  if (res.status === 404) throw new HenrikError(404, "No player with that Riot ID was found.");
  if (res.status === 429) throw new HenrikError(429, "Too many lookups right now. Try again in a minute.");
  if (res.status === 401 || res.status === 403) throw new HenrikError(503, "The checker's API key was refused.");
  if (!res.ok) throw new HenrikError(502, `The Valorant data service answered ${res.status}. Try again later.`);

  const body = (await res.json()) as { data?: unknown };
  const value = body?.data as T;

  if (cache.size > 2000) {
    const now = Date.now();
    for (const [k, v] of cache) if (now - v.at > TTL) cache.delete(k);
  }
  cache.set(path, { at: Date.now(), value });
  return value;
}

const enc = encodeURIComponent;

// --- normalized shapes the rest of the app uses ---

export type Account = {
  puuid: string;
  name: string;
  tag: string;
  region: string;
  level: number;
  card?: string;
  cardWide?: string;
};

export type RankChange = {
  matchId: string;
  tier: number;
  rr: number; // RR inside the tier after the game
  change: number; // RR won or lost in that game
  elo: number;
  map?: string;
  date?: string;
  season?: string;
};

/** Peak rank, last act's rank and placement status, from the MMR endpoint. */
export type RankInfo = {
  peak?: { tier: number; season?: string };
  acts: { season: string; tier: number; wins: number; games: number }[]; // oldest first
  placementsLeft: number;
};

export type MatchPlayer = {
  puuid: string;
  name: string;
  tag: string;
  team: string;
  /** players queued together share this id; solo players have one of their own */
  party?: string;
  tier: number;
  agent?: string;
  agentIcon?: string;
  score: number; // combat score for the whole match
  kills: number;
  deaths: number;
  assists: number;
  headshots: number;
  bodyshots: number;
  legshots: number;
};

export type Match = {
  id: string;
  map?: string;
  startedAt?: string;
  roundsPlayed: number;
  players: MatchPlayer[];
  /** rounds won per team id, and which team won (if any) */
  rounds: Record<string, number>;
  winner?: string;
};

/* eslint-disable @typescript-eslint/no-explicit-any -- raw API payloads */

const num = (v: any, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const str = (v: any) => (typeof v === "string" ? v : undefined);

export async function getAccount(name: string, tag: string): Promise<Account> {
  const d: any = await get(`/valorant/v2/account/${enc(name)}/${enc(tag)}`);
  if (!d?.puuid) throw new HenrikError(404, "No player with that Riot ID was found.");
  return {
    puuid: d.puuid,
    name: str(d.name) ?? name,
    tag: str(d.tag) ?? tag,
    region: (str(d.region) ?? "eu").toLowerCase(),
    level: num(d.account_level),
    card: playerCard(d.card),
    cardWide: playerCard(d.card, "wide"),
  };
}

const HISTORY_SIZE = 30;

/**
 * Recent competitive games with the RR each one gave or took, newest first.
 * The stored history goes back further (up to 30 games); the short v1 list is the fallback.
 */
export async function getRankHistory(region: string, name: string, tag: string): Promise<RankChange[]> {
  let d: any;
  try {
    d = await get(`/valorant/v2/stored-mmr-history/${enc(region)}/pc/${enc(name)}/${enc(tag)}`);
  } catch (e) {
    if (e instanceof HenrikError && e.status === 429) throw e;
    d = await get(`/valorant/v1/mmr-history/${enc(region)}/${enc(name)}/${enc(tag)}`);
  }
  const list: any[] = Array.isArray(d) ? d : Array.isArray(d?.history) ? d.history : [];
  const rows: RankChange[] = list
    .map((h) => {
      const tier = num(h.currenttier ?? h.tier?.id);
      const rr = num(h.ranking_in_tier ?? h.rr);
      return {
        matchId: str(h.match_id) ?? "",
        tier,
        rr,
        change: num(h.mmr_change_to_last_game ?? h.last_mmr_change ?? h.last_change),
        elo: num(h.elo, (tier - 3) * 100 + rr),
        map: str(h.map?.name) ?? str(h.map),
        date: str(h.date) ?? str(h.date_raw && new Date(num(h.date_raw) * 1000).toISOString()),
        season: str(h.season?.short) ?? str(h.season_id),
      };
    })
    .filter((h) => isRanked(h.tier));
  // newest first, whatever order the API used
  if (rows.every((h) => h.date)) rows.sort((a, b) => Date.parse(b.date!) - Date.parse(a.date!));
  return rows.slice(0, HISTORY_SIZE);
}

/** Peak rank, past acts and placements. Optional: a failure here just leaves those out. */
export async function getRankInfo(region: string, name: string, tag: string): Promise<RankInfo> {
  const d: any = await get(`/valorant/v3/mmr/${enc(region)}/pc/${enc(name)}/${enc(tag)}`);
  const seasonal: any[] = Array.isArray(d?.seasonal) ? d.seasonal : [];
  const peakTier = num(d?.peak?.tier?.id);
  return {
    peak: isRanked(peakTier) ? { tier: peakTier, season: str(d?.peak?.season?.short) } : undefined,
    acts: seasonal
      .map((a) => ({
        season: str(a.season?.short) ?? "",
        tier: num(a.end_tier?.id),
        wins: num(a.wins),
        games: num(a.games),
      }))
      .filter((a) => a.season),
    placementsLeft: num(d?.current?.games_needed_for_rating),
  };
}

const MATCH_PAGE = 10; // the most the matches endpoint hands out per request
const MATCH_PAGES = 2;

/**
 * The last 20 competitive matches, with every player's rank at the time, newest first.
 * v4 pages with `start`; if it fails, the older v3 list (10 games) is the fallback. A failed
 * later page just means fewer games.
 */
export async function getMatches(region: string, name: string, tag: string): Promise<Match[]> {
  const page = (start: number) =>
    get<any>(
      `/valorant/v4/matches/${enc(region)}/pc/${enc(name)}/${enc(tag)}?mode=competitive&size=${MATCH_PAGE}&start=${start}`,
    );
  let lists: any[][];
  try {
    const first = await page(0);
    lists = [Array.isArray(first) ? first : []];
    if (lists[0].length >= MATCH_PAGE) {
      const rest = await Promise.allSettled(
        Array.from({ length: MATCH_PAGES - 1 }, (_, i) => page((i + 1) * MATCH_PAGE)),
      );
      for (const r of rest) if (r.status === "fulfilled" && Array.isArray(r.value)) lists.push(r.value);
    }
  } catch (e) {
    if (e instanceof HenrikError && (e.status === 429 || e.status === 404)) throw e;
    const d: any = await get(`/valorant/v3/matches/${enc(region)}/${enc(name)}/${enc(tag)}?mode=competitive&size=10`);
    lists = [Array.isArray(d) ? d : []];
  }
  const seen = new Set<string>();
  const matches: Match[] = [];
  for (const m of lists.flat().map(parseMatch)) {
    if (!m || seen.has(m.id)) continue;
    seen.add(m.id);
    matches.push(m);
  }
  if (matches.every((m) => m.startedAt)) matches.sort((a, b) => Date.parse(b.startedAt!) - Date.parse(a.startedAt!));
  return matches;
}

/** Player card art: v2 accounts give the card's id, older answers its image URLs. */
function playerCard(card: any, size: "small" | "wide" = "small") {
  const id = str(card) ?? str(card?.id);
  if (id && /^[0-9a-f-]{36}$/i.test(id)) return `https://media.valorant-api.com/playercards/${id}/${size}art.png`;
  const url = str(card?.[size]);
  return url?.startsWith("https://media.valorant-api.com/playercards/") ? url : undefined;
}

/** Agent portrait, only ever from valorant-api's media host (the one next.config allows). */
function agentIcon(p: any) {
  const url = str(p.assets?.agent?.small);
  if (url?.startsWith("https://media.valorant-api.com/agents/")) return url;
  const id = str(p.agent?.id);
  return id && /^[0-9a-f-]{36}$/i.test(id) ? `https://media.valorant-api.com/agents/${id}/displayicon.png` : undefined;
}

function parseMatch(m: any): Match | null {
  const id = str(m?.metadata?.matchid) ?? str(m?.metadata?.match_id);
  if (!id) return null;

  // v3: players.all_players[] with team "Red"/"Blue"; v4: players[] with team_id
  const rawPlayers: any[] = Array.isArray(m.players) ? m.players : (m.players?.all_players ?? []);
  const players: MatchPlayer[] = rawPlayers.map((p) => ({
    puuid: str(p.puuid) ?? "",
    name: str(p.name) ?? "",
    tag: str(p.tag) ?? "",
    team: (str(p.team) ?? str(p.team_id) ?? "").toLowerCase(),
    party: str(p.party_id),
    tier: num(p.currenttier ?? p.tier?.id),
    agent: str(p.character) ?? str(p.agent?.name),
    agentIcon: agentIcon(p),
    score: num(p.stats?.score),
    kills: num(p.stats?.kills),
    deaths: num(p.stats?.deaths),
    assists: num(p.stats?.assists),
    headshots: num(p.stats?.headshots),
    bodyshots: num(p.stats?.bodyshots),
    legshots: num(p.stats?.legshots),
  }));

  // v3: teams: { red: { has_won, rounds_won } }; v4: teams: [{ team_id, won, rounds: { won } }]
  const rounds: Record<string, number> = {};
  let winner: string | undefined;
  if (Array.isArray(m.teams)) {
    for (const t of m.teams) {
      const tid = (str(t.team_id) ?? "").toLowerCase();
      rounds[tid] = num(t.rounds?.won);
      if (t.won === true) winner = tid;
    }
  } else if (m.teams && typeof m.teams === "object") {
    for (const [tid, t] of Object.entries<any>(m.teams)) {
      rounds[tid.toLowerCase()] = num(t?.rounds_won);
      if (t?.has_won === true) winner = tid.toLowerCase();
    }
  }

  const won = Object.values(rounds).reduce((a, b) => a + b, 0);
  return {
    id,
    roundsPlayed: num(m.metadata?.rounds_played, won),
    map: str(m.metadata?.map?.name) ?? str(m.metadata?.map),
    startedAt:
      str(m.metadata?.started_at) ??
      (m.metadata?.game_start ? new Date(num(m.metadata.game_start) * 1000).toISOString() : undefined),
    players,
    rounds,
    winner,
  };
}
