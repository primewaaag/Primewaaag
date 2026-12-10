import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectCover } from "@/components/project-cover";
import { TechIcons } from "@/components/tech-chip";
import { UsageCount } from "@/components/usage-count";
import { StatusBadge } from "@/components/status-badge";
import { Suspense } from "react";

export function ProjectsGrid() {
  // two columns; with an odd number of projects the first one (the newest) spans the full width
  const featureFirst = projects.length % 2 === 1;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projects.map((p, i) => {
        const wide = featureFirst && i === 0;
        return (
          <Link
            key={p.slug}
            href={p.href ?? `/projects/${p.slug}`}
            className={`group overflow-hidden rounded-xl border border-line bg-card transition duration-300 hover:-translate-y-0.5 hover:border-muted/50 hover:shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)] ${
              wide ? "sm:col-span-2" : ""
            }`}
          >
            <div className="overflow-hidden border-b border-line">
              <ProjectCover
                project={p}
                wide={wide}
                priority={i === 0}
                className="transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <h3 className="truncate text-sm font-semibold">{p.name}</h3>
                  <StatusBadge status={p.status} />
                </div>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{p.tagline}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <TechIcons stack={p.stack} max={wide ? 14 : 8} />
                {p.usage && (
                  <Suspense fallback={null}>
                    <UsageCount />
                  </Suspense>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
