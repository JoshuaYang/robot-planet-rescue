// Render the approved cover wave as a transparent 7 x 7 patch atlas.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const source = "design/course-cover/v2/bobo-wave-hd.png";
const path = "course-cover/v2/wave-frames.webp";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
try {
  const page = await browser.newPage({ offline: true });
  const encoded = await page.evaluate(
    async (src) => {
      const original = new Image();
      original.src = src;
      await original.decode();
      const atlas = document.createElement("canvas");
      atlas.width = atlas.height = 544 * 7;
      const sheet = atlas.getContext("2d");
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1254;
      const ctx = canvas.getContext("2d");

      // Native pixels relative to the shoulder detail on the approved master.
      ctx.setTransform(1, 0, 0, 1, 620, 440);
      const shell = new Path2D(
        "M-620 -440H370V170L336 224L278 233L257 255L225 277L181 320L133 367L89 389Q133 419 151 460L157 480H600V840H-620Z",
      );
      const joint = new Path2D(
        "M90 388C158 340 215 241 278 243L180 468Q98 468 90 388Z",
      );
      const hand = new Path2D(
        "M103 395C169 350 209 246 273 247L293 232H350L400 282V480H190L177 468Q123 468 117 427Z",
      );
      const rays = new Path2D(
        "M335 201L398 81H495V178L526 184L544 263L404 299L389 242L350 225Z",
      );
      const chest = new Path2D("M0 390L89 389Q134 423 147 465L165 499V650H0Z");
      const paint = (region) => {
        ctx.save();
        ctx.clip(region);
        ctx.drawImage(original, -620, -440);
        ctx.restore();
      };
      // Shoulder pitch keyframes, in sixteenths of a second. Hold the landing.
      const keys = [
        [0, 23],
        [4, 14],
        [10, 53],
        [16, 8],
        [22, 51],
        [28, 11],
        [34, 47],
        [40, 20],
        [44, 23],
        [63, 23],
      ];
      const renderWave = (frame) => {
        const i = keys.findIndex(([n]) => n > frame);
        const [f, a] = keys[i - 1],
          [end, b] = keys[i];
        const pitch =
          a +
          ((b - a) * (1 - Math.cos((Math.PI * (frame - f)) / (end - f)))) / 2;
        const turn = ((23 - pitch) * Math.PI) / 180;
        ctx.clearRect(-620, -440, 1254, 1254);
        if (Math.abs(turn) < 0.0001) {
          ctx.drawImage(original, -620, -440);
        } else {
          paint(shell);
          // The raised arm hides part of the cheek in the master. Complete
          // that shell behind the arm, independently of the shoulder angle.
          ctx.fillStyle = "#c8d1f4";
          ctx.fill(
            new Path2D(
              "M77 389C177 363 264 336 274 216L254 237C184 260 149 348 77 379Z",
            ),
          );
          ctx.strokeStyle = "#03162c";
          ctx.lineCap = "round";
          ctx.lineWidth = 23;
          ctx.stroke(new Path2D("M77 389C177 363 264 336 274 216"));
          // Rotate the intact enamel shell around its mechanical shoulder.
          ctx.save();
          ctx.translate(118, 417);
          ctx.rotate(turn);
          ctx.translate(-118, -417);
          ctx.fillStyle = "#03162c";
          ctx.fill(joint);
          paint(hand);
          // Extend the inner enamel beneath the stationary chest outline.
          ctx.fillStyle = "#c8d1f4";
          ctx.fill(
            new Path2D("M114 399L125 396L153 435L178 444Q149 446 118 437Z"),
          );
          ctx.restore();
          paint(chest);
          ctx.strokeStyle = "#03162c";
          ctx.lineWidth = 23;
          ctx.stroke(new Path2D("M92 395C127 425 157 470 165 519"));
          ctx.save();
          ctx.translate(437 + 15 * Math.max(0, -turn), 198 + 220 * turn);
          ctx.rotate(turn * 0.45);
          ctx.translate(-437, -198);
          paint(rays);
          ctx.restore();
        }
        sheet.drawImage(
          canvas,
          640,
          416,
          544,
          544,
          (frame % 7) * 544,
          Math.floor(frame / 7) * 544,
          544,
          544,
        );
      };
      for (let n = 0; n <= 44; n++) renderWave(n);
      return atlas.toDataURL("image/webp", 0.96).split(",")[1];
    },
    "data:image/png;base64," + readFileSync(source, "base64"),
  );
  const data = Buffer.from(encoded, "base64");
  writeFileSync("public/assets/" + path, data);
  const index = JSON.parse(readFileSync("docs/asset-index.json", "utf8"));
  index.derivatives = index.derivatives.filter((a) => a.path !== path);
  index.derivatives.push({
    path,
    source,
    crop: [640, 416, 1184, 960],
    width: 3808,
    height: 3808,
    bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
    status: "processed",
    statusDetail: "cover-wave",
    atlas: { columns: 7, rows: 7, cellSize: 544, frames: 45, fps: 16 },
  });
  writeFileSync("docs/asset-index.json", JSON.stringify(index, null, 2) + "\n");
} finally {
  await browser.close();
}
