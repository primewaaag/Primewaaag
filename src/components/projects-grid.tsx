import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectCover } from "@/components/project-cover";
import { TechIcons } from "@/components/tech-chip";
import { UsageCount } from "@/components/usage-count";
import { Suspense } from "react";

export function ProjectsGrid() {
  return (
    // two columns once there is more than one project; a single one spans the width
    <div className={`grid gap-4 ${projects.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {projects.map((p) => (
        <Link
          key={p.slug}
          href={p.href ?? `/projects/${p.slug}`}
          className="group overflow-hidden rounded-xl border border-line bg-card transition duration-300 hover:-translate-y-0.5 hover:border-muted/50 hover:shadow-[0_12px_32px_-16px_rgb(0_0_0/0.35)]"
        >
          <div className="overflow-hidden border-b border-line">
            <ProjectCover
              project={p}
              wide={projects.length === 1}
              className="transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
          <div className="p-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">{p.name}</h3>
              <ArrowUpRight className="size-3.5 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg" />
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{p.tagline}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <TechIcons stack={p.stack} max={projects.length > 1 ? 8 : 20} />
              {p.usage && (
                <Suspense fallback={null}>
                  <UsageCount />
                </Suspense>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
