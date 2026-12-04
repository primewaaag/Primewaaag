// Production start for Railway: runs `next start` and exits cleanly when Railway stops the
// container during a redeploy. Through `npm start`, that stop signal (SIGTERM) was reported as
// "command failed", so every replaced deployment showed up as "crashed".

import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const child = spawn(process.execPath, [nextBin, "start", ...process.argv.slice(2)], { stdio: "inherit" });

let stopping = false;
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    stopping = true;
    child.kill(signal);
  });
}

child.on("exit", (code) => {
  // a planned stop is a normal shutdown; a real crash keeps its error code
  process.exit(stopping ? 0 : (code ?? 1));
});
