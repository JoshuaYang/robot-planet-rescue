import { toggleAnimations } from "./animation-setting";
import { expect, test } from "@playwright/test";

test("cover motion pauses for the teacher and respects reduced motion across scenes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const trail = page.locator(".sky-trail");
  const lamp = page.locator(".ship-led").first();
  await expect(lamp).toHaveCSS("animation-name", "led-pulse");
  const first = await trail.elementHandle();
  await trail.evaluate((el) => el.getAnimations()[0]!.finish());
  await expect.poll(() => first.evaluate((el) => el.isConnected)).toBe(false);
  const pilot = page.locator(".pilot-rig");
  await expect(pilot).toHaveCSS("animation-name", "cover-hover");
  await page.getByRole("button", { name: "教师控制" }).tap();
  await expect(pilot).toHaveCSS("animation-play-state", "paused");
  await expect(trail).toHaveCSS("animation-play-state", "paused");
  await expect(lamp).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "关闭", exact: true }).tap();
  await expect(pilot).toHaveCSS("animation-play-state", "running");
  await toggleAnimations(page);
  await expect(pilot).toHaveCSS("animation-name", "none");
  await expect(trail).toBeHidden();
  await expect(lamp).toBeHidden();
  await expect(page.locator(".rescue-bobo")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await expect(page.locator(".pose:visible")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.goto("./?demo=launch");
  await expect(page.locator(".pilot img")).toHaveCSS("animation-name", "none");
  await page.goto("./?demo=celebration");
  await expect(page.locator(".sky-burst").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".display-medal").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("board decorations stop during execution and respect reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?practice=1");
  const tap = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await tap("开始救援");
  await tap(/迷宫森林/);
  const gem = page.locator(".board .gem-piece img");
  await expect(gem).toHaveCSS("animation-name", /goal-hover/);
  for (const command of ["前进一步", "前进一步", "向左转", "前进一步"])
    await tap(command);
  await tap("运行程序");
  await expect(page.locator(".walking .robot-sprite")).toHaveCSS(
    "animation-name",
    /stride, footfall/,
  );
  await expect(gem).toHaveCSS("animation-name", "none");
  expect(
    await page
      .locator(".board")
      .evaluate((el) =>
        el
          .getAnimations({ subtree: true })
          .some((a) => (a as CSSAnimation).animationName?.includes("firefly")),
      ),
  ).toBe(false);
  await toggleAnimations(page);
  await tap("重置小布");
  await expect(gem).toHaveCSS("animation-name", "none");
  await page.goto("./?demo=reward");
  await expect(page.locator(".award .skip")).toHaveCount(0);
  await expect(page.locator(".reward-rays")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("reward navigation is immediate and the newly earned map gem lights once", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const tap = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await tap("开始救援");
  await tap("跳过故事");
  await tap(/指令训练基地/);
  for (let i = 0; i < 4; i++) await tap("前进一步");
  const reward = page.getByRole("dialog", { name: "任务完成！" });
  await expect(reward).toHaveClass(/playing/);
  await expect(reward.getByText("跳过动画")).toHaveCount(0);
  await expect(reward.locator(".choices button")).toHaveCount(3);
  await tap("继续救援");
  const earned = page.locator(".planet-gem.earned");
  await expect(earned).toHaveCSS("animation-name", /map-arrival/);
  const next = page.locator(".forest .stop-title");
  await expect(next).toHaveCSS("animation-name", "unlock-pop");
  await expect(page.locator(".open .unlock-trail")).toHaveCount(1);
  await tap(/迷宫森林/);
  await tap("任务地图");
  await expect(next).toHaveCSS("animation-name", "none");
  await expect(page.locator(".unlock-trail")).toHaveCount(0);
  await expect(earned).toHaveCSS("animation-name", "map-shimmer");
});

test("teacher dialogs enter without blocking confirmation focus or Escape", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?teacher=true");
  const panel = page.locator(".teacher-panel");
  await expect(panel).toHaveCSS("animation-name", "panel-in");
  const reset = panel.getByRole("button", { name: "重置整堂课" });
  await reset.tap();
  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toHaveCSS("animation-name", "panel-in");
  await expect(confirm.getByRole("button", { name: "取消" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(reset).toBeFocused();
  await toggleAnimations(page);
  await expect(panel).toHaveCSS("animation-name", "none");
  await reset.tap();
  await expect(confirm).toHaveCSS("animation-name", "none");
});

test("rapid edits keep repeat controls and delete targets fixed", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?practice=1");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name: /能量矿洞/ }).tap();
  const header = page.locator(".compound-controls");
  const before = await header.boundingBox();
  const add = page.getByRole("button", { name: "前进一步" });
  const buttons = page.locator(".repeat-body .danger-action");
  for (let i = 0; i < 3; i++) await add.tap();
  const first = buttons.first();
  const position = await first.boundingBox();
  await first.tap();
  await expect(buttons).toHaveCount(2);
  expect(await first.boundingBox()).toEqual(position);
  await first.tap();
  await expect(buttons).toHaveCount(1);
  expect(await header.boundingBox()).toEqual(before);
  await toggleAnimations(page);
  await add.tap();
  await expect(buttons).toHaveCount(2);
  expect(
    await page
      .locator(".instruction-name")
      .last()
      .evaluate((el) => el.getAnimations().length),
  ).toBe(0);
});

test("map effects pause with the teacher and hide for reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name: "跳过故事" }).tap();
  const layers = page.locator(".mission-stage .island-motion");
  await expect(layers).toHaveCount(5);
  for (const layer of await layers.all()) {
    await expect(layer).toHaveCSS("pointer-events", "none");
    expect(
      await layer.evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBeGreaterThan(0);
  }
  const gear = layers.locator(".gear");
  const sky = page.locator(".map-space");
  const ship = page.locator(".parked-ship .ship-lights");
  await expect(sky).toBeVisible();
  await expect(sky.locator(".sky-trail")).toHaveCount(2);
  await expect(ship).toBeVisible();
  await page.getByRole("button", { name: "教师控制" }).tap();
  for (const part of [
    gear,
    sky.locator("svg"),
    sky.locator(".sky-trail").first(),
    ship.locator("i").first(),
  ]) {
    await expect(part).toHaveCSS("animation-play-state", "paused");
  }
  await page.getByRole("button", { name: "关闭", exact: true }).tap();
  await expect(gear).toHaveCSS("animation-play-state", "running");
  await toggleAnimations(page);
  await expect(sky).toBeHidden();
  await expect(ship).toBeHidden();
  await expect(page.locator(".island-motion:visible")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /迷宫森林/ })).toBeDisabled();
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  await expect(layers).toHaveCount(0);
});

test("training pilot keeps instant headings, resets after impact and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?practice=1");
  const tap = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await tap("开始救援");
  await tap(/指令训练基地/);
  const pilot = page.locator(".robot-piece");
  const pose = pilot.locator(".robot-pose");
  const eyes = pilot.locator(".robot-eyes");
  await expect(eyes).toHaveCSS("animation-name", /blink-mask/);
  await tap("向左转");
  await expect(pose).toHaveAttribute("data-turn", "left");
  await expect(eyes).toHaveCount(0);
  await tap("向左转");
  await expect(pilot).toHaveAttribute("data-direction", "west");
  await tap("前进一步");
  await expect(page.locator(".walking .robot-sprite")).toHaveCSS(
    "animation-name",
    /footfall/,
  );
  await tap("前进一步");
  await expect(pilot.locator(".robot-bump")).toHaveCSS(
    "animation-name",
    /stumble/,
  );
  await tap("重置小布");
  await expect(pilot).toHaveAttribute("data-direction", "east");
  await expect(pose).not.toHaveAttribute("data-turn");
  await toggleAnimations(page);
  await tap("向右转");
  await expect(pose).toHaveCSS("animation-name", "none");
  await expect(eyes).toBeHidden();
  await expect(pilot).toHaveAttribute("data-direction", "south");
});

test("reward reflections follow the two silhouettes and settle on reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?demo=reward");
  for (const selector of [".prize-slot", ".medal-slot"]) {
    const layer = page.locator(selector);
    const image = await layer.locator("img").getAttribute("src");
    const reflection = await layer.evaluate((el) => {
      const style = getComputedStyle(el, "::after");
      return { mask: style.maskImage, name: style.animationName };
    });
    expect(reflection.mask).toContain(image);
    expect(reflection.name).toContain("reward-glint");
  }
  await toggleAnimations(page);
  await expect(page.locator(".award .skip")).toHaveCount(0);
  await expect(page.locator(".recap")).toHaveCSS("opacity", "1");
  await expect
    .poll(() =>
      page
        .locator(".award .panel")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
});

test("classroom animations default on despite OS settings and remember the teacher choice", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const pilot = page.locator(".pilot-rig");
  await expect(pilot).toHaveCSS("animation-name", "cover-hover");
  await expect(page.locator(".cover-wave")).toHaveCSS("opacity", "1");
  await toggleAnimations(page);
  await page.reload();
  await expect(pilot).toHaveCSS("animation-name", "none");
  await toggleAnimations(page);
  await expect(pilot).toHaveCSS("animation-name", "cover-hover");
});
