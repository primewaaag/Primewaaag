import { cacheLife, cacheTag } from "next/cache";
import { readBmcStore } from "./bmc-store";
import type { Supporter } from "./types";

export const BMC_TAG = "bmc-supporters";

// Buy Me a Coffee supporters, as saved by the webhook (src/app/api/bmc-webhook/route.ts).
// One card per person and currency: one-time coffees are added up, active memberships and
// monthly support count with their monthly amount. Refunded / cancelled ones drop out.

export async function getBmcSupporters(): Promise<Supporter[]> {
  "use cache";
  cacheTag(BMC_TAG); // the webhook refreshes this right after saving
  cacheLife("hours");

  const { records } = await readBmcStore();
  const byName = new Map<string, Supporter>();

  for (const r of Object.values(records)) {
    if (!r.active || r.amount <= 0) continue;
    const key = `${r.name.toLowerCase()}|${r.currency}`;
    const s: Supporter = byName.get(key) ?? {
      platform: "bmc",
      name: r.name,
      amount: { value: 0, currency: r.currency },
      rank: 0,
    };
    s.amount!.value += r.amount;
    s.rank = s.amount!.value;
    if (r.kind !== "donation") s.label = "monthly";
    if (r.note && !s.note) s.note = r.note;
    byName.set(key, s);
  }

  return [...byName.values()];
}
