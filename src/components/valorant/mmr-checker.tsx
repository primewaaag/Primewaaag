"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { GameRow, MmrResult } from "@/lib/valorant/estimate";
import { parseRiotId } from "@/lib/valorant/riot-id";
import { RANKS, tierFamily } from "@/lib/valorant/ranks";

const RED = "#ff4655";
const WIN = "var(--accent)";
const LOSS = "#e5484d";

const FAMILY_COLOR: Record<string, string> = {
  Unranked: "#8b8b93",
  Iron: "#7a7a80",
  Bronze: "#a5763c",
  Silver: "#a3adb0",
  Gold: "#d4a017",
  Platinum: "#33a3a8",
  Diamond: "#b26cf0",
  Ascendant: "#2fa866",
  Immortal: "#d0435f",
  Radiant: "#e8c25a",
};
const colorFor = (tier?: number) => FAMILY_COLOR[tier === undefined ? "Unranked" : tierFamily(tier)];

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; data: MmrResult };

export function MmrChecker() {
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const busy = useRef(false);
  const tagRef = useRef<HTMLInputElement>(null);

  const lookup = useCallback(async (raw: string) => {
    const id = parseRiotId(raw);
    if (!id) {
      setState({ kind: "error", message: "Enter your Riot name and tag, like Name and EUW." });
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setState({ kind: "loading" });

    const full = `${id.name}#${id.tag}`;
    const url = new URL(window.location.href);
    url.searchParams.set("id", full);
    window.history.replaceState(null, "", url);

    try {
      const res = await fetch(`/api/valorant/mmr?id=${encodeURIComponent(full)}`);
      const body = await res.json().catch(() => null);
      if (!res.ok) setState({ kind: "error", message: body?.error ?? "Something went wrong. Try again." });
      else setState({ kind: "done", data: body as MmrResult });
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server. Check your connection and try again." });
    } finally {
      busy.current = false;
    }
  }, []);

  // shared links (?id=Name%23TAG) look the player up straight away
  useEffect(() => {
    const id = parseRiotId(new URLSearchParams(window.location.search).get("id"));
    if (id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the shared link
      setName(id.name);
      setTag(id.tag);
      void lookup(`${id.name}#${id.tag}`);
    }
  }, [lookup]);

  // typing or pasting "Name#TAG" into the name field fills both
  const onName = (v: string) => {
    const at = v.indexOf("#");
    if (at === -1) return setName(v);
    setName(v.slice(0, at));
    setTag(v.slice(at + 1).replace(/#/g, "").slice(0, 5));
    tagRef.current?.focus();
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(`${name.trim()}#${tag.trim()}`);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="flex min-w-0 flex-1 items-stretch rounded-lg border border-line bg-card focus-within:border-muted/60">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Riot name</span>
            <input
              value={name}
              onChange={(e) => onName(e.target.value)}
              placeholder="Riot name"
              autoComplete="off"
              spellCheck={false}
              maxLength={22}
              className="w-full bg-transparent px-3.5 py-2.5 text-sm outline-none placeholder:text-muted focus-visible:outline-none"
            />
          </label>
          <span className="flex items-center border-l border-line px-2.5 text-sm text-muted select-none" aria-hidden>
            #
          </span>
          <label className="w-24 shrink-0">
            <span className="sr-only">Tag</span>
            <input
              ref={tagRef}
              value={tag}
              onChange={(e) => setTag(e.target.value.replace(/#/g, ""))}
              placeholder="Tag"
              autoComplete="off"
              spellCheck={false}
              maxLength={5}
              className="w-full bg-transparent py-2.5 pr-3.5 text-sm uppercase outline-none placeholder:normal-case placeholder:text-muted focus-visible:outline-none"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={state.kind === "loading"}
          className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
          style={{ background: RED }}
        >
          {state.kind === "loading" && <Loader2 className="size-4 animate-spin" />}
          Check MMR
        </button>
      </form>

      <div aria-live="polite" className="mt-10">
        {state.kind === "loading" && <Skeleton />}
        {state.kind === "error" && <p className="text-sm text-muted">{state.message}</p>}
        {state.kind === "done" && <Result data={state.data} />}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="h-4 w-36 animate-pulse rounded bg-line/60" />
      <div className="h-9 w-72 max-w-full animate-pulse rounded bg-line/50" />
      <div className="h-10 animate-pulse rounded bg-line/40" />
      <div className="h-32 animate-pulse rounded bg-line/30" />
    </div>
  );
}

// --- the rank ladder: Iron 1 to Radiant, with rank and MMR marked on it ---

const LADDER_MAX = 2500; // Iron 1 (0) up to the end of the Radiant slot
const FAMILIES = [...RANKS, "Radiant"] as const;
const pos = (elo: number) => `${(Math.max(0, Math.min(elo, LADDER_MAX - 1)) / LADDER_MAX) * 100}%`;

function Ladder({ rank, mmr }: { rank: number; mmr?: number }) {
  const lo = Math.min(rank, mmr ?? rank);
  const hi = Math.max(rank, mmr ?? rank);
  return (
    <div className="pt-6 pb-6" role="img" aria-label="Your rank and estimated MMR on the ladder from Iron to Radiant">
      <div className="relative">
        {/* the ranks: three divisions each, Radiant one slot */}
        <div className="flex h-2 gap-[3px]">
          {FAMILIES.map((f) => (
            <div key={f} className="flex gap-px" style={{ flex: f === "Radiant" ? 1 : 3 }}>
              {Array.from({ length: f === "Radiant" ? 1 : 3 }, (_, i) => (
                <span key={i} className="flex-1 rounded-[1px] opacity-45" style={{ background: FAMILY_COLOR[f] }} />
              ))}
            </div>
          ))}
        </div>

        {/* the gap between rank and MMR */}
        {mmr !== undefined && (
          <span
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full"
            style={{ left: pos(lo), width: `calc(${pos(hi)} - ${pos(lo)})`, background: RED }}
          />
        )}

        <Marker at={rank} label="Rank" hollow />
        {mmr !== undefined && <Marker at={mmr} label="MMR" />}
      </div>
    </div>
  );
}

// "Rank" sits under the bar and "MMR" over it, so the labels never collide
function Marker({ at, label, hollow }: { at: number; label: string; hollow?: boolean }) {
  return (
    <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: pos(at) }}>
      <span
        className="block size-3.5 rounded-full border-2"
        style={hollow ? { borderColor: "var(--fg)", background: "var(--bg)" } : { borderColor: RED, background: RED }}
      />
      <span
        className={`absolute left-1/2 -translate-x-1/2 text-[11px] whitespace-nowrap ${
          hollow ? "top-full mt-1.5 text-muted" : "bottom-full mb-1.5 font-medium"
        }`}
        style={hollow ? undefined : { color: RED }}
      >
        {label}
      </span>
    </span>
  );
}

function divisions(diff: number) {
  const d = Math.round((Math.abs(diff) / 100) * 10) / 10;
  if (Math.abs(diff) < 35) return "Even";
  return `${diff > 0 ? "+" : "−"}${d} ${d === 1 ? "division" : "divisions"}`;
}

function Result({ data }: { data: MmrResult }) {
  const { player, current, estimate, signals, games } = data;

  return (
    <div>
      <p className="text-sm">
        <span className="font-medium">{player.name}</span>
        <span className="text-muted">#{player.tag}</span>
        <span className="ml-2 text-xs text-muted uppercase">{player.region}</span>
        <span className="ml-2 text-xs text-muted">Level {player.level}</span>
      </p>

      {!current ? (
        <p className="mt-4 text-sm text-muted">
          No recent ranked games on this account. Play a few competitive matches, then check again.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <RankName tier={current.tier} name={current.name} />
            {estimate && (
              <>
                <ArrowRight
                  className="size-5 shrink-0"
                  style={{ color: estimate.diff >= 35 ? WIN : estimate.diff <= -35 ? LOSS : "var(--muted)" }}
                  aria-label={divisions(estimate.diff)}
                />
                <RankName tier={estimate.tier} name={estimate.name} />
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {estimate
              ? `${divisions(estimate.diff)}. ${current.rr} RR now, ${estimate.confidence} confidence.`
              : `${current.rr} RR now. Not enough recent games for an estimate yet.`}
          </p>

          <Ladder rank={current.elo} mmr={estimate?.elo} />

          {estimate && <p className="mt-6 max-w-prose text-[15px] leading-relaxed">{estimate.verdict}</p>}

          {(signals.lobby || signals.rr) && (
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
              {signals.lobby && (
                <>
                  Your last {signals.lobby.games} lobbies averaged <span className="text-fg">{signals.lobby.name}</span>.{" "}
                </>
              )}
              {signals.rr && (
                <>
                  Wins gave <span style={{ color: WIN }}>+{signals.rr.avgWin} RR</span> and losses took{" "}
                  <span style={{ color: LOSS }}>−{signals.rr.avgLoss} RR</span> on average.
                </>
              )}
            </p>
          )}
        </>
      )}

      {games.length > 0 && (
        <section className="mt-10">
          <h3 className="mb-2 text-sm font-semibold tracking-tight">Recent ranked games</h3>
          <ul className="divide-y divide-line">
            {games.map((g, i) => (
              <GameItem key={g.matchId || i} g={g} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function RankName({ tier, name }: { tier: number; name: string }) {
  return (
    <span className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight whitespace-nowrap sm:text-3xl">
      <span className="size-3 shrink-0 rotate-45 rounded-[2px]" style={{ background: colorFor(tier) }} aria-hidden />
      {name}
    </span>
  );
}

function GameItem({ g }: { g: GameRow }) {
  const color = g.result === "win" ? WIN : g.result === "loss" ? LOSS : "var(--muted)";
  return (
    <li className="grid grid-cols-[3px_1fr_auto] items-center gap-x-3 py-2.5 text-sm sm:grid-cols-[3px_1fr_9rem_3.5rem]">
      <span className="h-7 rounded-full" style={{ background: color }} aria-hidden />
      <span className="min-w-0">
        <span className="block truncate">{g.map ?? "Unknown map"}</span>
        <span className="block text-xs text-muted">
          {g.result ? g.result[0].toUpperCase() + g.result.slice(1) : "No result"}
          {g.score && ` ${g.score}`}
          {g.date && `, ${new Date(g.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}
        </span>
      </span>
      <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
        {g.lobbyName && (
          <>
            <span className="size-2 rotate-45 rounded-[1px]" style={{ background: colorFor(g.lobbyTier) }} aria-hidden />
            {g.lobbyName} lobby
          </>
        )}
      </span>
      <span className="text-right tabular-nums" style={{ color: g.change ? color : "var(--muted)" }}>
        {g.change === undefined ? "" : `${g.change > 0 ? "+" : ""}${g.change}`}
      </span>
    </li>
  );
}
