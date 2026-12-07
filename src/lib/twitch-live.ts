import { cacheLife } from "next/cache";
import { site } from "@/data/site";

// Is the channel live right now? Uses an app token (TWITCH_CLIENT_ID + TWITCH_CLIENT_SECRET,
// the same app as the supporters list), checked at most once a minute.

export type LiveStream = { title: string; game?: string; viewers: number };

export async function getLiveStream(): Promise<LiveStream | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const id = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!id || !secret) return null;

  try {
    const tokenRes = await fetch("https://id.twitch.tv/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!tokenRes.ok) throw new Error(`Twitch token ${tokenRes.status}`);
    const token = (await tokenRes.json()).access_token as string;

    const res = await fetch(`https://api.twitch.tv/helix/streams?user_login=${site.twitchLogin}`, {
      headers: { Authorization: `Bearer ${token}`, "Client-Id": id },
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) throw new Error(`Twitch streams ${res.status}`);
    const s = (await res.json()).data?.[0] as
      | { type: string; title: string; game_name?: string; viewer_count: number }
      | undefined;
    if (!s || s.type !== "live") return null;
    return { title: s.title, game: s.game_name || undefined, viewers: s.viewer_count };
  } catch (err) {
    console.error("[twitch] live check failed:", err);
    return null;
  }
}
