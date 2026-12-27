import { test, expect } from "@playwright/test";
test("four offline story scenes stay synchronized during touch navigation", async ({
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
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const background = () =>
    page.locator(".cover-sky").evaluate((img: HTMLImageElement) => ({
      src: img.currentSrc,
      bounds: img.getBoundingClientRect().toJSON(),
      mask: getComputedStyle(img).maskImage,
    }));
  const cover = await background();
  await tap("开始救援");
  await tap("返回封面");
  await tap("开始救援");
  const stage = page.locator(".story-stage");
  await expect(
    stage.getByRole("button", { name: "返回", exact: true }),
  ).toHaveCount(0);
  const layout = () =>
    stage
      .locator("section, .face, strong, .gold")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
  let initial: Awaited<ReturnType<typeof layout>> | undefined;
  let previous;
  for (let step = 1; step <= 4; step++) {
    if (step > 1) await tap("继续");
    if (step === 2) {
      await tap("返回");
      await expect(stage.locator(".fault")).toHaveCount(0);
      await tap("继续");
    }
    await expect(stage).toHaveAttribute("data-slide", String(step - 1));
    await expect(stage.locator("ol")).toHaveCount(0);
    await expect(stage.locator(".fault")).toHaveCount(step === 2 ? 1 : 0);
    await expect(stage.locator(".pose:visible")).toHaveCount(1);
    await stage
      .locator("img")
      .evaluateAll((nodes) =>
        Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())),
      );
    await page.evaluate(() => document.fonts.ready);
    await tap("教师控制");
    const panel = page.getByRole("dialog", { name: "教师控制面板" });
    await expect(panel).toBeVisible();
    if (step === 2) {
      await tap("重置整堂课");
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await page.touchscreen.tap(5, 5);
      await expect(page.getByRole("alertdialog")).toHaveCount(0);
      await expect(panel).toBeVisible();
    }
    if (step === 1) await page.mouse.click(5, 5);
    else await page.touchscreen.tap(5, 5);
    await expect(panel).toHaveCount(0);
    await expect(stage).toHaveAttribute("data-slide", String(step - 1));
    await expect(stage.locator(".story-actions button:active")).toHaveCount(0);
    const pose = stage.locator(".pose:visible");
    if (step === 1) {
      await expect(pose).toHaveJSProperty("naturalWidth", 1254);
      await expect(pose).toHaveJSProperty("naturalHeight", 1254);
    }
    await expect(stage.locator(".story-gems img")).toHaveCount(
      step === 3 ? 5 : 0,
    );
    await expect(
      stage.getByRole("button", { name: "和小布打招呼" }),
    ).toHaveCount(0);
    // Measure resting bounds after the shared press feedback has finished.
    await stage.locator(".gold").evaluate(async (button) => {
      await Promise.allSettled(button.getAnimations().map((a) => a.finished));
    });
    expect(await background()).toEqual(cover);
    const current = await layout();
    initial ??= current;
    expect(current).toEqual(initial);
    const face = stage.locator(".face");
    await expect(face).toHaveCSS("object-fit", "contain");
    expect(
      await face.evaluate((img: HTMLImageElement) => [
        img.naturalWidth,
        img.naturalHeight,
      ]),
    ).toEqual([424, 376]);
    if (step > 1) {
      const back = await stage
        .getByRole("button", { name: "返回", exact: true })
        .boundingBox();
      const next = await stage.locator(".story-actions .gold").boundingBox();
      expect(back!.width).toBe(next!.width);
      previous ??= back;
      expect(back).toEqual(previous);
    }
    if (process.env.STORY_CAPTURE)
      await page.screenshot({
        path: `design/review/story-clarity/act-${step}.png`,
        animations: "disabled",
      });
  }
  const story = (await stage.locator(".course-dialogue").boundingBox())!;
  await tap("开始");
  await expect(
    page.getByRole("heading", { name: "星球任务地图" }),
  ).toBeVisible();
  const map = (await page
    .locator(".mission-stage .play-footer")
    .boundingBox())!;
  expect(story.width).toBeCloseTo(map.width, 1);
  expect(story.y).toBeCloseTo(map.y, 1);
  expect(story.height).toBeCloseTo(map.height, 1);
});
