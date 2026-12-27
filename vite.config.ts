import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";
import index from "./docs/asset-index.json";

// Keep review sheets and historical variants available online only.
function classroomAsset({ path }: { path: string }) {
  if (path === "characters/bobo-actions/collision.png") return false;
  if (path.startsWith("tiles/"))
    return (
      /^(tiles\/workspace\/|tiles\/forest\/v1\.[23]\/)/.test(path) &&
      !path.endsWith("v5/workshop/machine-broken.png")
    );
  if (/^characters\/bobo-(walk|idle)\//.test(path))
    return path.endsWith("/atlas.png");
  if (/^characters\/bobo-(actions|expressions)\//.test(path))
    return !path.endsWith("/atlas.png");
  if (path.startsWith("effects/")) return path === "effects/flame-full.png";
  return !/^(props\/|gems\/gems\/|badges\/badges\/hero\.png)/.test(path);
}

function priority(file: string) {
  if (file.startsWith("assets/story/") || file.endsWith("/spaceship.png"))
    return 0;
  if (file.startsWith("assets/mission-map/")) return 1;
  return 2;
}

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
          ...index.derivatives
            .filter(classroomAsset)
            .map(({ path }) => `assets/${path}`),
          "assets/audio/effects.wav",
          "assets/spaceship/placement.json",
        ]),
      ]
        .sort()
        .sort((a, b) => priority(a) - priority(b));
      const digest = createHash("sha256");
      const hashes = files.map((file) => {
        const bytes = readFileSync(resolve(directory, file));
        digest.update(file).update(bytes);
        return "sha256-" + createHash("sha256").update(bytes).digest("base64");
      });
      const template = readFileSync(
        new URL("./scripts/offline-worker.js", import.meta.url),
        "utf8",
      );
      const version = digest.update(template).digest("hex").slice(0, 16);
      writeFileSync(
        resolve(directory, "sw.js"),
        template
          .replace("/*__FILES__*/ []", JSON.stringify(files))
          .replace("/*__HASHES__*/ []", JSON.stringify(hashes))
          .replace("__VERSION__", version),
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [vue(), offlineAssets()],
});
