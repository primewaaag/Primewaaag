/**
 * The visitor's IP address, as Railway's edge saw it.
 *
 * Railway sets X-Real-IP itself. The first entry of X-Forwarded-For is whatever the visitor
 * sent, so it can't be trusted for rate limits or counting; its last entry was added by the
 * proxy in front of us, so it's the fallback (e.g. behind another proxy locally).
 */
export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const hops = req.headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return hops?.at(-1) || "local";
}
