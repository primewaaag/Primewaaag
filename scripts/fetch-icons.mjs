// Downloads every icon the site uses into public/icons, so they're served from this site
// instead of an icon CDN. Finds them by scanning src/ for devicon("…"), simple("…") and
// iconify("set:icon") calls. Files that already exist are kept; pass --force to refresh all.
//
//   npm run icons

import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = join(import.meta.dirname, "..");
const out = join(root, "public", "icons");
const force = process.argv.includes("--force");

const sources = {
  devicon: { re: /\bdevicon\("([^"]+)"\)/g, url: (p) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${p}`, file: (p) => join("devicon", p) },
  simple: { re: /\bsimple\("([^"]+)"\)/g, url: (s) => `https://cdn.simpleicons.org/${s}`, file: (s) => join("simple", `${s}.svg`) },
  iconify: {
    re: /\biconify\("([^"]+)"\)/g,
    url: (n) => `https://api.iconify.design/${n.replace(":", "/")}.svg`,
    file: (n) => join("iconify", ...n.split(":")).concat(".svg"),
  },
};

async function* files(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.(ts|tsx)$/.test(e.name)) yield p;
  }
}

const wanted = new Map(); // file -> url
for await (const f of files(join(root, "src"))) {
  const text = await readFile(f, "utf8");
  for (const s of Object.values(sources)) {
    for (const [, arg] of text.matchAll(s.re)) wanted.set(s.file(arg), s.url(arg));
  }
}

const exists = (p) => stat(p).then(() => true, () => false);
let fetched = 0;
let failed = 0;
for (const [file, url] of [...wanted].sort()) {
  const dest = join(out, file);
  if (!force && (await exists(dest))) continue;
  const res = await fetch(url);
  const body = res.ok ? await res.text() : "";
  if (!res.ok || !body.includes("<svg")) {
    console.error(`✗ ${file}  (${url} answered ${res.status})`);
    failed++;
    continue;
  }
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, body);
  console.log(`✓ ${file}`);
  fetched++;
}
console.log(`${wanted.size} icons used, ${fetched} downloaded${failed ? `, ${failed} failed` : ""}.`);
if (failed) process.exit(1);
