import { cacheLife } from "next/cache";
import { readCount } from "@/lib/counter-store";

/** How many lookups the checker has done, refreshed every few minutes. */
export async function getCheckCount() {
  "use cache";
  cacheLife("minutes");
  return readCount("valorant-checks");
}
