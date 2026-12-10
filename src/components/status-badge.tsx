import type { ProjectStatus } from "@/data/projects";

// green for things people can use today, blue for betas, grey for the rest
const TONE: Record<ProjectStatus, string> = {
  Live: "text-accent",
  "Free tool": "text-accent",
  "Private beta": "text-sky-600 dark:text-sky-400",
  "In progress": "text-amber-600 dark:text-amber-400",
  Archived: "text-muted",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-bg/60 px-2 py-0.5 font-mono text-[10px] ${TONE[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}
