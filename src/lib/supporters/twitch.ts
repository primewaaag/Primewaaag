import { cacheLife } from "next/cache";
import type { Supporter } from "./types";

// Current Twitch subscribers of the channel (needs Affiliate or Partner).
// Needs TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET and TWITCH_REFRESH_TOKEN
// (run `npm run twitch:auth` once to get the refresh token). Without them the list is empty.

const TIERS: Record<string, { label: string; rank: number }> = {
  "1000": { label: "Tier 1 sub", rank: 5 },
  "2000": { label: "Tier 2 sub", rank: 10 },
  "3000": { label: "Tier 3 sub", rank: 25 },
};

type Sub = { user_id: string; user_login: string; user_name: string; tier: string; is_gift: boolean };

async function accessToken(id: string, secret: string, refresh: string) {
  const res = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh, client_id: id, client_secret: secret }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Twitch token ${res.status}`);
  return (await res.json()).access_token as string;
}

export async function getTwitchSubs(): Promise<Supporter[]> {
  "use cache";
  cacheLife("hours");

  const id = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  const refresh = process.env.TWITCH_REFRESH_TOKEN;
  if (!id || !secret || !refresh) return [];

  try {
    const token = await accessToken(id, secret, refresh);
    const helix = async (path: string) => {
      const res = await fetch(`https://api.twitch.tv/helix${path}`, {
        headers: { Authorization: `Bearer ${token}`, "Client-Id": id },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Twitch ${path.split("?")[0]} ${res.status}`);
      return res.json();
    };

    // the token belongs to the broadcaster, so /users without params returns the channel itself
    const me = (await helix("/users")).data[0] as { id: string };

    const subs: Sub[] = [];
    let cursor = "";
    for (let i = 0; i < 10; i++) {
      const page = await helix(`/subscriptions?broadcaster_id=${me.id}&first=100${cursor && `&after=${cursor}`}`);
      subs.push(...page.data);
      cursor = page.pagination?.cursor ?? "";
      if (!cursor) break;
    }
    const others = subs.filter((s) => s.user_id !== me.id); // the broadcaster is always "subscribed" to themselves

    // profile pictures, 100 users per request
    const avatars = new Map<string, string>();
    for (let i = 0; i < others.length; i += 100) {
      const ids = others.slice(i, i + 100).map((s) => `id=${s.user_id}`).join("&");
      for (const u of (await helix(`/users?${ids}`)).data) avatars.set(u.id, u.profile_image_url);
    }

    return others.map((s) => {
      const tier = TIERS[s.tier] ?? TIERS["1000"];
      return {
        platform: "twitch" as const,
        name: s.user_name,
        handle: s.user_login,
        avatar: avatars.get(s.user_id),
        url: `https://www.twitch.tv/${s.user_login}`,
        label: s.is_gift ? `${tier.label} (gift)` : tier.label,
        rank: tier.rank,
      };
    });
  } catch (err) {
    console.error("[supporters] Twitch subs fetch failed:", err);
    return [];
  }
}
