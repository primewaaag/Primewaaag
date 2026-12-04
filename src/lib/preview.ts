import { cacheLife } from "next/cache";

/**
 * URL of a fresh screenshot of a live website, taken by Microlink's free API
 * (it also strips cookie banners). Cached for a day, so the API is called
 * about once a day per page no matter how many people visit.
 * Returns null on failure so callers can fall back to a local image.
 */
export async function getLivePreview(url: string): Promise<string | null> {
  "use cache";
  cacheLife("days");

  const api = new URL("https://api.microlink.io/");
  api.searchParams.set("url", url);
  api.searchParams.set("screenshot", "true");
  api.searchParams.set("meta", "false");
  api.searchParams.set("viewport.width", "1440");
  api.searchParams.set("viewport.height", "900");
  api.searchParams.set("waitForTimeout", "2000");

  try {
    const res = await fetch(api, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`Microlink ${res.status}`);
    const json = (await res.json()) as { status: string; data?: { screenshot?: { url?: string } } };
    const shot = json.data?.screenshot?.url;
    if (json.status !== "success" || !shot) throw new Error(`Microlink status ${json.status}`);
    return shot;
  } catch (err) {
    console.error("[preview] live screenshot failed:", err);
    return null;
  }
}
