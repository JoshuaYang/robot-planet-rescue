import { expect, test, type Page } from "@playwright/test";
import sprite from "../../src/services/effects.json" with { type: "json" };

// Observe the actual decoded audio source, without stubbing Howler or playback.
async function monitor(page: Page) {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.duration > 1) {
        const offsets = document.documentElement.dataset.played ?? "";
        document.documentElement.dataset.played =
          offsets + Math.round((args[1] ?? 0) * 1000) + ",";
      }
      return start.apply(this, args);
    };
  });
}

async function played(page: Page) {
  const value = await page.locator("html").getAttribute("data-played");
  return (value ?? "")
    .split(",")
    .filter(Boolean)
    .map(
      (offset) =>
        Object.entries(sprite).find(([, [at]]) => at === Number(offset))?.[0],
    );
}

const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();

test("mute survives offline reload and a new classroom", async ({
  page,
  context,
}, info) => {
  await monitor(page);
  await page.goto("./");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await tap(page, "教师控制");
  const audio = page.getByRole("button", { name: "音效", exact: true });
  await expect(audio).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: info.outputPath("effects-panel.png") });
  await audio.tap();
  await expect(audio).toHaveAttribute("aria-pressed", "false");
  await tap(page, "关闭");
  await page.reload();
  await tap(page, "开始救援");
  await tap(page, "继续");
  await tap(page, "跳过故事");
  await tap(page, "教师控制");
  await expect(audio).toHaveAttribute("aria-pressed", "false");
  expect(await played(page)).toEqual([]);
  await audio.tap();
  await expect.poll(() => played(page)).toContain("tap");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /迷宫森林/ })
    .tap();
  await tap(page, "前进一步");
  await tap(page, "删除第1条指令");
  await expect
    .poll(() => played(page))
    .toEqual(expect.arrayContaining(["add", "remove"]));
});

test("offline launch plays one charge per slot and one tick per second", async ({
  page,
  context,
}) => {
  await monitor(page);
  await page.goto("./?demo=launch");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await tap(page, "装入能量宝石");
  await tap(page, "启动飞船");
  await expect(page.locator(".victory")).toBeVisible({ timeout: 12000 });
  const sounds = (await played(page)).filter((s) => s !== "tap");
  expect(sounds).toEqual([
    ...Array(5).fill("charge"),
    ...Array(5).fill("tick"),
    "liftoff",
    "victory",
  ]);
});

test("blocked audio does not prevent classroom navigation", async ({
  page,
}) => {
  await page.route("**/assets/audio/effects.wav", (route) => route.abort());
  await page.goto("./");
  await tap(page, "开始救援");
  await tap(page, "继续");
  await tap(page, "跳过故事");
  await expect(page.locator(".mission-stage")).toBeVisible();
});

test("the story, robot, award and map play their own cues in order", async ({
  page,
}) => {
  await monitor(page);
  await page.goto("./");
  await tap(page, "开始救援");
  await tap(page, "继续");
  await tap(page, "跳过故事");
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  for (let i = 0; i < 4; i++) await tap(page, "前进一步");
  await tap(page, "继续救援");
  await expect(page.locator(".mission-stage")).toBeVisible();
  expect((await played(page)).filter((s) => s !== "tap")).toEqual([
    "fault",
    "move",
    "move",
    "move",
    "gem",
    "reward",
    "unlock",
  ]);
});

test("pilot antenna chime follows the teacher mute switch", async ({
  page,
}) => {
  await monitor(page);
  await page.addInitScript(() => {
    Math.random = () => 0.55;
  });
  await page.goto("./");
  await expect(page.locator(".pilot-antenna")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((e) => e.name.includes("effects.wav")),
      ),
    )
    .toBe(true);
  await page.touchscreen.tap(1420, 490);
  await expect.poll(() => played(page)).toContain("unlock");
  await tap(page, "教师控制");
  await tap(page, "音效");
  await tap(page, "关闭");
  await page.reload();
  await expect(page.locator(".pilot-antenna")).toBeVisible();
  await page.touchscreen.tap(1420, 490);
  await expect(page.locator(".pilot-rig")).toHaveAttribute(
    "data-action",
    "glow",
  );
  expect(await played(page)).toEqual([]);
});

test("story voice follows manual navigation and the teacher panel", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    const Original = window.Audio;
    const clips: HTMLAudioElement[] = [];
    window.Audio = new Proxy(Original, {
      construct(target, args) {
        const clip = new target(...args);
        if (String(args[0]).includes("act-")) clips.push(clip);
        return clip;
      },
    });
    Object.assign(window, { clips });
  });
  await page.goto("./");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  const playing = () =>
    page.evaluate(() =>
      (
        window as Window & typeof globalThis & { clips: HTMLAudioElement[] }
      ).clips
        .filter((c) => !c.paused && c.currentTime > 0)
        .map((c) => c.src.match(/act-\d/)?.[0]),
    );
  await tap(page, "开始救援");
  await expect.poll(playing).toEqual(["act-1"]);
  await tap(page, "教师控制");
  await expect.poll(playing).toEqual([]);
  await tap(page, "角色语音");
  await tap(page, "关闭");
  await tap(page, "继续");
  await expect.poll(playing).toEqual([]);
  await tap(page, "教师控制");
  await tap(page, "角色语音");
  await tap(page, "关闭");
  await expect.poll(playing).toEqual(["act-2"]);
  for (const [button, act] of [
    ["返回", 1],
    ["继续", 2],
    ["继续", 3],
    ["继续", 4],
  ] as const) {
    await tap(page, button);
    await expect.poll(playing).toEqual(["act-" + act]);
  }
  await tap(page, "开始");
  await expect.poll(playing).toEqual([]);
});

test("speech ducks the effect bus and independent switches survive reload", async ({
  page,
}) => {
  await monitor(page);
  await page.goto("./");
  const gain = () =>
    page.evaluate(() =>
      (
        window as Window &
          typeof globalThis & { Howler: { volume: () => number } }
      ).Howler.volume(),
    );
  await tap(page, "开始救援");
  await expect.poll(gain).toBeCloseTo(0.38);
  await tap(page, "教师控制");
  await expect.poll(gain).toBeCloseTo(1);
  await tap(page, "角色语音");
  await tap(page, "关闭");
  await tap(page, "继续");
  await expect.poll(() => played(page)).toContain("fault");
  expect(await gain()).toBeCloseTo(1);
  await page.reload();
  await tap(page, "教师控制");
  const voice = page.getByRole("button", { name: "角色语音" });
  const fx = page.getByRole("button", { name: "音效", exact: true });
  await expect(voice).toHaveAttribute("aria-pressed", "false");
  await expect(fx).toHaveAttribute("aria-pressed", "true");
  await voice.tap();
  await fx.tap();
  await page.reload();
  await tap(page, "教师控制");
  await expect(voice).toHaveAttribute("aria-pressed", "true");
  await expect(fx).toHaveAttribute("aria-pressed", "false");
  await tap(page, "关闭");
  await tap(page, "继续");
  await expect.poll(gain).toBeCloseTo(0.38);
  expect(await played(page)).toEqual([]);
});
