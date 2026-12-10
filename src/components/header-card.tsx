import Image from "next/image";
import avatar from "@/assets/avatar.png";
import { site, socials } from "@/data/site";
import { BrandIcon } from "@/components/brand-icons";
import { Toolbar } from "@/components/toolbar";
import { RotatingTitle } from "@/components/rotating-title";
import { VisitorCount } from "@/components/visitor-count";
import { LiveBadge } from "@/components/live-badge";
import { Suspense } from "react";

// Buy Me a Coffee and Email have their own buttons further down, so the row stays on one line on phones.
const headerSocials = socials.filter((s) => s.name !== "Buy Me a Coffee" && s.name !== "Email");

export function HeaderCard() {
  return (
    <header className="relative px-6 pt-16 pb-6 sm:px-10">
      {/* hand-drawn note */}
      <div className="pointer-events-none absolute top-6 -left-2 hidden -rotate-12 font-mono text-[11px] tracking-widest text-muted lg:-left-28 lg:block">
        say hi!
        <svg viewBox="0 0 60 30" className="mt-1 ml-6 h-6 w-12 text-muted" fill="none">
          <path d="M2 4 C 20 4, 40 10, 52 24" stroke="currentColor" strokeWidth="1.2" />
          <path d="M44 22 L52 24 L50 16" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="flex items-start gap-4">
        <Image
          src={avatar}
          alt={site.name}
          width={88}
          height={88}
          priority
          className="size-[88px] shrink-0 rounded-xl border border-line object-cover"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="text-xl font-semibold tracking-tight">{site.name}</h1>
              <Suspense fallback={null}>
                <LiveBadge />
              </Suspense>
            </div>
            <Toolbar />
          </div>
          <RotatingTitle titles={site.roles} />
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <div className="-ml-1.5 flex flex-wrap items-center gap-0.5">
              {headerSocials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  {...(s.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
                  aria-label={s.name}
                  title={s.name}
                  className="grid size-7 place-items-center rounded-md text-muted transition hover:-translate-y-px hover:bg-line/60 hover:text-fg"
                >
                  <BrandIcon name={s.name} className="size-4" />
                </a>
              ))}
            </div>
            <VisitorCount />
          </div>
        </div>
      </div>
    </header>
  );
}
