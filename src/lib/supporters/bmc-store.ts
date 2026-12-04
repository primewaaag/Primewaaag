import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Buy Me a Coffee supporters, saved from webhooks into one small JSON file.
// On Railway, DATA_DIR points at a mounted volume (e.g. /data) so the file survives deploys.
// Locally it falls back to ./.data (git-ignored). Supporter emails are never stored.

export type BmcRecord = {
  kind: "donation" | "membership" | "recurring";
  name: string;
  amount: number;
  currency: string;
  note?: string;
  active: boolean; // false once refunded / cancelled
  at: number; // unix seconds
};

type Store = { records: Record<string, BmcRecord> };

const dir = () => process.env.DATA_DIR || join(process.cwd(), ".data");
const file = () => join(dir(), "bmc-supporters.json");

export async function readBmcStore(): Promise<Store> {
  try {
    return JSON.parse(await readFile(file(), "utf8")) as Store;
  } catch {
    return { records: {} };
  }
}

// one webhook at a time, so two quick deliveries can't overwrite each other
let queue: Promise<unknown> = Promise.resolve();

export function updateBmcStore(change: (store: Store) => void) {
  const run = queue.then(async () => {
    const store = await readBmcStore();
    change(store);
    await mkdir(dir(), { recursive: true });
    const tmp = `${file()}.tmp`;
    await writeFile(tmp, JSON.stringify(store, null, 2));
    await rename(tmp, file()); // atomic replace: never a half-written file
  });
  queue = run.catch(() => {});
  return run;
}
