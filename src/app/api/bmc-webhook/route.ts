import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { updateBmcStore, type BmcRecord } from "@/lib/supporters/bmc-store";
import { BMC_TAG } from "@/lib/supporters/bmc";

// Buy Me a Coffee webhook: https://primewaaag.com/api/bmc-webhook
// Needs BMC_WEBHOOK_SECRET (the webhook's signing secret). Every request is checked against
// the x-signature-sha256 header, so nobody else can add fake supporters.

type Data = {
  id?: number;
  supporter_name?: string;
  support_note?: string | null;
  note_hidden?: string | boolean;
  amount?: number;
  currency?: string;
  status?: string;
  created_at?: number;
  started_at?: number;
};

function validSignature(raw: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(raw).digest("hex"));
  const given = Buffer.from(signature.trim().toLowerCase());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const KIND = { donation: "donation", membership: "membership", recurring_donation: "recurring" } as const;

export async function POST(req: Request) {
  const secret = process.env.BMC_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 503 });

  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-signature-sha256"), secret)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { type?: string; live_mode?: boolean; created?: number; data?: Data };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  const [group, action] = (event.type ?? "").split(".");
  const kind = KIND[group as keyof typeof KIND];
  const d = event.data ?? {};

  // dashboard "Send test event" deliveries are acknowledged but never shown on the site
  if (!kind || d.id == null || event.live_mode === false) {
    return Response.json({ ok: true, stored: false });
  }

  const key = `${kind}:${d.id}`;
  const hidden = d.note_hidden === true || d.note_hidden === "true";
  const ended = action === "refunded" || action === "cancelled" || action === "paused" || d.status === "canceled";

  await updateBmcStore(({ records }) => {
    const prev = records[key];
    const next: BmcRecord = {
      kind,
      name: d.supporter_name?.trim() || prev?.name || "Someone",
      amount: Number(d.amount ?? prev?.amount ?? 0),
      currency: (d.currency ?? prev?.currency ?? "USD").toUpperCase(),
      note: hidden ? undefined : d.support_note?.trim() || prev?.note,
      active: !ended,
      at: d.created_at ?? d.started_at ?? event.created ?? Math.floor(Date.now() / 1000),
    };
    records[key] = next;
  });

  revalidateTag(BMC_TAG, "max");
  return Response.json({ ok: true, stored: true });
}
