/* eslint-disable @next/next/no-img-element -- small external SVG icons */
import type { Skill } from "@/data/skills";

function TechIcon({ s, className = "size-3.5" }: { s: Skill; className?: string }) {
  return (
    <>
      <img
        src={s.icon}
        alt=""
        width={14}
        height={14}
        loading="lazy"
        className={`${className} ${s.invertDark ? "dark:invert" : ""} ${s.iconDark ? "dark:hidden" : ""}`}
      />
      {s.iconDark && (
        <img src={s.iconDark} alt="" width={14} height={14} loading="lazy" className={`hidden ${className} dark:block`} />
      )}
    </>
  );
}

/** Icon + name chip, used in the usual stack and on project pages. */
export function TechChip({ s }: { s: Skill }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2 py-1 text-xs transition hover:-translate-y-px hover:border-muted/50">
      <TechIcon s={s} />
      {s.name}
    </span>
  );
}

/** Compact icon-only row for project cards; names show on hover and to screen readers. */
export function TechIcons({ stack, max = 10 }: { stack: Skill[]; max?: number }) {
  const shown = stack.slice(0, max);
  const rest = stack.length - shown.length;
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Tech stack">
      {shown.map((s) => (
        <li
          key={s.name}
          title={s.name}
          className="grid size-6 place-items-center rounded-md border border-line bg-bg/40"
        >
          <TechIcon s={s} className="size-3.5" />
          <span className="sr-only">{s.name}</span>
        </li>
      ))}
      {rest > 0 && <li className="px-1 font-mono text-[10px] text-muted">+{rest}</li>}
    </ul>
  );
}
