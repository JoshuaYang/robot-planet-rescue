import { expect, test, type Page } from "@playwright/test";

async function enter(page: Page, name: RegExp) {
  await page.goto("./?practice=1");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name }).tap();
}

test("training touch actions animate, give the blue reward once and continue to forest", async ({
  page,
}) => {
  await enter(page, /指令训练基地/);
  const robot = page.getByRole("img", { name: /^小布，第/ });
  const forward = page.getByRole("button", { name: "前进一步" });
  const board = page.getByRole("group", { name: "8列6行的二维地图" });
  const size = await board.locator(".tile").first().boundingBox();
  expect(size?.width).toBeGreaterThan(40);
  expect(Math.abs((size?.width ?? 0) - (size?.height ?? 0))).toBeLessThan(1);
  await page.getByRole("button", { name: "向左转" }).tap();
  await expect(robot).toHaveAttribute("data-x", "1");
  await expect(robot).toHaveAttribute("data-direction", "north");
  await page.getByRole("button", { name: "向右转" }).tap();
  expect(await forward.isEnabled()).toBe(true);
  await forward.tap();
  await expect(robot).toHaveClass(/walking/);
  await expect(forward).toHaveAttribute("data-active", "true");
  await expect(page.getByRole("button", { name: "向左转" })).toHaveAttribute(
    "data-active",
    "false",
  );
  await expect(page.getByText("向前走了一格")).toBeVisible();
  await expect(robot).toHaveAttribute("data-x", "2");
  await forward.tap();
  await forward.tap();
  await expect(robot).toHaveAttribute("data-x", "4");
  await expect(page.getByRole("dialog", { name: "任务完成！" })).toHaveCount(0);
  await forward.tap();
  const reward = page.getByRole("dialog", { name: "任务完成！" });
  await expect(page.getByText("找到能量宝石啦！")).toBeVisible();
  await expect(reward).toHaveCount(0);
  await expect(page.getByRole("img", { name: "已获得宝石" })).toBeAttached();
  await expect(page.locator(".robot-cheer")).toBeVisible();
  await expect(reward).toContainText("指令小达人");
  await reward.getByRole("button", { name: "跳过动画" }).tap();
  await expect(reward.getByText("跳过动画")).toHaveCount(0);
  await expect(reward.locator(".recap")).toHaveCSS("opacity", "1");
  await expect(reward).toContainText("能量宝石 1/5");
  await reward.getByRole("button", { name: "重新挑战" }).tap();
  await expect(robot).toHaveAttribute("data-x", "1");
  for (let move = 0; move < 4; move++) await forward.tap();
  await expect(reward).toContainText("能量宝石 1/5");
  await reward.getByRole("button", { name: "继续下一关" }).tap();
  await expect(page.getByRole("heading", { name: "迷宫森林" })).toBeVisible();
  await expect(page.getByLabel("能量宝石 1/5")).toBeVisible();
});

test("forest keeps a failed program and supports touch editing, stepping, and retry", async ({
  page,
}) => {
  await enter(page, /迷宫森林/);
  const add = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const list = page.getByRole("list", { name: "指令顺序" });
  const rows = list.getByRole("listitem");
  await add("前进一步");
  await add("前进一步");
  await add("前进一步");
  await add("向左转");
  await add("运行程序");
  await expect(
    page.getByText("可以直接改指令，再点「运行程序」。"),
  ).toBeVisible();
  await expect(page.locator(".robot-bump")).toBeVisible();
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(2)).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("button", { name: /上移|下移/ })).toHaveCount(0);
  await add("删除第3条指令");
  await expect(rows).toHaveCount(3);
  await add("前进一步");
  await add("前进一步");
  await add("向右转");
  await add("前进一步");
  await add("前进一步");
  await expect(
    page.getByRole("button", { name: "撤销", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "停止", exact: true }),
  ).toHaveCount(0);
  await add("单步");
  await expect(rows.first()).toHaveAttribute("aria-current", "step");
  await add("重置小布");
  await expect(rows).toHaveCount(0);
  await expect(page.getByRole("button", { name: "运行程序" })).toBeDisabled();
  for (const command of [
    "前进一步",
    "前进一步",
    "向左转",
    "前进一步",
    "前进一步",
    "向右转",
    "前进一步",
    "前进一步",
  ]) {
    await add(command);
  }
  await add("运行程序");
  await add("暂停");
  await expect(
    page.getByText("已暂停。点「单步」检查，或点「继续」运行。"),
  ).toBeVisible();
  await add("继续");
  await expect(page.getByRole("dialog")).toContainText("路线规划师", {
    timeout: 10_000,
  });
  await expect(page.getByRole("dialog")).toContainText("能量宝石 1/5");
});

test("advanced stages and workspace art are available offline", async ({
  page,
  context,
}, info) => {
  await page.goto("./?practice=1");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name: /迷宫森林/ }).tap();
  await page.getByRole("button", { name: "进阶", exact: true }).tap();
  const board = page.getByRole("group", { name: "8列6行的二维地图" });
  await expect(board.locator(".tile")).toHaveCount(48);
  await expect
    .poll(() =>
      board
        .locator(".tile")
        .evaluateAll((nodes) =>
          nodes.every(
            (element) =>
              element instanceof HTMLImageElement &&
              element.complete &&
              element.naturalWidth === 128,
          ),
        ),
    )
    .toBe(true);
  const gemWidth = (await page.locator(".gem-progress").boundingBox())?.width;
  expect((await page.locator(".editor").boundingBox())?.width).toBe(gemWidth);
  const footer = page.locator(".play-footer");
  await expect(footer.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "教师控制" })).toBeVisible();
  await expect(footer.locator(".dialogue button")).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "关卡导航" }).getByRole("button"),
  ).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: "清空", exact: true }),
  ).toHaveCount(0);
  const widths = await page
    .locator(".run-controls button")
    .evaluateAll((buttons) =>
      buttons.map((button) => button.getBoundingClientRect().width),
    );
  expect(widths[0]! / widths[1]!).toBeCloseTo(2, 1);
  expect(widths).toHaveLength(2);
  await expect(page.getByRole("button", { name: "运行程序" })).toBeDisabled();
  await expect(page.getByText(/先点左边，添加一条指令/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("forest-workspace.png") });
  await page.getByRole("button", { name: "选关" }).tap();
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  await page.getByRole("button", { name: "进阶", exact: true }).tap();
  await expect(
    page.getByRole("group", { name: "8列6行的二维地图" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "前进一步" }).tap();
  await page.getByRole("button", { name: "前进一步" }).tap();
  await expect(
    page.getByText("前面有障碍物。看看哪一步可以改？"),
  ).toBeVisible();
});

test("disabled controls ignore taps while guidance follows the program state", async ({
  page,
}) => {
  await page.clock.install();
  await enter(page, /迷宫森林/);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const pressDisabled = async (name: string) => {
    const control = button(name);
    await expect(control).toHaveJSProperty("disabled", true);
    const message = await page.locator(".dialogue p").innerText();
    await control.evaluate((el) =>
      el.addEventListener("click", () =>
        el.setAttribute("data-clicked", "true"),
      ),
    );
    const box = (await control.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(control).not.toHaveAttribute("data-clicked", "true");
    await expect(page.locator(".dialogue p")).toHaveText(message);
  };
  const run = button("运行程序");
  const gray = /rgb\(197, 211, 223\)/;
  await expect(run).toHaveCSS("background-image", gray);
  await pressDisabled("运行程序");
  await expect(page.locator(".dialogue p")).toContainText("先点左边");
  for (let i = 0; i < 3; i++) await button("向左转").tap();
  await expect(run).not.toHaveCSS("background-image", gray);
  await button("运行程序").tap();
  await pressDisabled("向右转");
  await expect(page.locator(".dialogue p")).toContainText("点「暂停」");
  await button("暂停").tap();
  await pressDisabled("向右转");
  await expect(page.locator(".dialogue p")).toContainText("已暂停。点「单步」");
  await button("继续").tap();
  await page.clock.runFor(2500);
  await pressDisabled("单步");
  await expect(page.locator(".dialogue p")).toContainText(
    "点「重置小布」会清空指令",
  );
  await enter(page, /程序维修站/);
  await button("运行程序").tap();
  await page.clock.runFor(4000);
  await pressDisabled("单步");
  await expect(page.locator(".dialogue p")).toContainText("恢复最初出错的程序");
});
