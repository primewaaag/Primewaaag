"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Minus, Search } from "lucide-react";
import type { MmrResult } from "@/lib/valorant/estimate";
import { parseRiotId } from "@/lib/valorant/riot-id";
import { tierFamily } from "@/lib/valorant/ranks";

const FAMILY_COLOR: Record<string, string> = {
  Unranked: "#8b8b93",
  Iron: "#6f6f75",
  Bronze: "#a5763c",
  Silver: "#9aa4a6",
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
  const [input, setInput] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const busy = useRef(false);

  const lookup = useCallback(async (raw: string) => {
    const id = parseRiotId(raw);
    if (!id) {
      setState({ kind: "error", message: "Enter a Riot ID like Name#TAG." });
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
      setState({ kind: "error", message: "Couldn't reach the server. Check your connection." });
    } finally {
      busy.current = false;
    }
  }, []);

  // shared links (?id=Name%23TAG) look the player up straight away
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the shared link
      setInput(id);
      void lookup(id);
    }
  }, [lookup]);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(input);
        }}
        className="flex gap-2"
      >
        <label htmlFor="riot-id" className="sr-only">
          Riot ID
        </label>
        <input
          id="riot-id"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Name#TAG"
          autoComplete="off"
          spellCheck={false}
          maxLength={22}
          className="min-w-0 flex-1 rounded-md border border-line bg-card px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-muted/60"
        />
        <button
          type="submit"
          disabled={state.kind === "loading"}
          className="inline-flex items-center gap-1.5 rounded-md bg-fg px-3.5 py-2 text-sm font-medium text-bg hover:opacity-85 disabled:opacity-60"
        >
          {state.kind === "loading" ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          Check
        </button>
      </form>

      <div aria-live="polite" className="mt-6">
        {state.kind === "loading" && <ResultSkeleton />}
        {state.kind === "error" && (
          <p className="rounded-md border border-line bg-card px-3 py-2.5 text-sm text-muted">{state.message}</p>
        )}
        {state.kind === "done" && <Result data={state.data} />}
      </div>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-5 w-40 animate-pulse rounded bg-line/50" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-xl bg-line/40" />
        <div className="h-28 animate-pulse rounded-xl bg-line/40" />
      </div>
      <div className="h-40 animate-pulse rounded-xl bg-line/30" />
    </div>
  );
}

function RankCard({ label, tier, title, sub }: { label: string; tier?: number; title: string; sub: string }) {
  const color = colorFor(tier);
  return (
    <div className="rounded-xl border border-line bg-card p-4" style={{ borderTopColor: color, borderTopWidth: 3 }}>
      <p className="font-mono text-[11px] tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-xl font-semibold tracking-tight">
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
        {title}
      </p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </div>
  );
}

function Diff({ diff }: { diff: number }) {
  const div = Math.round((diff / 100) * 10) / 10;
  const flat = Math.abs(diff) < 35;
  const Icon = flat ? Minus : diff > 0 ? ArrowUp : ArrowDown;
  const cls = flat ? "text-muted" : diff > 0 ? "text-accent" : "text-[#d0435f]";
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 font-mono text-xs whitespace-nowrap tabular-nums ${cls}`}>
      <Icon className="size-3.5" aria-hidden />
      {flat ? "even" : `${diff > 0 ? "+" : ""}${div} div`}
    </span>
  );
}

function Result({ data }: { data: MmrResult }) {
  const { player, current, estimate, signals, games } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold tracking-tight">
          {player.name}
          <span className="text-muted">#{player.tag}</span>
        </h2>
        <span className="font-mono text-xs text-muted uppercase">
          {player.region} · level {player.level}
        </span>
      </div>

      {!current ? (
        <p className="rounded-md border border-line bg-card px-3 py-2.5 text-sm text-muted">
          No recent competitive games found. Play a few ranked matches and check again.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <RankCard label="Current rank" tier={current.tier} title={current.name} sub={`${current.rr} RR`} />
            {estimate ? (
              <RankCard
                label="Estimated MMR"
                tier={estimate.tier}
                title={estimate.name}
                sub={`${estimate.confidence} confidence`}
              />
            ) : (
              <RankCard label="Estimated MMR" title="Not enough games" sub="Needs at least 3 recent ranked games" />
            )}
          </div>

          {estimate && (
            <div className="flex items-start gap-3 rounded-xl border border-line bg-card p-4">
              <Diff diff={estimate.diff} />
              <p className="text-sm leading-relaxed">{estimate.verdict}</p>
            </div>
          )}

          <section>
            <h3 className="mb-3 font-mono text-[11px] tracking-wide text-muted uppercase">What it&apos;s based on</h3>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg border border-line p-3">
                <dt className="text-xs text-muted">Average lobby rank</dt>
                <dd className="mt-1 font-medium">
                  {signals.lobby ? (
                    <>
                      {signals.lobby.name}{" "}
                      <span className="text-xs font-normal text-muted">over {signals.lobby.games} games</span>
                    </>
                  ) : (
                    <span className="text-muted">No match details</span>
                  )}
                </dd>
              </div>
              <div className="rounded-lg border border-line p-3">
                <dt className="text-xs text-muted">RR per win / loss</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {signals.rr ? (
                    <>
                      <span className="text-accent">+{signals.rr.avgWin}</span> /{" "}
                      <span className="text-[#d0435f]">−{signals.rr.avgLoss}</span>{" "}
                      <span className="text-xs font-normal text-muted">
                        ({signals.rr.wins}W {signals.rr.losses}L)
                      </span>
                    </>
                  ) : (
                    <span className="text-muted">Not enough games</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </>
      )}

      {games.length > 0 && (
        <section>
          <h3 className="mb-3 font-mono text-[11px] tracking-wide text-muted uppercase">Recent ranked games</h3>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-card text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-normal">Map</th>
                  <th className="px-3 py-2 font-normal">Result</th>
                  <th className="px-3 py-2 text-right font-normal">RR</th>
                  <th className="px-3 py-2 font-normal">Lobby</th>
                </tr>
              </thead>
              <tbody>
                {games.map((g, i) => (
                  <tr key={g.matchId || i} className="border-t border-line">
                    <td className="px-3 py-2">
                      {g.map ?? "—"}
                      {g.date && (
                        <span className="block text-[11px] text-muted">
                          {new Date(g.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          g.result === "win" ? "text-accent" : g.result === "loss" ? "text-[#d0435f]" : "text-muted"
                        }
                      >
                        {g.result ? g.result[0].toUpperCase() + g.result.slice(1) : "—"}
                      </span>
                      {g.score && <span className="ml-1.5 font-mono text-xs text-muted">{g.score}</span>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {g.change === undefined ? "—" : `${g.change > 0 ? "+" : ""}${g.change}`}
                    </td>
                    <td className="px-3 py-2">
                      {g.lobbyName ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full" style={{ background: colorFor(g.lobbyTier) }} aria-hidden />
                          {g.lobbyName}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
