/* eslint-disable @next/next/no-img-element -- avatars come from GitHub/Twitch CDNs */
import { Heart, Medal } from "lucide-react";
import { getAllSupporters, type Supporter } from "@/lib/supporters";
import { PlatformIcon } from "@/components/platform-icon";
import { BecomeSupporter } from "@/components/become-supporter";

const PLATFORM_NAME = { github: "GitHub", twitch: "Twitch", bmc: "Buy Me a Coffee" } as const;

function money({ value, currency }: { value: number; currency: string }) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function SupporterCard({ s, top }: { s: Supporter; top: boolean }) {
  const chip = (
    <span className="flex items-center gap-1.5 truncate">
      <PlatformIcon id={s.platform} className="size-3.5 shrink-0" />
      <span className="truncate">{s.handle ?? PLATFORM_NAME[s.platform]}</span>
    </span>
  );

  return (
    <li className="relative flex items-center gap-3.5 rounded-xl border border-line bg-card p-2.5">
      {top && <Medal aria-label="Top supporter" className="absolute top-2.5 right-2.5 size-4 text-muted" />}

      <div className="w-20 shrink-0 overflow-hidden rounded-lg border border-line">
        {s.avatar ? (
          <img src={s.avatar} alt="" width={80} height={80} loading="lazy" className="aspect-square w-full object-cover" />
        ) : (
          <div className="grid aspect-square place-items-center bg-gradient-to-br from-line to-bg text-2xl font-semibold text-muted uppercase">
            {s.name.charAt(0)}
          </div>
        )}
        <p className="truncate border-t border-line px-1 py-1 text-center font-mono text-[11px] font-semibold text-accent">
          {s.amount ? money(s.amount) : s.label}
        </p>
      </div>

      <div className="min-w-0 flex-1 pr-5">
        <p className="truncate text-sm font-semibold">{s.name}</p>
        <div className="mt-1.5 space-y-1 rounded-lg border border-line p-1">
          {s.url ? (
            <a href={s.url} target="_blank" rel="noreferrer" className="block rounded-md bg-line/50 px-2 py-1 text-xs text-muted hover:text-fg">
              {chip}
            </a>
          ) : (
            <div className="rounded-md bg-line/50 px-2 py-1 text-xs text-muted">{chip}</div>
          )}
          {s.note && <p className="line-clamp-2 px-2 pb-0.5 text-xs leading-relaxed text-muted">{s.note}</p>}
        </div>
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
      <span className="grid size-10 place-items-center rounded-full border border-line bg-card">
        <Heart className="size-4 text-muted" />
      </span>
      <p className="mt-3 text-sm font-medium">No supporters yet</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
        This spot is waiting for its first name. Support me anywhere below and you&apos;ll be the one who started it all.
      </p>
    </div>
  );
}

export async function Supporters() {
  const supporters = await getAllSupporters();

  return (
    <div className="space-y-5">
      {supporters.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {supporters.map((s, i) => (
            <SupporterCard key={`${s.platform}|${s.handle ?? s.name}|${i}`} s={s} top={i === 0} />
          ))}
        </ul>
      )}
      <BecomeSupporter />
    </div>
  );
}

export function SupportersSkeleton() {
  return <div className="h-[180px] animate-pulse rounded-xl bg-line/40" />;
}
