import { test, expect } from "@playwright/test";

test("formal cover loads offline and preserves teacher, story and resume navigation", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  const stage = page.locator(".rescue-cover");
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const capture = async (name: string) => {
    await stage
      .locator("img")
      .evaluateAll((nodes) =>
        Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())),
      );
    await page.evaluate(() => document.fonts.ready);
    if (process.env.COVER_CAPTURE)
      await page.screenshot({
        path: `design/review/course-cover-v2/${name}.png`,
        animations: "disabled",
      });
  };
  await expect(
    stage.getByRole("heading", { name: "机器人星球救援计划" }),
  ).toBeVisible();
  await expect(stage.locator(".rescue-gems img")).toHaveCount(5);
  await expect(stage.locator("img")).toHaveCount(9);
  await capture("cover");
  expect(
    await stage
      .locator(".rescue-bobo")
      .evaluate((img: HTMLImageElement) => img.naturalWidth / img.clientWidth),
  ).toBeGreaterThan(2);
  await tap("教师控制");
  await expect(
    page.getByRole("dialog", { name: "教师控制面板" }),
  ).toBeVisible();
  await capture("teacher");
  await tap("关闭");
  await tap("开始救援");
  await expect(page.getByRole("region", { name: "小布的故事" })).toBeVisible();
  await tap("跳过故事");
  await tap("返回封面");
  await expect(stage.getByRole("heading")).toBeFocused();
  await capture("resume");
  await tap("继续上次救援");
  await expect(
    page.getByRole("heading", { name: "星球任务地图" }),
  ).toBeVisible();
});

test("starting again replaces the previous classroom while resume preserves it", async ({
  page,
}) => {
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  await page.goto("./");
  await tap("开始救援");
  await tap("继续");
  await tap("返回封面");
  await tap("继续上次救援");
  await expect(page.locator(".story-stage")).toHaveAttribute("data-slide", "1");
  await tap("跳过故事");
  await tap("教师控制");
  await tap("补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await tap("关闭");
  await expect(page.locator(".gem-progress")).toHaveText("能量宝石 5/5");
  await tap("返回封面");
  await tap("开始救援");
  await expect(page.locator(".story-stage")).toHaveAttribute("data-slide", "0");
  await tap("跳过故事");
  await page.reload();
  await expect(page.locator(".gem-progress")).toHaveText("能量宝石 0/5");
  await expect(page.locator(".planet-stop.complete")).toHaveCount(0);
  await expect(page.locator(".hangar")).toBeDisabled();
});

test("the welcome wave pauses, repeats after a rest and never blocks navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    proto.drawImage = new Proxy(proto.drawImage, {
      apply(draw, context: CanvasRenderingContext2D, args) {
        if (context.canvas.matches(".cover-wave") && args.length === 9) {
          context.canvas.dataset.testFrame = args.slice(1, 3).join(",");
        }
        return Reflect.apply(draw, context, args);
      },
    });
  });
  await page.goto("./");
  const wave = page.locator(".rescue-cover .cover-wave");
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const frame = () => wave.getAttribute("data-test-frame");
  await expect(wave).toHaveCSS("opacity", "1");
  await tap("教师控制");
  const paused = await frame();
  await page.clock.runFor(1000);
  expect(await frame()).toBe(paused);
  await tap("关闭");
  await page.clock.runFor(450);
  expect(await frame()).not.toBe(paused);
  await page.clock.runFor(3200);
  const rest = await frame();
  expect(rest).toBe("1088,3264");
  await page.clock.runFor(1000);
  expect(await frame()).toBe(rest);
  await expect(wave).toHaveCSS("opacity", "0");
  await page.clock.runFor(7200);
  expect(await frame()).not.toBe(rest);
  await expect(wave).toHaveCSS("opacity", "1");
  await tap("开始救援");
  await expect(wave).toHaveCount(0);
  await expect(page.locator(".story-stage .cover-wave")).toHaveCount(1);
  await tap("返回封面");
  await expect(page.locator(".rescue-bobo")).toHaveCSS("opacity", "1");
});

test("missing wave artwork keeps the static cover usable", async ({ page }) => {
  await page.route("**/wave-frames.webp", (route) => route.abort());
  await page.goto("./");
  await expect(page.locator(".rescue-bobo")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await expect(page.getByRole("region", { name: "小布的故事" })).toBeVisible();
});

test("pilot blinks during idle and restores the original smile for reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.goto("./");
  await expect(page.locator(".pilot-antenna")).toBeVisible();
  const blinking = () =>
    page
      .locator(".pilot-eyes")
      .evaluate(
        (canvas: HTMLCanvasElement) =>
          canvas.getContext("2d")!.getImageData(42, 149, 1, 1).data[3] === 255,
      );
  expect(await blinking()).toBe(false);
  await page.clock.runFor(4570);
  expect(await blinking()).toBe(true);
  await page.clock.runFor(250);
  expect(await blinking()).toBe(false);
  await page.clock.runFor(4500);
  expect(await blinking()).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(blinking).toBe(false);
  await expect(page.locator(".pilot-antenna")).toBeHidden();
});

test("pilot greetings cool down and restart the idle countdown", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.goto("./");
  const pilot = page.getByRole("button", { name: "和小布打招呼" });
  await expect(page.locator(".pilot-antenna")).toBeVisible();
  await page.clock.runFor(3300);
  await page.touchscreen.tap(1420, 490);
  await expect(pilot).toHaveAttribute("data-action", "glow");
  const finish = () =>
    pilot.evaluate((el) =>
      el
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations === 1)
        .forEach((a) => a.finish()),
    );
  await finish();
  await expect(pilot).not.toHaveAttribute("data-action");
  await pilot.press("Enter");
  await expect(pilot).not.toHaveAttribute("data-action");
  await page.clock.runFor(17050);
  await expect(pilot).toHaveAttribute("data-action", "look");
  await finish();
  await expect(pilot).not.toHaveAttribute("data-action");
  await page.clock.runFor(20000);
  await expect(pilot).not.toHaveAttribute("data-action");
  await page.clock.runFor(3000);
  await expect(pilot).toHaveAttribute("data-action", "jump");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await expect(pilot).toHaveCount(0);
});

test("reduced motion defers the sheet and canvases until motion resumes offline", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const mark = (key: string) =>
      document.documentElement.setAttribute(key, "yes");
    const images = HTMLImageElement.prototype;
    const decode = images.decode;
    images.decode = function () {
      if (this.src.endsWith("/wave-frames.webp")) mark("data-wave-decode");
      return decode.call(this);
    };
    const canvases = HTMLCanvasElement.prototype;
    canvases.getContext = new Proxy(canvases.getContext, {
      apply(fn, canvas: HTMLCanvasElement, args) {
        if (canvas.closest(".pilot-rig")) mark("data-pilot-context");
        return Reflect.apply(fn, canvas, args);
      },
    });
  });
  await page.goto("./");
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  const root = page.locator("html");
  const still = page.locator(".rescue-bobo");
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const checkStatic = async () => {
    await expect(still).toHaveCSS("opacity", "1");
    await still.evaluate((img: HTMLImageElement) => img.decode());
    expect(await root.getAttribute("data-wave-decode")).toBeNull();
    expect(await root.getAttribute("data-pilot-context")).toBeNull();
  };
  await checkStatic();
  await tap("开始救援");
  await expect(page.locator(".story-stage")).toBeVisible();
  await checkStatic();
  await tap("教师控制");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await checkStatic();
  await tap("关闭");
  await expect(page.locator(".cover-wave")).toHaveCSS("opacity", "1");
  await expect(root).toHaveAttribute("data-wave-decode", "yes");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(still).toHaveCSS("opacity", "1");
  await expect(page.locator(".pilot-antenna")).toBeHidden();
  await tap("返回封面");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".cover-wave")).toHaveCSS("opacity", "1");
});
