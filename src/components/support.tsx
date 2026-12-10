/* eslint-disable @next/next/no-img-element -- avatars come from GitHub/Twitch CDNs */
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

/** One small chip per supporter: avatar (or initial), name, and where they support. */
function SupporterChip({ s }: { s: Supporter }) {
  const detail = s.amount ? `${money(s.amount)}${s.label ? ` ${s.label}` : ""}` : s.label;
  const title = [s.name, PLATFORM_NAME[s.platform], detail, s.note].filter(Boolean).join(" · ");
  const body = (
    <>
      {s.avatar ? (
        <img src={s.avatar} alt="" width={20} height={20} loading="lazy" className="size-5 rounded-full object-cover" />
      ) : (
        <span className="grid size-5 place-items-center rounded-full bg-line text-[10px] font-semibold uppercase">
          {s.name.charAt(0)}
        </span>
      )}
      <span className="max-w-[10rem] truncate">{s.name}</span>
      <PlatformIcon id={s.platform} className="size-3 shrink-0 text-muted" />
    </>
  );
  const cls = "inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-card pr-2.5 pl-1 text-xs";
  return (
    <li title={title}>
      {s.url ? (
        <a href={s.url} target="_blank" rel="noreferrer" className={`${cls} transition hover:border-muted/50`}>
          {body}
        </a>
      ) : (
        <span className={cls}>{body}</span>
      )}
    </li>
  );
}

/** A compact thank-you row: everyone who supports, biggest first, and a way to join them. */
export async function Supporters() {
  const supporters = await getAllSupporters();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {supporters.length === 0 ? (
        <p className="text-xs text-muted">No supporters yet. You could be the first.</p>
      ) : (
        <>
          <span className="text-xs text-muted">Thanks to</span>
          <ul className="contents">
            {supporters.map((s, i) => (
              <SupporterChip key={`${s.platform}|${s.handle ?? s.name}|${i}`} s={s} />
            ))}
          </ul>
        </>
      )}
      <span className="ml-auto">
        <BecomeSupporter />
      </span>
    </div>
  );
}

export function SupportersSkeleton() {
  return <div className="h-7 animate-pulse rounded-full bg-line/40" />;
}
