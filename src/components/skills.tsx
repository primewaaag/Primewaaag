import { skill, usualStack } from "@/data/skills";
import { TechChip } from "@/components/tech-chip";

/** One row of the tools I reach for most; every project page lists its full stack. */
export function UsualStack() {
  return (
    <div className="flex flex-wrap gap-2">
      {usualStack.map((name) => (
        <TechChip key={name} s={skill(name)} />
      ))}
    </div>
  );
}
