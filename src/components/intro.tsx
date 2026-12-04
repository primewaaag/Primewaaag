import { Coffee, Mail } from "lucide-react";
import { site } from "@/data/site";

const chip =
  "inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 text-xs transition hover:-translate-y-px hover:border-muted/50";

export function Intro() {
  return (
    <div className="px-6 pb-8 sm:px-10">
      <div className="space-y-3 text-[15px] leading-relaxed text-muted">
        {site.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={`mailto:${site.email}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-fg px-3 py-1.5 text-xs font-medium text-bg transition hover:opacity-85"
        >
          <Mail className="size-3.5" /> Send an email
        </a>
        <a href={site.supportUrl} target="_blank" rel="noreferrer" className={chip}>
          <Coffee className="size-3.5" /> Buy me a coffee
        </a>
      </div>
    </div>
  );
}
