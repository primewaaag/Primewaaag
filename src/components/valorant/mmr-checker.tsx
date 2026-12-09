"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  History,
  Info,
  Loader2,
  Search,
  Share2,
  X,
} from "lucide-react";
import type { GameRow, MmrResult, TeamBoard } from "@/lib/valorant/estimate";
import { parsePlayerSlug, parseRiotId, playerPath } from "@/lib/valorant/riot-id";
import { isRanked, tierName, typicalHs } from "@/lib/valorant/ranks";

const RED = "#ff4655";
const WIN = "var(--accent)";
const LOSS = "#e5484d";

type State =
  | { kind: "idle" }
  | { kind: "loading"; id?: string }
  | { kind: "error"; message: string; status?: number; id?: string }
  | { kind: "done"; data: MmrResult };

// the site owner's own account, for the "check Primewaaag's MMR" shortcut
const OWNER = { name: "CheeksClapper", tag: "74738" };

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
  // a player link starts in the loading view straight away, so a reload never flashes the search box
  const start = parseRiotId(initialId);
  const [name, setName] = useState(start?.name ?? "");
  const [tag, setTag] = useState(start?.tag ?? "");
  const [state, setState] = useState<State>(
    start ? { kind: "loading", id: `${start.name}#${start.tag}` } : { kind: "idle" },
  );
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
    const full = `${id.name}#${id.tag}`;
    setState({ kind: "loading", id: full });

    // every result has its own link: /valorant/Name-TAG
    // (left alone when already there, so a shared link keeps its ?vs= comparison)
    const path = playerPath(id.name, id.tag);
    if (decodeURIComponent(window.location.pathname) !== decodeURIComponent(path))
      window.history.replaceState(null, "", path);

    try {
      const res = await fetch(`/api/valorant/mmr?id=${encodeURIComponent(full)}`);
      const body = await res.json().catch(() => null);
      if (!res.ok)
        setState({
          kind: "error",
          message: body?.error ?? "Something went wrong. Try again.",
          status: res.status,
          id: full,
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
  if (state.kind === "loading") return <Loading id={state.id} />;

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
          className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
          style={{ background: RED }}
        >
          Check MMR
        </button>
      </form>

      <p className="mt-3 text-xs text-muted">
        Want to see one first?{" "}
        <button
          type="button"
          onClick={() => {
            setName(OWNER.name);
            setTag(OWNER.tag);
            void lookup(`${OWNER.name}#${OWNER.tag}`);
          }}
          className="font-medium text-fg underline decoration-line underline-offset-2 hover:decoration-fg"
        >
          Check Primewaaag&apos;s MMR
        </button>
      </p>

      {recent.length > 0 && (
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
        {state.kind === "error" && <ErrorNote state={state} />}
      </div>
    </div>
  );
}

function ErrorNote({ state }: { state: Extract<State, { kind: "error" }> }) {
  const notFound = state.status === 404;
  return (
    <div className="rounded-xl border border-line px-4 py-4 text-sm">
      <p className="font-medium">{notFound ? `Couldn't find ${state.id}` : state.message}</p>
      {notFound ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>Check the spelling. Spaces and special letters count, capitals don&apos;t.</li>
          <li>The tag is the part after the #, shown under your name in game.</li>
          <li>Recently renamed? The new name can take a little while to show up.</li>
        </ul>
      ) : state.status === 429 ? (
        <p className="mt-1 text-muted">Wait a minute, then try again.</p>
      ) : null}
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

// One request does all the work; these steps just say roughly where it is.
const STEPS = [
  [0, "Finding the account"],
  [900, "Reading recent ranked games"],
  [2200, "Comparing lobby ranks"],
  [3800, "Working out the hidden MMR"],
  [7000, "Still going, the data service is slow right now"],
] as const;

function Loading({ id }: { id?: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = STEPS.slice(1).map(([at], i) => setTimeout(() => setStep(i + 1), at));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div>
      <HomeLink />
      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line px-4 py-5 sm:px-5 sm:py-6">
        <span className="size-16 shrink-0 animate-pulse rounded-xl bg-line/50" aria-hidden />
        <div className="min-w-0">
          <p className="truncate text-2xl font-semibold tracking-tight">
            {id ? (
              <>
                {id.split("#")[0]}
                <span className="font-normal text-muted">#{id.split("#")[1]}</span>
              </>
            ) : (
              "Looking up"
            )}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted" role="status">
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            {STEPS[step][1]}…
          </p>
        </div>
      </div>
      <div className="mt-8">
        <Skeleton />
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

function divisions(diff: number) {
  const d = Math.round((Math.abs(diff) / 100) * 10) / 10;
  if (Math.abs(diff) < 35) return "Even";
  return `${diff > 0 ? "+" : "−"}${d} ${d === 1 ? "division" : "divisions"}`;
}

function Result({ data, onReset }: { data: MmrResult; onReset: () => void }) {
  const { player, current, estimate, signals, games, notes, summary, peak, lastAct } = data;
  const [comparing, setComparing] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <HomeLink />
        <div className="flex items-center gap-2">
          <ShareButton />
          <ImageButton player={player} />
          <button
            type="button"
            onClick={() => setComparing((c) => !c)}
            aria-pressed={comparing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-muted/60 aria-pressed:border-muted/60"
          >
            <ArrowLeftRight className="size-3.5" aria-hidden />
            <span className="sr-only sm:not-sr-only">Compare</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-muted/60"
          >
            <Search className="size-3.5" aria-hidden />
            <span className="sm:hidden">New search</span>
            <span className="hidden sm:inline">Check another player</span>
          </button>
        </div>
      </div>

      <PlayerHeader player={player} />

      <Compare data={data} open={comparing} setOpen={setComparing} />

      <SinceLastCheck data={data} />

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
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span
                className="text-3xl font-semibold tracking-tight tabular-nums"
                style={{ color: tone(estimate.diff) }}
              >
                {percentLabel(estimate.percent)}
              </span>
              <span className="text-sm text-muted">
                {Math.abs(estimate.diff) < 35
                  ? "right at your rank"
                  : `${estimate.diff > 0 ? "better" : "lower"} than your rank`}
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">
                {estimate.confidence[0].toUpperCase() + estimate.confidence.slice(1)} confidence
              </span>
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted">Not enough recent games for an estimate yet.</p>
          )}

          <Progress current={current} progress={data.progress} />

          {estimate && <p className="mt-6 max-w-prose text-[15px] leading-relaxed">{estimate.verdict}</p>}

          <Evidence signals={signals} currentElo={current.elo} />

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

      {(peak || lastAct) && <PastRanks peak={peak} lastAct={lastAct} />}

      {summary && <Summary s={summary} maps={data.maps} tier={current?.tier} lobbyKd={signals.perf?.lobbyKd} />}

      {data.teammates.length > 0 && <Teammates list={data.teammates} />}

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

function PlayerHeader({ player }: { player: MmrResult["player"] }) {
  return (
    <header className="relative mt-6 overflow-hidden rounded-2xl border border-line">
      {player.cardWide && (
        <Image
          src={player.cardWide}
          alt=""
          fill
          sizes="(max-width: 720px) 100vw, 640px"
          className="object-cover object-center opacity-60"
          priority
        />
      )}
      {/* fade the art into the page so the name always reads */}
      <div className="absolute inset-0 bg-linear-to-r from-bg via-bg/85 to-bg/30" aria-hidden />
      <div className="relative flex items-center gap-4 px-4 py-5 sm:px-5 sm:py-6">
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
      </div>
    </header>
  );
}

// the last result for each player, kept in this browser, for "since your last check"
const lastKey = (p: MmrResult["player"]) => `pw-valorant-last:${p.name}#${p.tag}`.toLowerCase();
type LastCheck = { at: number; elo: number; mmr?: number };

function ago(ms: number) {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const min = Math.round(ms / 60000);
  if (min < 60) return rtf.format(-min, "minute");
  const h = Math.round(min / 60);
  if (h < 24) return rtf.format(-h, "hour");
  return rtf.format(-Math.round(h / 24), "day");
}

function SinceLastCheck({ data }: { data: MmrResult }) {
  const [prev, setPrev] = useState<(LastCheck & { when: string }) | null>(null);
  useEffect(() => {
    if (!data.current) return;
    const key = lastKey(data.player);
    try {
      const old = JSON.parse(localStorage.getItem(key) ?? "null") as LastCheck | null;
      // only compare against a check from a while ago, not a reload a minute later
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading this browser's earlier result
      if (old && Date.now() - old.at > 15 * 60000) setPrev({ ...old, when: ago(Date.now() - old.at) });
      if (!old || Date.now() - old.at > 15 * 60000)
        localStorage.setItem(key, JSON.stringify({ at: Date.now(), elo: data.current.elo, mmr: data.estimate?.elo }));
    } catch {}
  }, [data]);

  if (!prev || !data.current) return null;
  const rr = data.current.elo - prev.elo;
  const mmr = data.estimate && prev.mmr !== undefined ? data.estimate.elo - prev.mmr : undefined;
  const mmrText =
    mmr === undefined
      ? ""
      : Math.abs(mmr) < 35
        ? ", MMR about the same"
        : `, MMR ${mmr > 0 ? "up" : "down"} ${divisions(mmr).replace(/^[+−]/, "").toLowerCase()}`;
  return (
    <p className="mt-4 flex items-center gap-2 text-sm">
      <History className="size-4 shrink-0 text-muted" aria-hidden />
      <span>
        <span className="text-muted">Since your last check {prev.when}: </span>
        <span style={{ color: rr > 0 ? WIN : rr < 0 ? LOSS : undefined }}>
          {rr === 0 ? "no RR change" : `${rr > 0 ? "+" : "−"}${Math.abs(rr)} RR`}
        </span>
        {mmrText}
      </span>
    </p>
  );
}

function Progress({
  current,
  progress,
}: {
  current: NonNullable<MmrResult["current"]>;
  progress: MmrResult["progress"];
}) {
  const parts: React.ReactNode[] = [
    <span key="rr">
      {current.rr} RR in {current.name}
    </span>,
  ];
  if (progress.winsToRankUp && progress.nextRank)
    parts.push(
      <span key="up">
        about {progress.winsToRankUp} {progress.winsToRankUp === 1 ? "win" : "wins"} to {progress.nextRank}
      </span>,
    );
  if (progress.streak)
    parts.push(
      <span key="streak" style={{ color: progress.streak.kind === "win" ? WIN : LOSS }}>
        {progress.streak.count}-game {progress.streak.kind} streak
      </span>,
    );
  return <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">{parts}</p>;
}

type Read = "Above" | "Even" | "Below";
const readOf = (x: number, even: number): Read => (x > even ? "Above" : x < -even ? "Below" : "Even");

/** The three reasons behind the estimate, each with a one-word read. */
function Evidence({ signals, currentElo }: { signals: MmrResult["signals"]; currentElo: number }) {
  const tiles: { label: string; value: React.ReactNode; sub: string; read: Read }[] = [];
  if (signals.lobby)
    tiles.push({
      label: "Lobbies",
      value: signals.lobby.name,
      sub: `median of ${signals.lobby.games} games, newest counting most`,
      read: readOf(signals.lobby.elo - currentElo, 35),
    });
  if (signals.rr)
    tiles.push({
      label: "RR per game",
      value: (
        <>
          <span style={{ color: WIN }}>+{signals.rr.avgWin}</span>
          <span className="text-muted"> / </span>
          <span style={{ color: LOSS }}>−{signals.rr.avgLoss}</span>
        </>
      ),
      sub: `wins / losses over ${signals.rr.wins + signals.rr.losses} games`,
      read: readOf(signals.rr.avgWin - signals.rr.avgLoss, 3),
    });
  if (signals.perf)
    tiles.push({
      label: "Performance",
      value: `${signals.perf.acs > 0 ? "+" : signals.perf.acs < 0 ? "−" : "±"}${Math.abs(signals.perf.acs)}%`,
      sub: `combat score vs lobby, K/D ${signals.perf.kd}`,
      read: readOf(signals.perf.acs, 3),
    });
  if (!tiles.length) return null;
  const color = { Above: WIN, Even: "var(--muted)", Below: LOSS };
  return (
    <section className="mt-6">
      <h2 className="sr-only">What the estimate is based on</h2>
      <dl className="grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-line px-4 py-3">
            <dt className="flex items-center justify-between text-xs text-muted">
              {t.label}
              <span className="font-medium" style={{ color: color[t.read] }}>
                {t.read}
              </span>
            </dt>
            <dd className="mt-1 text-lg font-semibold tracking-tight tabular-nums">{t.value}</dd>
            <dd className="text-xs text-muted">{t.sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** "Above lobbies 1.02" style note for a stat; inside `even` it just names the reference. */
function compareNote(diff: number, even: number, ref: string) {
  return { text: ref, color: diff > even ? WIN : diff < -even ? LOSS : undefined };
}

/** Saves the result as an image, or hands it to the share sheet on phones (stories, Discord). */
function ImageButton({ player }: { player: MmrResult["player"] }) {
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/valorant/card?id=${encodeURIComponent(`${player.name}#${player.tag}`)}`);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const name = `${player.name}-${player.tag}-mmr.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
        } catch {}
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      alert("Couldn't make the image right now. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={save}
      disabled={busy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium transition hover:border-muted/60 disabled:opacity-60"
    >
      {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Download className="size-3.5" aria-hidden />}
      <span className="sr-only sm:not-sr-only">Image</span>
    </button>
  );
}

function Teammates({ list }: { list: MmrResult["teammates"] }) {
  return (
    <section className="mt-10">
      <h2 className="text-sm font-semibold tracking-tight">Often on your team</h2>
      <p className="mt-0.5 mb-3 text-xs text-muted">Teammates in more than one recent game, likely a duo or stack.</p>
      <ul className="flex flex-wrap gap-2">
        {list.map((t) => (
          <li key={`${t.name}#${t.tag}`}>
            <Link
              href={playerPath(t.name, t.tag)}
              className="inline-flex items-center gap-2 rounded-xl border border-line py-2 pr-3.5 pl-2.5 text-sm transition hover:border-muted/60"
            >
              <RankIcon tier={t.tier} size={24} />
              <span>
                {t.name}
                <span className="text-muted">#{t.tag}</span>
                <span className="block text-xs text-muted">
                  {t.wins} of {t.games} won together
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Other = { kind: "loading"; id: string } | { kind: "error"; message: string } | { kind: "done"; data: MmrResult };

/** Side by side with another player. The pick goes into the link as ?vs=Name-TAG so it can be shared. */
function Compare({ data, open, setOpen }: { data: MmrResult; open: boolean; setOpen: (o: boolean) => void }) {
  const [input, setInput] = useState("");
  const [other, setOther] = useState<Other | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const run = useCallback(async (raw: string) => {
    const id = parseRiotId(raw);
    if (!id) return setOther({ kind: "error", message: "Enter a Riot ID like Name#TAG." });
    const full = `${id.name}#${id.tag}`;
    setOther({ kind: "loading", id: full });
    const url = new URL(window.location.href);
    url.searchParams.set("vs", `${id.name}-${id.tag}`);
    window.history.replaceState(null, "", url);
    try {
      const res = await fetch(`/api/valorant/mmr?id=${encodeURIComponent(full)}`);
      const body = await res.json().catch(() => null);
      if (!res.ok) setOther({ kind: "error", message: body?.error ?? "Something went wrong. Try again." });
      else setOther({ kind: "done", data: body as MmrResult });
    } catch {
      setOther({ kind: "error", message: "Couldn't reach the server. Try again." });
    }
  }, []);

  // a shared link with ?vs= opens the comparison straight away
  useEffect(() => {
    const vs = new URLSearchParams(window.location.search).get("vs");
    const id = vs ? parsePlayerSlug(vs) : null;
    if (!id) return;
    setOpen(true);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the link
    setInput(`${id.name}#${id.tag}`);
    void run(`${id.name}#${id.tag}`);
  }, [run, setOpen]);

  useEffect(() => {
    if (open && !other) inputRef.current?.focus();
  }, [open, other]);

  const close = () => {
    setOpen(false);
    setOther(null);
    setInput("");
    const url = new URL(window.location.href);
    url.searchParams.delete("vs");
    window.history.replaceState(null, "", url);
  };

  if (!open) return null;
  const picks = data.teammates.slice(0, 3);
  return (
    <section className="mt-4 rounded-2xl border border-line p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Compare with another player</h2>
        <button type="button" onClick={close} className="text-muted hover:text-fg" aria-label="Close comparison">
          <X className="size-4" />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(input);
        }}
        className="mt-3 flex gap-2"
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Riot ID to compare with</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Name#TAG"
            autoComplete="off"
            spellCheck={false}
            maxLength={22}
            className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-muted/60"
          />
        </label>
        <button
          type="submit"
          disabled={other?.kind === "loading"}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
          style={{ background: RED }}
        >
          {other?.kind === "loading" && <Loader2 className="size-4 animate-spin" />}
          Compare
        </button>
      </form>
      {picks.length > 0 && !other && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted">Teammates</span>
          {picks.map((t) => (
            <button
              key={`${t.name}#${t.tag}`}
              type="button"
              onClick={() => {
                setInput(`${t.name}#${t.tag}`);
                void run(`${t.name}#${t.tag}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card py-1 pr-2.5 pl-1.5 transition hover:border-muted/60"
            >
              <RankIcon tier={t.tier} size={16} />
              {t.name}
              <span className="-ml-1.5 text-muted">#{t.tag}</span>
            </button>
          ))}
        </div>
      )}
      {other?.kind === "error" && <p className="mt-3 text-sm text-muted">{other.message}</p>}
      {other?.kind === "loading" && <div className="mt-4 h-40 animate-pulse rounded-xl bg-line/30" />}
      {other?.kind === "done" && <CompareTable a={data} b={other.data} />}
    </section>
  );
}

function CompareTable({ a, b }: { a: MmrResult; b: MmrResult }) {
  const winRate = (r: MmrResult) => {
    const s = r.summary;
    return s && s.wins + s.losses ? Math.round((s.wins / (s.wins + s.losses)) * 100) : undefined;
  };
  const rankCell = (t?: { tier: number; name: string } | null) =>
    t ? (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <RankIcon tier={t.tier} size={20} />
        {t.name}
      </span>
    ) : (
      "–"
    );
  // each row: what to show for each player, and a number to say who is ahead (higher is better)
  type Row = { label: string; show: (r: MmrResult) => React.ReactNode; score: (r: MmrResult) => number | undefined };
  const rows: Row[] = [
    { label: "Rank", show: (r) => rankCell(r.current), score: (r) => r.current?.elo },
    { label: "Hidden MMR", show: (r) => rankCell(r.estimate), score: (r) => r.estimate?.elo },
    {
      label: "Vs their rank",
      show: (r) => (r.estimate ? percentLabel(r.estimate.percent) : "–"),
      score: (r) => r.estimate?.percent,
    },
    { label: "Win rate", show: (r) => (winRate(r) === undefined ? "–" : `${winRate(r)}%`), score: winRate },
    { label: "K/D", show: (r) => r.summary?.kd.toFixed(2) ?? "–", score: (r) => r.summary?.kd },
    { label: "Combat score", show: (r) => r.summary?.acs ?? "–", score: (r) => r.summary?.acs },
    {
      label: "Headshots",
      show: (r) => (r.summary?.hs === undefined ? "–" : `${r.summary.hs}%`),
      score: (r) => r.summary?.hs,
    },
    { label: "Peak", show: (r) => rankCell(r.peak), score: (r) => r.peak?.tier },
  ];
  const lead = (row: Row, me: MmrResult, them: MmrResult) => {
    const x = row.score(me);
    const y = row.score(them);
    return x !== undefined && y !== undefined && x > y;
  };

  const diff = a.estimate && b.estimate ? b.estimate.elo - a.estimate.elo : undefined;
  const summary =
    diff === undefined
      ? undefined
      : Math.abs(diff) < 35
        ? "Your hidden MMRs are about the same."
        : `${diff > 0 ? b.player.name : a.player.name}'s hidden MMR is about ${Math.round(Math.abs(diff) / 10) / 10} divisions higher.`;

  const head = (r: MmrResult, link: boolean) => (
    <th className="w-[36%] px-2 py-2 text-left align-bottom font-medium">
      {link ? (
        <Link href={playerPath(r.player.name, r.player.tag)} className="underline-offset-2 hover:underline">
          {r.player.name}
          <span className="font-normal text-muted">#{r.player.tag}</span>
        </Link>
      ) : (
        <>
          {r.player.name}
          <span className="font-normal text-muted">#{r.player.tag}</span>
        </>
      )}
    </th>
  );

  return (
    <div className="mt-4">
      {summary && <p className="mb-3 text-[15px]">{summary}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-[13px] sm:text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 pr-2 text-left text-xs font-normal text-muted" />
              {head(a, false)}
              {head(b, true)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="py-2 pr-2 text-xs text-muted">{row.label}</td>
                {[
                  [a, b],
                  [b, a],
                ].map(([me, them], i) => (
                  <td
                    key={i}
                    className="px-2 py-2 tabular-nums"
                    style={lead(row, me, them) ? { color: WIN, fontWeight: 600 } : undefined}
                  >
                    {row.show(me)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
      <span className={copied ? "" : "sr-only sm:not-sr-only"}>{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

/** "e9a3" -> "E9 Act 3"; "v26a4" -> "V26 Act 4"; anything else as given. */
function actName(season?: string) {
  const m = season?.toLowerCase().match(/^([ev])(\d+)a(\d+)$/);
  if (!m) return season?.toUpperCase();
  return `${m[1].toUpperCase()}${m[2]} Act ${m[3]}`;
}

function PastRanks({ peak, lastAct }: { peak: MmrResult["peak"]; lastAct: MmrResult["lastAct"] }) {
  const tiles = [
    peak && { label: "Peak rank", tier: peak.tier, name: peak.name, when: actName(peak.season) },
    lastAct && { label: "Last act", tier: lastAct.tier, name: lastAct.name, when: actName(lastAct.season) },
  ].filter((t) => !!t);
  return (
    <section className="mt-10 grid grid-cols-2 gap-3">
      {tiles.map((t) => (
        <div
          key={t.label}
          className="flex items-center gap-3 rounded-xl border border-line px-3 py-3 sm:gap-3.5 sm:px-4 sm:py-3.5"
        >
          <RankIcon tier={t.tier} size={48} className="size-10 sm:size-12" />
          <div className="min-w-0">
            <p className="text-xs text-muted">{t.label}</p>
            <p className="text-base font-semibold tracking-tight sm:text-lg">{t.name}</p>
            {t.when && <p className="text-xs text-muted">{t.when}</p>}
          </div>
        </div>
      ))}
    </section>
  );
}

function Summary({
  s,
  maps,
  tier,
  lobbyKd,
}: {
  s: NonNullable<MmrResult["summary"]>;
  maps: MmrResult["maps"];
  tier?: number;
  lobbyKd?: number;
}) {
  const decided = s.wins + s.losses;
  const hsAvg = tier === undefined ? undefined : typicalHs(tier);
  const stats = [
    {
      label: "Win rate",
      value: decided ? `${Math.round((s.wins / decided) * 100)}%` : "–",
      sub: `${s.wins}W ${s.losses}L`,
    },
    {
      label: "K/D",
      value: s.kd.toFixed(2),
      note: lobbyKd === undefined ? undefined : compareNote(s.kd - lobbyKd, 0.05, `lobbies ${lobbyKd.toFixed(2)}`),
    },
    { label: "Combat score", value: String(s.acs), sub: "per round" },
    {
      label: "Headshots",
      value: s.hs === undefined ? "–" : `${s.hs}%`,
      note:
        s.hs === undefined || hsAvg === undefined || tier === undefined
          ? undefined
          : compareNote(s.hs - hsAvg, 1.5, `${tierName(tier).split(" ")[0]} avg ~${hsAvg}%`),
    },
  ] as { label: string; value: string; sub?: string; note?: { text: string; color?: string } }[];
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
            {x.note && (
              <dd className="text-xs text-muted">
                {x.note.color && (
                  <span style={{ color: x.note.color }}>{x.note.color === WIN ? "Above " : "Below "}</span>
                )}
                {x.note.text}
              </dd>
            )}
          </div>
        ))}
      </dl>
      {s.agents.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          {s.agents.map((a) => (
            <span key={a.name} className="flex items-center gap-2">
              <AgentIcon src={a.icon} name={a.name} size={28} />
              <span>
                {a.name}
                <span className="ml-1.5 text-xs text-muted">
                  {a.wins} of {a.games} won
                </span>
              </span>
            </span>
          ))}
        </div>
      )}
      {(maps.best || maps.worst) && (
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {maps.best && (
            <span>
              <span className="text-muted">Best map </span>
              {maps.best.name}
              <span className="ml-1.5 text-xs text-muted">
                {maps.best.wins} of {maps.best.games} won
              </span>
            </span>
          )}
          {maps.worst && (
            <span>
              <span className="text-muted">Worst map </span>
              {maps.worst.name}
              <span className="ml-1.5 text-xs text-muted">
                {maps.worst.wins} of {maps.worst.games} won
              </span>
            </span>
          )}
        </p>
      )}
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
          <span className="flex items-center gap-1.5">
            <span className="truncate">{g.map ?? "Unknown map"}</span>
            {g.mvp && (
              <span
                className="rounded px-1 py-px text-[10px] font-semibold tracking-wide"
                style={
                  g.mvp === "match"
                    ? { background: "#e8c25a26", color: "#e8c25a" }
                    : { background: "var(--line)", color: "var(--muted)" }
                }
              >
                {g.mvp === "match" ? "MVP" : "Team MVP"}
              </span>
            )}
          </span>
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
                  {!p.you && parseRiotId(`${p.name}#${p.tag}`) ? (
                    <Link
                      href={playerPath(p.name, p.tag)}
                      className="truncate underline-offset-2 hover:underline"
                      title={`Check ${p.name}#${p.tag}`}
                    >
                      {p.name}
                      <span className="text-muted">#{p.tag}</span>
                    </Link>
                  ) : (
                    <span className="truncate">
                      <span className={p.you ? "font-medium" : ""}>{p.name || "Hidden player"}</span>
                      {p.tag && <span className="text-muted">#{p.tag}</span>}
                    </span>
                  )}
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
