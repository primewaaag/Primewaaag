import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectCover } from "@/components/project-cover";
import { BrandIcon } from "@/components/brand-icons";
import { TechChip } from "@/components/tech-chip";
import { StatusBadge } from "@/components/status-badge";

// Every real project is prerendered via generateStaticParams; only unknown
// slugs (which 404) render at request time, so blocking there is fine.
export const instant = false;

export function generateStaticParams() {
  return projects.filter((p) => !p.href).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project
    ? {
        title: project.name,
        description: project.tagline,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: { title: project.name, description: project.tagline, images: project.image ? [project.image] : undefined },
      }
    : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project || project.href) notFound(); // projects with `href` have no write-up page

  const { default: Content } = await import(`@/content/projects/${slug}.mdx`);

  return (
    <article className="px-6 pt-10 pb-12 sm:px-10">
      <Link href="/#projects" className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Back
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
        <StatusBadge status={project.status} />
      </div>
      <p className="mt-1.5 text-sm text-muted">{project.tagline}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-fg px-2.5 py-1 text-xs font-medium text-bg hover:opacity-85"
          >
            Visit <ArrowUpRight className="size-3.5" />
          </a>
        )}
        {project.repo && (
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1 text-xs hover:border-muted/50"
          >
            <BrandIcon name="GitHub" className="size-3" /> Source
          </a>
        )}
        {project.tags.map((t) => (
          <span key={t} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">
            {t}
          </span>
        ))}
      </div>

      <ProjectCover project={project} wide priority className="mt-6 rounded-xl border border-line" />

      <section className="mt-8">
        <h2 className="mb-3 font-mono text-[11px] tracking-wide text-muted uppercase">Tech stack</h2>
        <div className="flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <TechChip key={s.name} s={s} />
          ))}
        </div>
      </section>

      <div className="prose-mdx mt-8 text-[15px]">
        <Content />
      </div>
    </article>
  );
}
