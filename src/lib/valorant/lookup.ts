import { estimateMmr, type MmrResult } from "./estimate";
import { HenrikError, getAccount, getMatches, getRankHistory, getRankInfo } from "./henrik";

/**
 * Everything the checker shows for one player: four HenrikDev requests, cached 5 minutes each.
 * Match details and rank info are extras: without them the estimate still works.
 */
export async function lookupPlayer(name: string, tag: string): Promise<MmrResult> {
  const account = await getAccount(name, tag);
  const optional = <T>(p: Promise<T>, fallback: T) =>
    p.catch((e) => {
      if (e instanceof HenrikError && e.status === 429) throw e;
      return fallback;
    });
  const [history, matches, info] = await Promise.all([
    getRankHistory(account.region, account.name, account.tag),
    optional(getMatches(account.region, account.name, account.tag), []),
    optional(getRankInfo(account.region, account.name, account.tag), undefined),
  ]);
  return estimateMmr(account, history, matches, info);
}
