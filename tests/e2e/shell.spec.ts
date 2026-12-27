import { expect, test } from "@playwright/test";

test("touch navigation and shell art work on a 16:9 stage", async ({
  page,
}, info) => {
  await page.goto("./?practice=1");
  await expect(
    page.getByRole("heading", { name: /机器人星球.*救援计划/ }),
  ).toBeVisible();
  const robot = page.getByRole("img", { name: "挥手的小布" });
  await expect(robot).toBeVisible();
  expect(
    await robot.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(390);
  await page.screenshot({ path: info.outputPath("cover.png") });
  await page.getByRole("button", { name: "开始救援" }).tap();
  await expect(page.getByRole("heading", { name: "救援准备" })).toBeFocused();
  await page.getByRole("button", { name: "返回封面" }).tap();
  await expect(page.getByRole("button", { name: "开始救援" })).toBeVisible();
});

test("production app reloads offline after the worker takes control", async ({
  page,
  context,
}) => {
  await page.goto("./?practice=1");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("img", { name: "挥手的小布" })).toBeVisible();
  await page.getByRole("button", { name: "开始救援" }).tap();
  await expect(page.getByRole("heading", { name: "救援准备" })).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const response = await fetch(
        "./assets/lossless/tiles/workspace/v5/mine/crystal.webp",
      );
      return [response.ok, response.headers.get("content-type")];
    }),
  ).toEqual([true, "image/webp"]);
});
