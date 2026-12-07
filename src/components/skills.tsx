import { featuredSkills, skill, skillGroups } from "@/data/skills";
import { TechChip } from "@/components/tech-chip";
import { ShowAll } from "@/components/show-all";

const total = skillGroups.reduce((n, g) => n + g.skills.length, 0);

export function Skills() {
  return (
    <ShowAll
      label={`Show all ${total}`}
      short={
        <div className="flex flex-wrap gap-2">
          {featuredSkills.map((name) => (
            <TechChip key={name} s={skill(name)} />
          ))}
        </div>
      }
    >
      {/* only mounted once opened, so its icons aren't downloaded up front */}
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
    </ShowAll>
  );
}
