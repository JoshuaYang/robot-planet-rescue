import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";
import index from "./docs/asset-index.json";

function offlineAssets(): Plugin {
  let directory: string;
  return {
    name: "classroom-offline",
    apply: "build",
    configResolved(config) {
      directory = resolve(config.root, config.build.outDir);
    },
    writeBundle(_options, bundle) {
      const files = [
        ...new Set([
          "index.html",
          ...Object.keys(bundle),
          ...index.derivatives.map(({ path }) => `assets/${path}`),
          "assets/audio/effects.wav",
          "assets/spaceship/placement.json",
          "assets/review.html",
        ]),
      ].sort();
      const digest = createHash("sha256");
      for (const file of files)
        digest.update(file).update(readFileSync(resolve(directory, file)));
      const template = readFileSync(
        new URL("./scripts/offline-worker.js", import.meta.url),
        "utf8",
      );
      const version = digest.update(template).digest("hex").slice(0, 16);
      writeFileSync(
        resolve(directory, "sw.js"),
        template
          .replace("/*__FILES__*/ []", JSON.stringify(files))
          .replace("__VERSION__", version),
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [vue(), offlineAssets()],
});
