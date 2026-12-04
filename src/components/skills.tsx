import { skillGroups } from "@/data/skills";
import { TechChip } from "@/components/tech-chip";

export function Skills() {
  return (
    <div className="space-y-4">
      {skillGroups.map((g) => (
        <div key={g.label}>
          <p className="mb-2 font-mono text-[11px] tracking-wide text-muted uppercase">{g.label}</p>
          <div className="flex flex-wrap gap-2">
            {g.skills.map((s) => (
              <TechChip key={s.name} s={s} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
