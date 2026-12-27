import { expect, test, type Page } from "@playwright/test";

const saved = (page: Page) =>
  page.evaluate(() =>
    JSON.parse(
      localStorage.getItem("robot-rescue:classroom:v2:" + location.pathname) ??
        "null",
    ),
  );
const start = (page: Page) =>
  page.getByRole("button", { name: "开始救援" }).click();

test("a stale tab cannot replace a newer classroom", async ({
  page,
  context,
}) => {
  const old = await context.newPage();
  await old.goto("./");
  await page.goto("./");
  await start(page);
  await expect(old.getByRole("alert")).toContainText("另一页面");
  await page.getByRole("button", { name: "继续", exact: true }).click();
  await expect.poll(async () => (await saved(page))?.story).toBe(1);
  await start(old);
  await expect(old.getByText(/大家好！/)).toBeVisible();
  expect((await saved(old)).story).toBe(1);
  await old.getByRole("button", { name: /载入最新进度/ }).click();
  await expect(old.getByRole("alert")).toHaveCount(0);
  await expect(old.getByText(/大家好！/)).toHaveCount(0);
});

test("failed saves can retry with the in-memory progress", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k.startsWith("robot-rescue:classroom"))
        throw new DOMException("full", "QuotaExceededError");
      original.call(this, k, v);
    };
    window.addEventListener("restore-storage", () => {
      Storage.prototype.setItem = original;
    });
  });
  await start(page);
  await expect(page.getByRole("alert")).toContainText("进度未保存");
  await page.evaluate(() => window.dispatchEvent(new Event("restore-storage")));
  await page.getByText("重试保存").click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(/大家好！/)).toBeVisible();
});

test("the final allowed instruction survives reload and remains removable", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() =>
    localStorage.setItem(
      "robot-rescue:classroom:v2:" + location.pathname,
      JSON.stringify({
        version: 2,
        scene: "workspace",
        active: "forest",
        drafts: {
          "forest:basic": { program: Array(499).fill({ kind: "forward" }) },
        },
      }),
    ),
  );
  await page.reload();
  const add = page.getByRole("button", { name: "向左转", exact: true });
  await add.click();
  await expect(add).toBeDisabled();
  await expect
    .poll(async () => (await saved(page)).drafts["forest:basic"].program.length)
    .toBe(500);
  await page.reload();
  await expect(add).toBeDisabled();
  await page.getByRole("button", { name: "删除第500条指令" }).click();
  await expect(add).toBeEnabled();
});

test("a missing offline resource is detected and repaired", async ({
  page,
}) => {
  await page.goto("./?teacher=true");
  await expect(page.getByText("离线已就绪")).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const name = (await caches.keys()).find((k) =>
        k.startsWith("robot-rescue:"),
      )!;
      const cache = await caches.open(name);
      return [
        !!(await cache.match("./assets/review.html")),
        await cache.delete("./assets/lossless/tiles/forest/v1.2/grass-f.webp"),
      ];
    }),
  ).toEqual([false, true]);
  await page.reload();
  await expect(page.getByText("离线未就绪")).toBeVisible();
  await page.getByText("重试", { exact: true }).click();
  await expect(page.getByText("离线已就绪")).toBeVisible();
});
