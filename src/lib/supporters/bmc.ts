import { cacheLife } from "next/cache";

// Supporters pulled from Buy Me a Coffee (one-time supporters + active members).
// Needs BUYMEACOFFEE_TOKEN (a personal access token from developers.buymeacoffee.com).
// Without it, or if the API fails, the list is empty and the section shows its empty state.
// Emails and payment details are never read into the page: only name, total, note.

import type { Supporter } from "./types";

const API = "https://developers.buymeacoffee.com/api/v1";
const MAX_PAGES = 10;

type Page<T> = { data?: T[]; next_page_url?: string | null };

type OneTime = {
  supporter_name: string | null;
  payer_name: string | null;
  support_coffees: number;
  support_coffee_price: string;
  support_currency: string;
  support_note: string | null;
  support_visibility: number; // 1 = public
  is_refunded: boolean | null;
};

type Member = {
  payer_name: string | null;
  subscription_coffee_num: number;
  subscription_coffee_price: string;
  subscription_currency: string;
  subscription_message: string | null;
  message_visibility: number; // 1 = public
};

async function fetchAll<T>(path: string, token: string): Promise<T[]> {
  const out: T[] = [];
  let url: string | null = `${API}${path}`;
  for (let i = 0; url && i < MAX_PAGES; i++) {
    const res: Response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Buy Me a Coffee ${path}: ${res.status}`);
    const page = (await res.json()) as Page<T>;
    out.push(...(page.data ?? []));
    url = page.next_page_url ?? null;
  }
  return out;
}

export async function getBmcSupporters(): Promise<Supporter[]> {
  "use cache";
  cacheLife("hours");

  const token = process.env.BUYMEACOFFEE_TOKEN;
  if (!token) return [];

  try {
    const [oneTime, members] = await Promise.all([
      fetchAll<OneTime>("/supporters", token),
      fetchAll<Member>("/subscriptions?status=active", token).catch(() => []),
    ]);

    // one card per person (and currency), amounts added up, newest public note kept
    const byName = new Map<string, { name: string; total: number; currency: string; note?: string }>();
    const add = (rawName: string | null, amount: number, currency: string, note: string | null, isPublic: boolean) => {
      const name = (isPublic && rawName?.trim()) || "Anonymous";
      const key = `${name.toLowerCase()}|${currency}`;
      const s = byName.get(key) ?? { name, total: 0, currency };
      s.total += amount;
      if (isPublic && note?.trim() && !s.note) s.note = note.trim();
      byName.set(key, s);
    };

    for (const s of oneTime) {
      if (s.is_refunded) continue;
      add(
        s.supporter_name || s.payer_name,
        s.support_coffees * Number(s.support_coffee_price),
        s.support_currency,
        s.support_note,
        s.support_visibility === 1,
      );
    }
    for (const m of members) {
      add(
        m.payer_name,
        m.subscription_coffee_num * Number(m.subscription_coffee_price),
        m.subscription_currency,
        m.subscription_message,
        m.message_visibility === 1,
      );
    }

    return [...byName.values()]
      .filter((s) => s.total > 0)
      .map((s) => ({
        platform: "bmc" as const,
        name: s.name,
        amount: { value: s.total, currency: s.currency },
        note: s.note,
        rank: s.total,
      }));
  } catch (err) {
    console.error("[supporters] Buy Me a Coffee fetch failed:", err);
    return [];
  }
}
