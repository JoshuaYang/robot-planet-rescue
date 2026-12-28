// Run after pnpm build && pnpm build:offline. Output one JSON record per cold browser.
import { chromium } from "@playwright/test";
import { preview } from "vite";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const server = await preview({
  preview: { host: "127.0.0.1", port: 4297, strictPort: true, open: false },
});
const web = "http://127.0.0.1:4297/";
const usb = pathToFileURL("dist-usb/机器人星球救援计划/双击开始救援.html").href;

async function sample(mode) {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  });
  try {
    const cpu = mode.includes("slow") ? 4 : 1;
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: mode.includes("reduce") ? "reduce" : "no-preference",
      offline: mode.includes("usb"),
    });
    const cdp = await page.context().newCDPSession(page);
    const host = await browser.newBrowserCDPSession();
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    if (mode.includes("network")) {
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 80,
        downloadThroughput: 1000000,
        uploadThroughput: 500000,
      });
    }
    const memory = async () => {
      const heap = await cdp.send("Runtime.getHeapUsage");
      const { processInfo } = await host.send("SystemInfo.getProcessInfo");
      const rssMiB = processInfo
        .filter((p) => p.type === "renderer")
        .map((p) => {
          try {
            return Math.round(
              Number(execFileSync("ps", ["-p", String(p.id), "-o", "rss="])) /
                1024,
            );
          } catch {
            return null;
          }
        });
      return {
        jsMiB: +(heap.usedSize / 1048576).toFixed(1),
        rendererRssMiB: rssMiB,
      };
    };
    // Control: skip only the offscreen sheet, leaving the worker's cache intact.
    if (mode === "reduce-control")
      await page.addInitScript(() => {
        const proto = HTMLImageElement.prototype;
        const src = Object.getOwnPropertyDescriptor(proto, "src");
        Object.defineProperty(proto, "src", {
          ...src,
          set(value) {
            if (!value.endsWith("/wave-frames.webp")) src.set.call(this, value);
          },
        });
      });
    await page.addInitScript(() => {
      const data = (window.coverStats = {
        frames: [],
        wave: [],
        decoded: 0,
        sw: 0,
        atlas: 0,
      });
      let last;
      function tick(t) {
        if (last && data.frames.length < 3000) data.frames.push(t - last);
        last = t;
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        if (this.canvas.matches(".cover-wave")) {
          if (args.length === 9) data.wave.push(performance.now());
          else data.atlas = performance.now();
        }
        return original.apply(this, args);
      };
      navigator.serviceWorker?.addEventListener(
        "controllerchange",
        () => (data.sw = performance.now()),
      );
      document.addEventListener("DOMContentLoaded", async () => {
        const imgs = [...document.querySelectorAll(".rescue-cover img")];
        if (!imgs.length) return;
        await Promise.all(imgs.map((i) => i.decode()));
        data.decoded = performance.now();
      });
    });
    await page.goto(mode.includes("usb") ? usb : web, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => window.coverStats.decoded > 0);
    await page.waitForTimeout(5000);
    const memory5 = await memory();
    if (mode.includes("network"))
      await page.waitForFunction(() => window.coverStats.wave.length >= 44);
    const later = [];
    if (mode.includes("idle"))
      for (let i = 0; i < 3; i++) {
        await page.waitForTimeout(10000);
        later.push(await memory());
      }
    const stats = await page.evaluate(() => {
      const { frames, wave, sw, decoded, atlas } = window.coverStats;
      const sorted = [...frames].sort((a, b) => a - b);
      return {
        decoded: Math.round(decoded),
        atlas: Math.round(atlas),
        sw: Math.round(sw),
        waveFrames: wave.length,
        firstWave: Math.round(wave[0] || 0),
        waveDuration: wave.length >= 44 ? Math.round(wave[43] - wave[0]) : null,
        rafP95: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
        over50: frames.filter((v) => v > 50).length,
        frames: frames.length,
      };
    });
    const start = Date.now();
    await page.getByRole("button", { name: "开始救援", exact: true }).click();
    await page.locator(".story-stage").waitFor();
    const storyMs = Date.now() - start;
    await page.getByRole("button", { name: "跳过故事" }).click();
    await page.locator(".mission-stage").waitFor();
    await page.waitForTimeout(800);
    const map = await memory();
    console.log(
      JSON.stringify({
        mode,
        version: browser.version(),
        ...stats,
        storyMs,
        memory5,
        later,
        map,
      }),
    );
  } finally {
    await browser.close();
  }
}
try {
  for (const mode of process.argv.length > 2
    ? process.argv.slice(2)
    : [
        "web",
        "slow-web",
        "slow-usb",
        "slow-network",
        "reduce-web",
        "reduce-control",
        "slow-idle",
      ])
    await sample(mode);
} finally {
  server.httpServer.closeAllConnections();
  server.httpServer.close();
}
