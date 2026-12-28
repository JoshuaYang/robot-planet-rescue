import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const clips: HTMLAudioElement[] = [];
    const log: string[] = [];
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const clip = new target(...args);
        clips.push(clip);
        clip.addEventListener("playing", () => {
          if (clip.dataset.voice) log.push(clip.dataset.voice);
        });
        return clip;
      },
    });
    Object.assign(window, { clips, log });
  });
});
const playing = (page: Page) =>
  page.evaluate(() =>
    (window as Window & typeof globalThis & { clips: HTMLAudioElement[] }).clips
      .filter((c) => !c.paused && !c.ended && c.currentTime > 0)
      .map((c) => c.dataset.voice),
  );
const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();
const hear = (page: Page, ...names: string[]) =>
  expect.poll(() => playing(page)).toEqual(names);

test("map, level and first reward speech yield to the class", async ({
  page,
}) => {
  await page.goto("./");
  await tap(page, "开始救援");
  await tap(page, "跳过故事");
  await hear(page, "map-start");
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  await hear(page, "level-1-basic");
  await tap(page, "教师控制");
  await hear(page);
  await tap(page, "关闭");
  await hear(page, "level-1-basic");
  await tap(page, "前进一步");
  await hear(page);
  for (let i = 0; i < 3; i++) await tap(page, "前进一步");
  await hear(page, "reward-1");
  await tap(page, "继续救援");
  await hear(page);
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  await hear(page);
  await tap(page, "进阶");
  await hear(page, "level-1-advanced");
  await tap(page, "教师控制");
  await tap(page, "角色语音");
  await tap(page, "关闭");
  await hear(page);
});

test("offline countdown follows five beats and thanks the class once", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await tap(page, "教师控制");
  await tap(page, "补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await tap(page, "关闭");
  await tap(page, "教师控制");
  await tap(page, "飞船基地");
  await hear(page, "base-load");
  await tap(page, "装入能量宝石");
  await hear(page);
  await expect
    .poll(() => playing(page), { timeout: 9000 })
    .toEqual(["base-ready"]);
  await tap(page, "启动飞船");
  await expect
    .poll(() => playing(page), { timeout: 12000 })
    .toEqual(["victory"]);
  expect(
    await page.evaluate(
      () => (window as Window & typeof globalThis & { log: string[] }).log,
    ),
  ).toEqual([
    "base-load",
    "base-ready",
    "count-5",
    "count-4",
    "count-3",
    "count-2",
    "count-1",
    "liftoff",
    "victory",
  ]);
  await page.locator(".medals button").first().tap();
  await hear(page);
});

test("early celebration uses the short farewell", async ({ page }) => {
  await page.goto("./?teacher=true");
  await tap(page, "救援庆典");
  await tap(page, "进入庆典");
  await hear(page, "victory-short");
});

test("voice lights follow speech and stop on pause, motion off and mute", async ({
  page,
}) => {
  await page.goto("./");
  await tap(page, "开始救援");
  const light = page.locator(".voice-lights i").first();
  const intensity = () =>
    light.evaluate((el) => Number(getComputedStyle(el).opacity));
  await expect.poll(intensity).toBeGreaterThan(0.3);
  await tap(page, "教师控制");
  await expect.poll(intensity).toBe(0);
  await tap(page, "动画");
  await tap(page, "关闭");
  await tap(page, "继续");
  await expect(light).toBeHidden();
  await expect(page.locator(".face")).toHaveCSS("rotate", "none");
  await tap(page, "教师控制");
  await tap(page, "动画");
  await tap(page, "关闭");
  await expect.poll(intensity).toBeGreaterThan(0.3);
  await tap(page, "教师控制");
  await tap(page, "角色语音");
  await tap(page, "关闭");
  await tap(page, "继续");
  await expect.poll(intensity).toBe(0);
});

test("switching quickly skips the basic introduction without consuming it", async ({
  page,
}) => {
  await page.goto("./?practice=1");
  await tap(page, "开始救援");
  await page.getByRole("button", { name: /迷宫森林/ }).tap();
  await page.waitForTimeout(450);
  await tap(page, "进阶");
  await hear(page, "level-2-advanced");
  await page.waitForTimeout(850);
  await hear(page, "level-2-advanced");
  await tap(page, "基础");
  await hear(page, "level-2-basic");
  expect(
    await page.evaluate(
      () => (window as Window & typeof globalThis & { log: string[] }).log,
    ),
  ).toEqual(["level-2-advanced", "level-2-basic"]);
});

test("editing immediately cancels pending guidance", async ({ page }) => {
  await page.goto("./?practice=1");
  await tap(page, "开始救援");
  await page.getByRole("button", { name: /迷宫森林/ }).tap();
  await tap(page, "前进一步");
  await page.waitForTimeout(1100);
  await hear(page);
  await expect(
    page.getByRole("button", { name: "删除第1条指令" }),
  ).toBeVisible();
});
