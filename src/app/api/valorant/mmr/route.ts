import { createHash } from "node:crypto";
import { HenrikError, getAccount, getMatches, getRankHistory } from "@/lib/valorant/henrik";
import { estimateMmr } from "@/lib/valorant/estimate";
import { parseRiotId } from "@/lib/valorant/riot-id";

// GET /api/valorant/mmr?id=Name%23TAG
// Public and anonymous: no sign-up, nothing stored. Each address gets a handful of lookups
// a minute so one visitor can't use up the shared HenrikDev quota for everybody.

const WINDOW = 60 * 1000;
const LIMIT = 8;
const hits = new Map<string, number[]>();

function limited(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const id = createHash("sha256").update(ip).digest("hex").slice(0, 16);
  const now = Date.now();
  if (hits.size > 5000) for (const [k, t] of hits) if (now - t[t.length - 1] > WINDOW) hits.delete(k);
  const recent = (hits.get(id) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return true;
  recent.push(now);
  hits.set(id, recent);
  return false;
}

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const id = parseRiotId(new URL(req.url).searchParams.get("id"));
  if (!id) return fail(400, "Enter a Riot ID like Name#TAG.");
  if (limited(req)) return fail(429, "Slow down a little: try again in a minute.");

  try {
    const account = await getAccount(id.name, id.tag);
    const [history, matches] = await Promise.all([
      getRankHistory(account.region, account.name, account.tag),
      // match details are a bonus: without them the estimate falls back to RR alone
      getMatches(account.region, account.name, account.tag).catch((e) => {
        if (e instanceof HenrikError && e.status === 429) throw e;
        return [];
      }),
    ]);
    return Response.json(estimateMmr(account, history, matches), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof HenrikError) return fail(e.status, e.message);
    console.error("valorant mmr lookup failed", e);
    return fail(500, "Something went wrong. Try again in a moment.");
  }
}
