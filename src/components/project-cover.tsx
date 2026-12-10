import Image from "next/image";
import type { Project } from "@/data/projects";

/** The project's screenshot, or a generated cover in its accent colour when there is none. */
export function ProjectCover({
  project,
  className = "",
  wide = false,
  priority = false,
}: {
  project: Project;
  className?: string;
  wide?: boolean;
  priority?: boolean;
}) {
  const aspect = wide ? "aspect-[21/9]" : "aspect-[16/10]";
  if (project.image) {
    return (
      <Image
        src={project.image}
        alt={`${project.name} screenshot`}
        width={1440}
        height={900}
        priority={priority}
        sizes="(max-width: 720px) 100vw, 720px"
        className={`${aspect} w-full object-cover object-top ${className}`}
      />
    );
  }
  return (
    <div
      className={`relative grid ${aspect} w-full place-items-center overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 0% 0%, ${project.accent}55, transparent 60%), radial-gradient(90% 90% at 100% 100%, ${project.accent}33, transparent 60%), var(--card)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }}
      />
      <span className="relative font-mono text-sm tracking-tight text-fg/80">{project.name}</span>
    </div>
  );
}
