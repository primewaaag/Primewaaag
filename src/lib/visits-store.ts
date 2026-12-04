import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Visitor total, kept in one tiny JSON file next to the Buy Me a Coffee store
// (DATA_DIR on Railway = the mounted volume, ./.data locally). Only a number is stored.

const dir = () => process.env.DATA_DIR || join(process.cwd(), ".data");
const file = () => join(dir(), "visits.json");

export async function readVisits(): Promise<number> {
  try {
    const { total } = JSON.parse(await readFile(file(), "utf8")) as { total: number };
    return Number.isFinite(total) ? total : 0;
  } catch {
    return 0;
  }
}

// one write at a time, so two visitors arriving together are both counted
let queue: Promise<unknown> = Promise.resolve();

export function addVisit(): Promise<number> {
  const run = queue.then(async () => {
    const total = (await readVisits()) + 1;
    await mkdir(dir(), { recursive: true });
    const tmp = `${file()}.tmp`;
    await writeFile(tmp, JSON.stringify({ total }));
    await rename(tmp, file());
    return total;
  });
  queue = run.catch(() => {});
  return run;
}
