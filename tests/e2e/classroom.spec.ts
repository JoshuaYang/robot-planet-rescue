import { toggleAnimations } from "./animation-setting";
import { expect, test } from "@playwright/test";

test("opens the story manually, unlocks the map through play, and restores progress offline", async ({
  page,
  context,
}, info) => {
  await page.goto("./");
  await page.getByRole("button", { name: "开始救援" }).tap();
  const story = page.getByRole("region", { name: "小布的故事" });
  await expect(story).toContainText("大家好！");
  await page.getByRole("button", { name: "继续", exact: true }).tap();
  await expect(story).toContainText("飞船出了故障");
  await page.getByRole("button", { name: "返回", exact: true }).tap();
  await expect(story).toContainText("大家好！");
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "继续", exact: true }).tap();
  await page.screenshot({ path: info.outputPath("story.png") });
  await page.getByRole("button", { name: "开始", exact: true }).tap();
  await expect(
    page.getByRole("heading", { name: "星球任务地图" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /迷宫森林/ })).toBeDisabled();
  await expect(page.getByText("救援飞船基地")).toBeVisible();
  await page
    .locator(".mission-stage img")
    .evaluateAll((images) =>
      Promise.all(
        images.map((element) => (element as HTMLImageElement).decode()),
      ),
    );
  await page.screenshot({ path: info.outputPath("map.png") });
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  for (let i = 0; i < 4; i++)
    await page.getByRole("button", { name: "前进一步" }).tap();
  await page.getByRole("button", { name: "继续救援" }).tap();
  await expect(
    page.getByRole("button", { name: /指令训练基地.*已完成/ }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /迷宫森林/ })).toBeEnabled();
  await expect(page.getByText("能量宝石 1/5")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("能量宝石 1/5")).toBeVisible();
  await page.getByRole("button", { name: /迷宫森林/ }).tap();
  await expect(page.getByRole("heading", { name: "迷宫森林" })).toBeVisible();
});

test("can skip the story without unlocking or awarding any mission", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name: "跳过故事" }).tap();
  await expect(page.getByText("能量宝石 0/5")).toBeVisible();
  await expect(page.getByRole("button", { name: /程序维修站/ })).toBeDisabled();
});

test("map hover keeps the gem above the single mission label", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name: "跳过故事" }).tap();
  const node = page.locator(".planet-stop.training");
  await expect(page.locator(".stop-title > .stop-action")).toHaveCount(6);
  await toggleAnimations(page);
  const bounds = async () =>
    node.evaluate((el) => {
      const gem = el.querySelector(".planet-gem")!.getBoundingClientRect();
      const title = el.querySelector(".stop-title")!.getBoundingClientRect();
      return [gem.bottom, title.top];
    });
  const before = await bounds();
  expect(before[0]!).toBeLessThan(before[1]!);
  await node.hover();
  expect(await bounds()).toEqual(before);
  if (process.env.MISSION_CAPTURE)
    await page.screenshot({
      path: "design/review/mission-map-v2/hover.png",
      animations: "disabled",
    });
});
