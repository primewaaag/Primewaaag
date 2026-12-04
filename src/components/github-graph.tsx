import { getContributions, type Day } from "@/lib/github";
import { site } from "@/data/site";
import { ContributionGrid } from "@/components/contribution-grid";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FILL = ["var(--g0)", "var(--g1)", "var(--g2)", "var(--g3)", "var(--g4)"];
const CELL = 10;
const GAP = 3;

/** Group days into week columns (Sunday-first), padding the first week. */
function toWeeks(days: Day[]): (Day | null)[][] {
  const weeks: (Day | null)[][] = [];
  let week: (Day | null)[] = [];
  if (days.length) {
    const firstDow = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    week = Array(firstDow).fill(null);
  }
  for (const d of days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

export async function GitHubGraph() {
  const data = await getContributions(site.githubUser);

  if (!data) {
    return (
      <p className="rounded-md border border-dashed border-line p-4 text-xs text-muted">
        Contribution graph is unavailable right now.
      </p>
    );
  }

  const weeks = toWeeks(data.days);
  // month labels at the first week that starts in a new month
  const labels: { x: number; text: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((w, i) => {
    const first = w.find(Boolean);
    if (!first) return;
    const m = new Date(first.date + "T00:00:00Z").getUTCMonth();
    if (m !== lastMonth) {
      const x = i * (CELL + GAP);
      const prev = labels.at(-1);
      // skip labels that would collide with the previous one or hang off the end
      if (i < weeks.length - 2 && (!prev || x - prev.x >= 3 * (CELL + GAP))) {
        labels.push({ x, text: MONTHS[m] });
      }
      lastMonth = m;
    }
  });

  return (
    <div>
      <ContributionGrid weeks={weeks} labels={labels} user={site.githubUser} />
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <a
          href={`https://github.com/${site.githubUser}`}
          target="_blank"
          rel="noreferrer"
          className="hover:text-fg"
        >
          {data.total.toLocaleString("en-US")} contributions in the last year
        </a>
        <div className="flex items-center gap-1">
          Less
          {FILL.map((f) => (
            <span key={f} className="size-2.5 rounded-[2px]" style={{ background: f }} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
