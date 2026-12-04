import { createHash } from "node:crypto";
import { addVisit, readVisits } from "@/lib/visits-store";

// POST /api/visits  { new: boolean }
// The browser sends new: true only on its first visit (remembered in localStorage).
// On top of that, each connection is counted at most once a day, so reloading or
// replaying the request can't pump the number. Addresses are only kept as a short
// hash in memory and never written anywhere.

const DAY = 24 * 60 * 60 * 1000;
const seen = new Map<string, number>();

function client(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ua = req.headers.get("user-agent") ?? "";
  return createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 16);
}

function firstToday(id: string) {
  const now = Date.now();
  if (seen.size > 5000) {
    for (const [k, t] of seen) if (now - t > DAY) seen.delete(k);
  }
  const last = seen.get(id);
  if (last && now - last < DAY) return false;
  seen.set(id, now);
  return true;
}

export async function POST(req: Request) {
  let isNew = false;
  try {
    isNew = (await req.json())?.new === true;
  } catch {
    // no body: just read the total
  }

  const ua = req.headers.get("user-agent") ?? "";
  const bot = /bot|crawl|spider|preview|headless|curl|wget/i.test(ua);

  const total = isNew && !bot && firstToday(client(req)) ? await addVisit() : await readVisits();
  return Response.json({ total }, { headers: { "Cache-Control": "no-store" } });
}
