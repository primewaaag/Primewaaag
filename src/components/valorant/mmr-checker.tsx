"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, Loader2, Search, Share2 } from "lucide-react";
import type { GameRow, MmrResult, TeamBoard } from "@/lib/valorant/estimate";
import { parseRiotId, playerPath } from "@/lib/valorant/riot-id";
import { RANKS, isRanked, tierName } from "@/lib/valorant/ranks";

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

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; data: MmrResult };

// recent lookups, kept only in this browser
const RECENT_KEY = "pw-valorant-recent";
type Recent = { name: string; tag: string; tier?: number };

function readRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecent(list: Recent[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {}
}

export function MmrChecker({ initialId }: { initialId?: string }) {
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [recent, setRecent] = useState<Recent[]>([]);
  const busy = useRef(false);
  const tagRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const lookup = useCallback(async (raw: string) => {
    const id = parseRiotId(raw);
    if (!id) {
      setState({
        kind: "error",
        message: "Enter your Riot name and tag, like Name and EUW.",
      });
      return;
    }
    if (busy.current) return;
    busy.current = true;
    setState({ kind: "loading" });

    const full = `${id.name}#${id.tag}`;
    // every result has its own link: /valorant/Name-TAG
    window.history.replaceState(null, "", playerPath(id.name, id.tag));

    try {
      const res = await fetch(`/api/valorant/mmr?id=${encodeURIComponent(full)}`);
      const body = await res.json().catch(() => null);
      if (!res.ok)
        setState({
          kind: "error",
          message: body?.error ?? "Something went wrong. Try again.",
        });
      else {
        const data = body as MmrResult;
        setState({ kind: "done", data });
        const entry = {
          name: data.player.name,
          tag: data.player.tag,
          tier: data.current?.tier,
        };
        const key = (r: Recent) => `${r.name}#${r.tag}`.toLowerCase();
        const list = [entry, ...readRecent().filter((r) => key(r) !== key(entry))];
        saveRecent(list);
        setRecent(list);
      }
    } catch {
      setState({
        kind: "error",
        message: "Couldn't reach the server. Check your connection and try again.",
      });
    } finally {
      busy.current = false;
    }
  }, []);

  // player links (/valorant/Name-TAG, or the older ?id=Name%23TAG) look the player up straight away
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of this browser's history
    setRecent(readRecent());
    const id = parseRiotId(initialId ?? new URLSearchParams(window.location.search).get("id"));
    if (id) {
      setName(id.name);
      setTag(id.tag);
      void lookup(`${id.name}#${id.tag}`);
    }
  }, [lookup, initialId]);

  // typing or pasting "Name#TAG" into the name field fills both
  const onName = (v: string) => {
    const at = v.indexOf("#");
    if (at === -1) return setName(v);
    setName(v.slice(0, at));
    setTag(
      v
        .slice(at + 1)
        .replace(/#/g, "")
        .slice(0, 5),
    );
    tagRef.current?.focus();
  };

  // back to an empty search box
  const reset = () => {
    setState({ kind: "idle" });
    setName("");
    setTag("");
    window.history.replaceState(null, "", "/valorant");
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  if (state.kind === "done") return <Result data={state.data} onReset={reset} />;

  return (
    <div>
      <HomeLink />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Valorant hidden MMR checker</h1>
      <p className="mt-1.5 mb-6 max-w-prose text-sm text-muted">
        Find out whether matchmaking rates you above or below your rank. Free, no sign-up, no email.
      </p>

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
              ref={nameRef}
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

      {recent.length > 0 && state.kind !== "loading" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">Recent</span>
          {recent.map((r) => (
            <button
              key={`${r.name}#${r.tag}`}
              type="button"
              onClick={() => {
                setName(r.name);
                setTag(r.tag);
                void lookup(`${r.name}#${r.tag}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card py-1 pr-2.5 pl-1.5 transition hover:border-muted/60"
            >
              <RankIcon tier={r.tier ?? 0} size={16} />
              <span>
                {r.name}
                <span className="text-muted">#{r.tag}</span>
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              saveRecent([]);
              setRecent([]);
            }}
            className="text-muted underline-offset-2 hover:text-fg hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      <div aria-live="polite" className="mt-10">
        {state.kind === "loading" && <Skeleton />}
        {state.kind === "error" && <p className="text-sm text-muted">{state.message}</p>}
      </div>
    </div>
  );
}

function HomeLink() {
  return (
    <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
      <ArrowLeft className="size-3.5" /> Home
    </Link>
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
    <div
      className="mt-3 pt-6 pb-6"
      role="img"
      aria-label="Your rank and estimated MMR on the ladder from Iron to Radiant"
    >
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
            style={{
              left: pos(lo),
              width: `calc(${pos(hi)} - ${pos(lo)})`,
              background: RED,
            }}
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

function Result({ data, onReset }: { data: MmrResult; onReset: () => void }) {
  const { player, current, estimate, signals, games, notes, summary, trend, peak, lastAct } = data;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <HomeLink />
        <div className="flex items-center gap-2">
          <ShareButton />
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-muted/60"
          >
            <Search className="size-3.5" aria-hidden />
            Check another player
          </button>
        </div>
      </div>

      <header className="mt-8 flex items-center gap-4">
        {player.card ? (
          <Image
            src={player.card}
            alt=""
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-xl border border-line bg-line/40 object-cover"
          />
        ) : (
          <span className="size-16 shrink-0 rounded-xl border border-line bg-line/40" aria-hidden />
        )}
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight">
            {player.name}
            <span className="font-normal text-muted">#{player.tag}</span>
          </h1>
          <p className="mt-0.5 text-sm text-muted">
            <span className="uppercase">{player.region}</span>, level {player.level}
          </p>
        </div>
      </header>

      {(peak || lastAct) && (
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {peak && (
            <div className="flex items-center gap-2">
              <dt className="text-muted">Peak</dt>
              <dd className="flex items-center gap-1.5">
                <RankIcon tier={peak.tier} size={22} />
                {peak.name}
                {peak.season && <span className="text-xs text-muted uppercase">{peak.season}</span>}
              </dd>
            </div>
          )}
          {lastAct && (
            <div className="flex items-center gap-2">
              <dt className="text-muted">Last act</dt>
              <dd className="flex items-center gap-1.5">
                <RankIcon tier={lastAct.tier} size={22} />
                {lastAct.name}
                <span className="text-xs text-muted">
                  {lastAct.wins} wins in {lastAct.games} games
                </span>
              </dd>
            </div>
          )}
        </dl>
      )}

      {!current ? (
        <p className="mt-8 text-sm text-muted">
          No recent ranked games on this account. Play a few competitive matches, then check again.
        </p>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
            <RankName tier={current.tier} name={current.name} />
            {estimate && (
              <>
                <ArrowRight className="size-5 shrink-0" style={{ color: tone(estimate.diff) }} aria-hidden />
                <RankName tier={estimate.tier} name={estimate.name} />
              </>
            )}
          </div>

          {estimate ? (
            <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span
                className="text-3xl font-semibold tracking-tight tabular-nums"
                style={{ color: tone(estimate.diff) }}
              >
                {percentLabel(estimate.percent)}
              </span>
              <span className="text-sm text-muted">
                {Math.abs(estimate.diff) < 35
                  ? `right at your rank. ${current.rr} RR now, ${estimate.confidence} confidence.`
                  : `${estimate.diff > 0 ? "better" : "lower"} than your rank (${divisions(estimate.diff).toLowerCase()}). ${current.rr} RR now, ${estimate.confidence} confidence.`}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted">{current.rr} RR now. Not enough recent games for an estimate yet.</p>
          )}

          <Ladder rank={current.elo} mmr={estimate?.elo} />

          {estimate && <p className="mt-6 max-w-prose text-[15px] leading-relaxed">{estimate.verdict}</p>}

          {(signals.lobby || signals.rr || signals.perf) && (
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
              {signals.lobby && (
                <>
                  Your last {signals.lobby.games} lobbies averaged <span className="text-fg">{signals.lobby.name}</span>
                  .{" "}
                </>
              )}
              {signals.rr && (
                <>
                  Over {signals.rr.wins + signals.rr.losses} games, wins gave{" "}
                  <span style={{ color: WIN }}>+{signals.rr.avgWin} RR</span> and losses took{" "}
                  <span style={{ color: LOSS }}>−{signals.rr.avgLoss} RR</span> on average.{" "}
                </>
              )}
              {signals.perf &&
                (Math.abs(signals.perf.acs) < 3 ? (
                  <>
                    You put up about the same combat score as the rest of your lobbies, with a {signals.perf.kd} K/D
                    against their {signals.perf.lobbyKd}.
                  </>
                ) : (
                  <>
                    You put up{" "}
                    <span style={{ color: tone(signals.perf.acs * 3) }}>
                      {Math.abs(signals.perf.acs)}% {signals.perf.acs > 0 ? "more" : "less"} combat score
                    </span>{" "}
                    than the rest of your lobbies, with a {signals.perf.kd} K/D against their {signals.perf.lobbyKd}.
                  </>
                ))}
            </p>
          )}

          {notes.length > 0 && (
            <ul className="mt-4 max-w-prose space-y-1 text-xs text-muted">
              {notes.map((n) => (
                <li key={n} className="flex gap-1.5">
                  <Info className="mt-px size-3.5 shrink-0" aria-hidden />
                  {n}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {summary && <Summary s={summary} />}

      {trend.length >= 3 && <RankGraph points={trend} />}

      {games.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold tracking-tight">Recent ranked games</h2>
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

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    // phones get the native share sheet; everywhere else the link is copied
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ url, title: document.title });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-muted/60"
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Share2 className="size-3.5" aria-hidden />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

function Summary({ s }: { s: NonNullable<MmrResult["summary"]> }) {
  const decided = s.wins + s.losses;
  const stats = [
    {
      label: "Win rate",
      value: decided ? `${Math.round((s.wins / decided) * 100)}%` : "–",
      sub: `${s.wins}W ${s.losses}L`,
    },
    { label: "K/D", value: s.kd.toFixed(2) },
    { label: "Combat score", value: String(s.acs), sub: "per round" },
    { label: "Headshots", value: s.hs === undefined ? "–" : `${s.hs}%` },
  ];
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-semibold tracking-tight">Last {s.games} games</h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
        {stats.map((x) => (
          <div key={x.label} className="bg-bg px-4 py-3">
            <dt className="text-xs text-muted">{x.label}</dt>
            <dd className="mt-0.5 text-xl font-semibold tracking-tight tabular-nums">
              {x.value}
              {x.sub && <span className="ml-1.5 text-xs font-normal text-muted">{x.sub}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {s.agents.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {s.agents.map((a) => (
            <li key={a.name} className="flex items-center gap-2">
              <AgentIcon src={a.icon} name={a.name} size={28} />
              <span>
                {a.name}
                <span className="ml-1.5 text-xs text-muted">
                  {a.games} {a.games === 1 ? "game" : "games"}, {Math.round((a.wins / a.games) * 100)}% won
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Rank after each game: a line over division gridlines, dots green for wins and red for losses. */
function RankGraph({ points }: { points: MmrResult["trend"] }) {
  // drawn at the real width, so text and dots keep their size on phones
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 480 ? 170 : 160,
    PAD_L = 8,
    PAD_R = 78,
    PAD_Y = 14;
  const elos = points.map((p) => p.elo);
  const lo = Math.floor((Math.min(...elos) - 20) / 100) * 100;
  const hi = Math.ceil((Math.max(...elos) + 20) / 100) * 100;
  const x = (i: number) => PAD_L + (i / Math.max(points.length - 1, 1)) * (W - PAD_L - PAD_R);
  const y = (e: number) => PAD_Y + (1 - (e - lo) / Math.max(hi - lo, 1)) * (H - 2 * PAD_Y);
  const lines: number[] = [];
  for (let e = lo; e <= hi; e += 100) lines.push(e);
  const step = Math.ceil(lines.length / 4); // at most ~4 labels
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.elo).toFixed(1)}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const net = last.elo - first.elo;

  return (
    <section className="mt-10">
      <h2 className="mb-1 text-sm font-semibold tracking-tight">Rank over the last {points.length} games</h2>
      <p className="mb-3 text-xs text-muted">
        {net === 0 ? "No change" : `${net > 0 ? "+" : "−"}${Math.abs(net)} RR`} from {tierName(first.tier)} to{" "}
        {tierName(last.tier)}
      </p>
      <div ref={box}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          className="block max-w-full"
          role="img"
          aria-label={`Rank went from ${tierName(first.tier)} to ${tierName(last.tier)} over ${points.length} games`}
        >
          {lines.map((e, i) => (
            <g key={e}>
              <line x1={PAD_L} x2={W - PAD_R + 8} y1={y(e)} y2={y(e)} stroke="var(--line)" strokeDasharray="3 4" />
              {i % step === 0 && e < hi && (
                <text x={W - PAD_R + 14} y={y(e) - 4} fontSize="11" fill="var(--muted)">
                  {tierName(Math.min(3 + e / 100, 27))}
                </text>
              )}
            </g>
          ))}
          <path d={path} fill="none" stroke="var(--fg)" strokeOpacity="0.7" strokeWidth="1.75" strokeLinejoin="round" />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.elo)}
              r={i === points.length - 1 ? 4.5 : 2.75}
              fill={p.change > 0 ? WIN : p.change < 0 ? LOSS : "var(--muted)"}
            >
              <title>{`${tierName(p.tier)}, ${p.change > 0 ? "+" : ""}${p.change} RR`}</title>
            </circle>
          ))}
        </svg>
      </div>
    </section>
  );
}

function tone(diff: number) {
  return diff >= 35 ? WIN : diff <= -35 ? LOSS : "var(--muted)";
}

function percentLabel(p: number) {
  return `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)}%`;
}

function RankIcon({ tier, size, className = "" }: { tier: number; size: number; className?: string }) {
  const t = isRanked(tier) ? tier : 0;
  return (
    <Image
      src={`/ranks/${t}.png`}
      alt={tierName(t)}
      title={tierName(t)}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
    />
  );
}

function AgentIcon({ src, name, size }: { src?: string; name?: string; size: number }) {
  if (!src)
    return <span className="shrink-0 rounded-md bg-line/60" style={{ width: size, height: size }} aria-hidden />;
  return (
    <Image
      src={src}
      alt={name ?? "Agent"}
      title={name}
      width={size}
      height={size}
      className="shrink-0 rounded-md bg-line/40"
    />
  );
}

function RankName({ tier, name }: { tier: number; name: string }) {
  return (
    <span className="flex items-center gap-2 text-2xl font-semibold tracking-tight whitespace-nowrap sm:text-3xl">
      <RankIcon tier={tier} size={44} />
      {name}
    </span>
  );
}

const dateLabel = (d?: string) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : undefined;

function GameItem({ g }: { g: GameRow }) {
  const [open, setOpen] = useState(false);
  const color = g.result === "win" ? WIN : g.result === "loss" ? LOSS : "var(--muted)";
  const canOpen = !!g.teams?.length;
  const date = dateLabel(g.date);

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={!canOpen}
        aria-expanded={canOpen ? open : undefined}
        className="grid w-full grid-cols-[3px_auto_1fr_auto_1rem] items-center gap-x-3 py-2.5 text-left text-sm transition hover:bg-line/25 disabled:cursor-default disabled:hover:bg-transparent sm:grid-cols-[3px_auto_1fr_5.5rem_9rem_3rem_1rem]"
      >
        <span className="h-8 rounded-full" style={{ background: color }} aria-hidden />
        <AgentIcon src={g.agentIcon} name={g.agent} size={32} />
        <span className="min-w-0">
          <span className="block truncate">{g.map ?? "Unknown map"}</span>
          <span className="block text-xs text-muted">
            {g.result ? g.result[0].toUpperCase() + g.result.slice(1) : "No result"}
            {g.score && ` ${g.score}`}
            {date && `, ${date}`}
          </span>
        </span>
        <span className="hidden text-xs tabular-nums sm:block">
          {g.kda ?? ""}
          {g.acs !== undefined && <span className="block text-muted">{g.acs} ACS</span>}
        </span>
        <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
          {g.lobbyTier !== undefined && (
            <>
              <RankIcon tier={g.lobbyTier} size={20} />
              {g.lobbyName} lobby
            </>
          )}
        </span>
        <span className="text-right tabular-nums" style={{ color: g.change ? color : "var(--muted)" }}>
          {g.change === undefined ? "" : `${g.change > 0 ? "+" : ""}${g.change}`}
        </span>
        {canOpen ? (
          <ChevronDown className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        ) : (
          <span />
        )}
      </button>

      {open && g.teams && (
        <div className="space-y-4 pt-1 pb-5">
          {g.teams.map((t) => (
            <Team key={t.id} t={t} />
          ))}
        </div>
      )}
    </li>
  );
}

function Team({ t }: { t: TeamBoard }) {
  const outcome = t.won === undefined ? "" : t.won ? "won" : "lost";
  return (
    <div>
      <p className="mb-1 text-xs text-muted">
        <span className="font-medium text-fg">{t.you ? "Your team" : "Enemy team"}</span>
        {outcome && `, ${outcome}`}
        {t.rounds !== undefined && ` with ${t.rounds} rounds`}
      </p>
      <table className="w-full text-sm">
        <thead className="text-[11px] text-muted">
          <tr>
            <th className="py-1 text-left font-normal">Player</th>
            <th className="w-20 py-1 text-right font-normal">K/D/A</th>
            <th className="w-12 py-1 text-right font-normal">ACS</th>
            <th className="hidden w-12 py-1 text-right font-normal sm:table-cell">HS%</th>
          </tr>
        </thead>
        <tbody>
          {t.players.map((p, i) => (
            <tr key={`${p.name}#${p.tag}-${i}`} className={p.you ? "bg-line/40" : ""}>
              <td className="py-1 pr-2">
                <span className="flex min-w-0 items-center gap-2">
                  <AgentIcon src={p.agentIcon} name={p.agent} size={26} />
                  <RankIcon tier={p.tier} size={20} />
                  <span className="truncate">
                    <span className={p.you ? "font-medium" : ""}>{p.name || "Hidden player"}</span>
                    {p.tag && <span className="text-muted">#{p.tag}</span>}
                  </span>
                </span>
              </td>
              <td className="py-1 text-right tabular-nums">
                {p.kills}/{p.deaths}/{p.assists}
              </td>
              <td className="py-1 text-right tabular-nums">{p.acs}</td>
              <td className="hidden py-1 text-right text-muted tabular-nums sm:table-cell">
                {p.hs === undefined ? "–" : `${p.hs}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
