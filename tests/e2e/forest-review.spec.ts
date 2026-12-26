import { test, expect } from "@playwright/test";
test("forest V1.1", async ({ page }, info) => {
  test.setTimeout(90000);
  const tap = async (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).tap();
  await page.goto("./");
  await tap("开始救援");
  await tap("跳过故事");
  await tap(/指令训练基地/);
  for (let i = 0; i < 3; i++) await tap("前进一步");
  await tap("继续救援");
  await tap(/迷宫森林/);
  const shot = async (name: string) => {
    await page.waitForTimeout(360);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (i) => i.decode()));
    });
    await page.screenshot({
      path: process.env.CAPTURE_FOREST
        ? "design/review/forest-v1.1/" + name + ".png"
        : info.outputPath(name + ".png"),
    });
  };
  await page.setViewportSize({ width: 1920, height: 1080 });
  await shot("01-basic");
  const assets = await page
    .locator(".tile")
    .evaluateAll((nodes) => nodes.map((el) => el.getAttribute("src")));
  expect(assets).toHaveLength(48);
  expect(assets.every((path) => path?.includes("/forest/v1.2/"))).toBe(true);
  await tap("前进一步");
  await tap("向左转");
  const names = page.locator(".instruction-name");
  await names.first().tap();
  await names.nth(1).tap();
  await expect(page.locator(".instruction-row").first()).toContainText(
    "前进一步",
  );
  await tap("删除第2条指令");
  await expect(page.locator(".instruction-row")).toHaveCount(1);
  await tap("重置小布");
  const add = async (sequence: string) => {
    for (const cmd of sequence)
      await tap(cmd === "F" ? "前进一步" : cmd === "L" ? "向左转" : "向右转");
  };
  await add("FFLF");
  await shot("02a-four");
  const cardSize = () => page.locator(".instruction-row").first().boundingBox();
  const initialSize = await cardSize();
  for (const name of [
    "运行程序",
    "单步",
    "删除第2条指令",
    "基础",
    "进阶",
    "重置小布",
    "前进一步",
  ]) {
    const control = page.getByRole("button", { name, exact: true });
    const paint = () =>
      control.evaluate((el) => {
        const css = getComputedStyle(el);
        return [css.backgroundImage, css.color];
      });
    const before = await paint();
    await control.hover();
    if (name.includes("删除")) {
      await expect(control).toHaveCSS("background-image", /radial-gradient/);
    } else {
      expect(await paint()).toEqual(before);
    }
  }
  await page.mouse.move(0, 0);
  await add("FRFF");
  await shot("02-program");
  const list = page.locator(".program-list");
  expect((await cardSize())?.height).toEqual(initialSize?.height);
  expect((await cardSize())?.width).toEqual(initialSize?.width);
  expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await expect(page.locator(".instruction-row")).toHaveCount(8);
  await tap("运行程序");
  await expect(
    page.locator('.instruction-list li[aria-current="step"]').nth(0),
  ).toBeVisible();
  await page.waitForTimeout(960);
  await shot("03-running");
  await tap("暂停");
  await expect(
    page.getByRole("button", { name: "继续", exact: true }),
  ).toBeVisible();
  await tap("重置小布");
  await add("FFF");
  await tap("运行程序");
  await expect(page.locator(".robot-bump")).toBeVisible();
  await shot("04-blocked");
  await tap("进阶");
  await shot("05-advanced");
  await add("FFLFFRFFFRFFLFF");
  await tap("运行程序");
  await expect(page.getByRole("dialog")).toContainText("路线规划师", {
    timeout: 15000,
  });
  await tap("重新挑战");
  await tap("教师控制");
  await shot("06-teacher");
  await tap("关闭");
  await tap("基础");
  expect(
    await page
      .locator(".tile")
      .evaluateAll((nodes) => nodes.map((el) => el.getAttribute("src"))),
  ).toEqual(assets);
});
