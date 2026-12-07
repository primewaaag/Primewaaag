import { getCheckCount } from "@/lib/valorant/check-count";

// Shown once the number means something; a handful of checks would look emptier than nothing.
const MIN = 25;

export async function UsageCount() {
  const n = await getCheckCount();
  if (n < MIN) return null;
  return (
    <span className="font-mono text-[10px] text-muted">
      {n.toLocaleString("en-US")} {n === 1 ? "check" : "checks"}
    </span>
  );
}
