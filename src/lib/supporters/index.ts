import { getBmcSupporters } from "./bmc";
import { getGitHubSponsors } from "./github";
import { getTwitchSubs } from "./twitch";

export type { Platform, Supporter } from "./types";

/** Supporters from every connected platform, biggest first. Platforms without keys just return nothing. */
export async function getAllSupporters() {
  const lists = await Promise.all([getGitHubSponsors(), getTwitchSubs(), getBmcSupporters()]);
  return lists.flat().sort((a, b) => b.rank - a.rank);
}
