import { HenrikError } from "@/lib/valorant/henrik";
import { lookupPlayer } from "@/lib/valorant/lookup";
import { limited } from "@/lib/valorant/rate-limit";
import { addCount } from "@/lib/counter-store";
import { parseRiotId } from "@/lib/valorant/riot-id";

// GET /api/valorant/mmr?id=Name%23TAG
// Public and anonymous: no sign-up, nothing stored. Each address gets a handful of lookups
// a minute (see rate-limit.ts) so one visitor can't use up the shared HenrikDev quota for everybody.

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  const id = parseRiotId(new URL(req.url).searchParams.get("id"));
  if (!id) return fail(400, "Enter a Riot ID like Name#TAG.");
  if (limited(req)) return fail(429, "Slow down a little: try again in a minute.");

  try {
    const result = await lookupPlayer(id.name, id.tag);
    // a running total of lookups for the project card; nothing about who or which player
    addCount("valorant-checks").catch(() => {});
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof HenrikError) return fail(e.status, e.message);
    console.error("valorant mmr lookup failed", e);
    return fail(500, "Something went wrong. Try again in a moment.");
  }
}
