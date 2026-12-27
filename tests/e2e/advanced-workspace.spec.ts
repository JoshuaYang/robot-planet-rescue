import { expect, test, type Page } from "@playwright/test";

async function openLevel(page: Page, name: RegExp) {
  await page.goto("./?practice=1");
  await page.getByRole("button", { name: "开始救援" }).tap();
  await page.getByRole("button", { name }).tap();
}
const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();

test("mine can assemble a repeat by touch, step into it, and earn a yellow gem", async ({
  page,
}, info) => {
  await openLevel(page, /能量矿洞/);
  await expect(page.getByLabel("第1条重复次数")).toHaveText("1");
  await tap(page, "增加重复次数");
  await tap(page, "增加重复次数");
  await expect(page.getByLabel("第1条重复次数")).toHaveText("3");
  await tap(page, "前进一步");
  await tap(page, "前进一步");
  await tap(page, "挖矿");
  await tap(page, "单步");
  await tap(page, "单步");
  await expect(
    page.getByRole("status").filter({ hasText: "循环第 1/3 次" }),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: "内部指令" }).getByRole("listitem").first(),
  ).toHaveAttribute("aria-current", "step");
  await expect(
    page.locator(".repeat-program [data-active-parent] .step-light"),
  ).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("mine-step.png") });
  await tap(page, "继续");
  await expect(page.getByRole("dialog").getByText("循环小高手")).toBeVisible({
    timeout: 10000,
  });
  await expect(
    page.getByRole("dialog").getByText("能量宝石 1/5"),
  ).toBeVisible();
  await expect(page.locator('img[alt="已挖矿石"]')).toHaveCount(3);
  await tap(page, "继续下一关");
  await expect(page.getByRole("heading", { name: "智能关卡" })).toBeVisible();
});

test("offline smart gate waits on red and opens on green with the same program", async ({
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
  await tap(page, "开始救援");
  await page.getByRole("button", { name: /智能关卡/ }).tap();
  await expect(page.getByRole("img", { name: "智能门关闭" })).toBeVisible();
  await tap(page, "前进一步");
  await tap(page, "前进一步");
  await expect(page.getByRole("button", { name: "等待" })).toHaveCount(0);
  await tap(page, "运行程序");
  await expect(
    page.getByText("红灯的程序执行完了，小布停在这里。"),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: /小布，第/ })).toHaveAttribute(
    "data-x",
    "2",
  );
  await expect(page.locator(".editor .execution-trace")).toHaveCount(0);
  const branches = page.locator(".branch-summary span");
  await expect(branches).toHaveText(["如果红灯 · 2 条", "如果绿灯 · 0 条"]);
  await expect(branches.first()).toHaveAttribute("aria-current", "true");
  await expect(branches.first()).toHaveAttribute("data-executing", "true");
  await tap(page, "绿灯");
  await expect(branches.last()).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".branch-summary [data-executing]")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "绿灯的程序" })).toBeVisible();
  await expect(page.getByRole("list", { name: "内部指令" })).toHaveCount(0);
  for (let i = 0; i < 6; i++) await tap(page, "前进一步");
  await tap(page, "红灯");
  await expect(
    page.getByRole("list", { name: "内部指令" }).getByRole("listitem"),
  ).toHaveCount(2);
  await tap(page, "绿灯");
  await expect(page.getByRole("img", { name: "智能门开启" })).toBeVisible();
  await expect(page.getByRole("img", { name: "绿灯 · 行" })).toBeVisible();
  await expect(
    page.getByRole("list", { name: "内部指令" }).getByRole("listitem"),
  ).toHaveCount(6);
  const gate = page.getByRole("img", { name: "智能门开启" });
  await expect(gate).toHaveAttribute("src", /door-open\.webp$/);
  await expect(page.getByRole("img", { name: "智能门关闭" })).toHaveCount(0);
  await gate.evaluate((image: HTMLImageElement) => image.decode());
  await page.screenshot({ path: info.outputPath("checkpoint-green.png") });
  await tap(page, "运行程序");
  await expect(page.getByRole("dialog").getByText("智能判断家")).toBeVisible({
    timeout: 10000,
  });
  await expect(
    page.getByRole("dialog").getByText("能量宝石 1/5"),
  ).toBeVisible();
});

test("workshop identifies the bad step, replaces a turn and displays a repaired machine", async ({
  page,
}, info) => {
  await openLevel(page, /程序维修站/);
  await expect(page.getByRole("img", { name: "机器故障" })).toBeVisible();
  await tap(page, "运行程序");
  const rows = page
    .getByRole("list", { name: "指令顺序" })
    .getByRole("listitem");
  await expect(rows.nth(3)).toHaveAttribute("aria-current", "step");
  await expect(page.locator("[data-warning] .step-light")).toHaveCount(1);
  await expect(
    page.getByText("黄色这一步走不通。刚才转弯后，我朝哪边？"),
  ).toBeVisible();
  await expect(rows).toHaveCount(4);
  await tap(page, "删除第4条指令");
  await expect(page.locator(".dialogue p")).toContainText("新指令会加在最后");
  await tap(page, "删除第3条指令");
  await tap(page, "向右转");
  await tap(page, "前进一步");
  await tap(page, "重置小布");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(2)).toContainText("向左转");
  await tap(page, "删除第4条指令");
  await tap(page, "删除第3条指令");
  await tap(page, "向右转");
  await tap(page, "前进一步");
  await tap(page, "运行程序");
  await expect(page.getByRole("dialog").getByText("程序维修师")).toBeVisible({
    timeout: 10000,
  });
  await expect(
    page.getByRole("dialog").getByText("能量宝石 1/5"),
  ).toBeVisible();
  await expect(page.locator('img[alt="机器已修复"]')).toBeVisible();
  await page.screenshot({ path: info.outputPath("workshop-fixed.png") });
  await tap(page, "重新挑战");
  await expect(page.getByRole("img", { name: "机器故障" })).toBeVisible();
  await expect(rows.nth(2)).toContainText("向右转");
  await tap(page, "运行程序");
  await page.getByRole("button", { name: "进阶", exact: true }).tap();
  await expect(page.getByRole("img", { name: /小布，第/ })).toHaveAttribute(
    "data-x",
    "1",
  );
  await expect(rows).toHaveCount(7);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("mine distinguishes a finished group from an unmined tile and explains reset", async ({
  page,
}) => {
  await page.clock.install();
  await openLevel(page, /能量矿洞/);
  const text = page.locator(".dialogue p");
  const forward = () => tap(page, "前进一步");
  await forward();
  await forward();
  await tap(page, "挖矿");
  await tap(page, "运行程序");
  await page.clock.runFor(3000);
  await expect(text).toContainText("1/3。这组动作跑完了，还要重复吗");
  await tap(page, "增加重复次数");
  await expect(text).toContainText("重复次数变回 1");
  await tap(page, "重置小布");
  await expect(page.getByLabel("第1条重复次数")).toHaveText("1");
  await forward();
  await forward();
  await forward();
  await tap(page, "运行程序");
  await page.clock.runFor(3000);
  await expect(text).toContainText("脚下还有矿石");
  await expect(text).toContainText("新指令加在最后");
  await expect(
    page.locator('.repeat-body [aria-current="step"]'),
  ).toContainText("3.");
});

test("empty red branch waits and reset covers both branches", async ({
  page,
}) => {
  await openLevel(page, /智能关卡/);
  const text = page.locator(".dialogue p");
  await tap(page, "运行程序");
  await expect(text).toContainText("红灯这边没有指令，所以我停在原地");
  await tap(page, "前进一步");
  await tap(page, "绿灯");
  await expect(text).toContainText("绿灯这边还没有指令");
  await expect(text).toContainText("清空红灯和绿灯两边的指令");
  await tap(page, "前进一步");
  await tap(page, "重置小布");
  await expect(page.locator(".branch-summary span")).toHaveText([
    "如果红灯 · 0 条",
    "如果绿灯 · 0 条",
  ]);
  await expect(text).not.toContainText("清空");
});

test("workshop only refers to a turn when one preceded the collision", async ({
  page,
}) => {
  await page.clock.install();
  await openLevel(page, /程序维修站/);
  await tap(page, "删除第3条指令");
  await tap(page, "运行程序");
  await page.clock.runFor(3000);
  await expect(page.locator(".dialogue p")).toContainText(
    "看看前面哪一步可以改",
  );
  await expect(page.locator(".dialogue p")).not.toContainText("刚才转弯");
});
