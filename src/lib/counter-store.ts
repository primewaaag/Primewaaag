import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Small running totals, one JSON file each ({ total }), in DATA_DIR (the mounted volume on
// Railway, ./.data locally). Only numbers are stored.

const dir = () => process.env.DATA_DIR || join(process.cwd(), ".data");
const file = (name: string) => join(dir(), `${name}.json`);

export async function readCount(name: string): Promise<number> {
  try {
    const { total } = JSON.parse(await readFile(file(name), "utf8")) as { total: number };
    return Number.isFinite(total) ? total : 0;
  } catch {
    return 0;
  }
}

// one write at a time per file, so two increments arriving together are both counted
const queues = new Map<string, Promise<unknown>>();

export function addCount(name: string): Promise<number> {
  const run = (queues.get(name) ?? Promise.resolve()).then(async () => {
    const total = (await readCount(name)) + 1;
    await mkdir(dir(), { recursive: true });
    const tmp = `${file(name)}.tmp`;
    await writeFile(tmp, JSON.stringify({ total }));
    await rename(tmp, file(name));
    return total;
  });
  queues.set(
    name,
    run.catch(() => {}),
  );
  return run;
}
