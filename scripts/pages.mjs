import { cpSync, mkdtempSync, readFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";

const temp = mkdtempSync(join(tmpdir(), "robot-pages-"));
const dist = join(temp, "dist");
const site = join(temp, "site");
await build({
  base: "/robot-planet-rescue/",
  build: { outDir: dist, emptyOutDir: true },
});
const worker = readFileSync(join(dist, "sw.js"), "utf8");
const files = JSON.parse(worker.match(/^const files = (.*);$/m)[1]);
for (const name of [...files, "sw.js"])
  cpSync(join(dist, name), join(site, name));
if (process.env.GITHUB_OUTPUT)
  appendFileSync(process.env.GITHUB_OUTPUT, `directory=${site}\n`);
console.log("Pages preview:", site);
