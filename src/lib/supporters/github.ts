import { cacheLife } from "next/cache";
import { site } from "@/data/site";
import type { Supporter } from "./types";

// Active GitHub Sponsors of site.githubUser.
// Needs GITHUB_TOKEN created by that same account (classic token with the `read:user` scope),
// otherwise GitHub hides tier prices. Organization fields are read through the Actor
// interface so the token doesn't need read:org. Without a token the list is empty.

type Node = {
  privacyLevel: "PUBLIC" | "PRIVATE";
  tier: { monthlyPriceInDollars: number; isOneTime: boolean } | null;
  sponsorEntity: { login: string; name?: string | null; avatarUrl: string; url: string } | null;
};

export async function getGitHubSponsors(): Promise<Supporter[]> {
  "use cache";
  cacheLife("hours");

  const token = process.env.GITHUB_TOKEN;
  if (!token) return [];

  const query = `query($login: String!) {
    user(login: $login) {
      sponsorshipsAsMaintainer(first: 100, activeOnly: true, includePrivate: false) {
        nodes {
          privacyLevel
          tier { monthlyPriceInDollars isOneTime }
          sponsorEntity {
            ... on Actor { login avatarUrl url }
            ... on User { name }
          }
        }
      }
    }
  }`;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: site.githubUser } }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const json = await res.json();
    if (json.errors) throw new Error(JSON.stringify(json.errors));
    const nodes: Node[] = json.data?.user?.sponsorshipsAsMaintainer?.nodes ?? [];

    return nodes
      .filter((n) => n.sponsorEntity && n.privacyLevel === "PUBLIC")
      .map((n) => {
        const e = n.sponsorEntity!;
        const price = n.tier?.monthlyPriceInDollars;
        return {
          platform: "github" as const,
          name: e.name || e.login,
          handle: e.login,
          avatar: `${e.avatarUrl}${e.avatarUrl.includes("?") ? "&" : "?"}s=160`,
          url: e.url,
          amount: price ? { value: price, currency: "USD" } : undefined,
          label: price ? (n.tier?.isOneTime ? undefined : "/ month") : "Sponsor",
          rank: price ?? 1,
        };
      });
  } catch (err) {
    console.error("[supporters] GitHub Sponsors fetch failed:", err);
    return [];
  }
}
