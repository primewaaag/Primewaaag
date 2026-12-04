import { cacheLife } from "next/cache";

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = { total: number; days: Day[] };

const LEVELS: Record<string, Day["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/**
 * Last ~12 months of GitHub contributions.
 * Uses the official GraphQL API when GITHUB_TOKEN is set (read-only token, no scopes needed),
 * otherwise falls back to a public, key-less contributions API.
 * Cached for a day; returns null if both sources fail so the page still renders.
 */
export async function getContributions(user: string): Promise<Contributions | null> {
  "use cache";
  cacheLife("days");

  const token = process.env.GITHUB_TOKEN;
  try {
    if (token) return await fromGraphQL(user, token);
    return await fromPublicApi(user);
  } catch (err) {
    console.error("[github] contributions fetch failed:", err);
    return null;
  }
}

async function fromGraphQL(user: string, token: string): Promise<Contributions> {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: user } }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}`);
  const json = await res.json();
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  const days: Day[] = cal.weeks.flatMap(
    (w: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
      w.contributionDays.map((d) => ({
        date: d.date,
        count: d.contributionCount,
        level: LEVELS[d.contributionLevel] ?? 0,
      })),
  );
  return { total: cal.totalContributions, days };
}

async function fromPublicApi(user: string): Promise<Contributions> {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
  if (!res.ok) throw new Error(`contributions API ${res.status}`);
  const json = (await res.json()) as {
    total: { lastYear: number };
    contributions: Day[];
  };
  return { total: json.total.lastYear, days: json.contributions };
}
