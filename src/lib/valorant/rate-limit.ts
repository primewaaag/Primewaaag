import { createHash } from "node:crypto";

// A few lookups a minute per address, kept in memory. Addresses are hashed, never stored as is.
const WINDOW = 60 * 1000;
const LIMIT = 8;
const hits = new Map<string, number[]>();

export function limited(req: Request) {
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
