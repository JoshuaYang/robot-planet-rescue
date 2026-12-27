import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";
import index from "./docs/asset-index.json";

// Embed the same small icon in the website and the standalone file.
function tabIcon(): Plugin {
  return {
    name: "classroom-tab-icon",
    transformIndexHtml() {
      const icon = readFileSync(
        new URL("./src/styles/bobo-icon.svg", import.meta.url),
        "base64",
      );
      return [
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/svg+xml",
            sizes: "any",
            href: "data:image/svg+xml;base64," + icon,
          },
        },
      ];
    },
  };
}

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

function singleFile(): Plugin {
  return {
    name: "classroom-usb",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const html = bundle["index.html"];
      const js = Object.values(bundle).filter((x) => x.type === "chunk");
      const css = Object.values(bundle).find((x) =>
        x.fileName.endsWith(".css"),
      );
      if (
        html?.type !== "asset" ||
        css?.type !== "asset" ||
        js.length !== 1 ||
        !js[0] ||
        Object.keys(bundle).length !== 3
      )
        throw new Error("Expected a single JS, CSS and HTML entry");
      const files: Record<string, string> = {};
      for (const path of [
        ...index.derivatives.filter(classroomAsset).map((a) => a.path),
        "audio/effects.wav",
      ]) {
        files[path] = readFileSync(resolve("public/assets", path), "base64");
      }
      const code = js[0].code.replace(/<\/script/gi, "<\\/script");
      const page = String(html.source)
        .replace(/<script [^>]*src="[^"]+"[^>]*><\/script>/, "")
        .replace(
          /<link [^>]*rel="stylesheet"[^>]*>/,
          () => "<style>" + css.source + "</style>",
        )
        .replace(
          "</body>",
          () =>
            `<script>globalThis.classroomFiles=${JSON.stringify(files)}</script><script type="module">${code}</script></body>`,
        );
      if (
        !page.includes("<style>") ||
        /<script [^>]*src=/.test(page.slice(0, 1000))
      )
        throw new Error("Unexpected HTML template");
      for (const key of Object.keys(bundle)) delete bundle[key];
      this.emitFile({
        type: "asset",
        fileName: "双击开始救援.html",
        source: page,
      });
      for (const [file, name] of [
        ["teacher-guide", "教师授课手册"],
        ["teacher-card", "教师速查表"],
      ] as const)
        this.emitFile({
          type: "asset",
          fileName: name + ".pdf",
          source: readFileSync("output/pdf/" + file + ".pdf"),
        });
    },
  };
}
export default defineConfig(({ mode }) =>
  mode === "usb"
    ? {
        base: "./",
        plugins: [vue(), tabIcon(), singleFile()],
        build: {
          outDir: "dist-usb/机器人星球救援计划",
          copyPublicDir: false,
          assetsInlineLimit: Infinity,
          modulePreload: false,
          cssCodeSplit: false,
        },
      }
    : {
        base: process.env.VITE_BASE_PATH ?? "/",
        plugins: [vue(), tabIcon(), offlineAssets()],
      },
);
