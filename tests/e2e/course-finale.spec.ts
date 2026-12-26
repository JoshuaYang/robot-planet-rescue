import { mapSnapshot } from "./mission-snapshot";
import { expect, test, type Page } from "@playwright/test";

const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();
const forward = "前进一步";
const left = "向左转";
const right = "向右转";

async function equipAll(page: Page) {
  for (const name of ["指令", "顺序", "循环", "判断", "调试"]) {
    const slot = page.getByRole("button", {
      name: new RegExp(`${name}能源 装入宝石`),
    });
    await slot.tap();
    await expect(
      page.getByRole("button", { name: new RegExp(`${name}能源 已装入`) }),
    ).toBeDisabled();
  }
}

test("finishes all five real missions and the full classroom finale", async ({
  page,
}, info) => {
  test.setTimeout(60_000);
  await page.clock.install();
  await page.goto("./");
  await tap(page, "开始救援");
  await tap(page, "跳过故事");
  await mapSnapshot(page, "0");
  const missions = [
    "指令训练基地",
    "迷宫森林",
    "能量矿洞",
    "智能关卡",
    "程序维修站",
  ];
  for (let i = 0; i < missions.length; i++) {
    await page.getByRole("button", { name: new RegExp(missions[i]!) }).tap();
    if (i === 0) {
      for (let j = 0; j < 3; j++) {
        await tap(page, forward);
        await page.clock.runFor(350);
      }
    } else {
      if (i === 1)
        for (const command of [
          forward,
          forward,
          left,
          forward,
          forward,
          right,
          forward,
          forward,
        ])
          await tap(page, command);
      if (i === 2) {
        await tap(page, "增加重复次数");
        await tap(page, "增加重复次数");
        for (const command of [forward, forward, "挖矿"])
          await tap(page, command);
      }
      if (i === 3) {
        await tap(page, "绿灯");
        for (let step = 0; step < 6; step++) await tap(page, forward);
      }
      if (i === 4) {
        await tap(page, "删除第4条指令");
        await tap(page, "删除第3条指令");
        await tap(page, "向右转");
        await tap(page, forward);
      }
      await tap(page, "运行程序");
      await page.clock.runFor(6000);
    }
    await page.clock.runFor(1200);
    const reward = page.getByRole("dialog");
    await expect(
      reward.getByRole("heading", { name: "任务完成！" }),
    ).toBeVisible();
    await expect(
      reward.getByRole("heading", { name: new RegExp(`能量宝石 ${i + 1}/5`) }),
    ).toBeVisible();
    if (i === 0) await tap(page, "跳过动画");
    await tap(page, "继续救援");
    await expect(
      page.getByText(`能量宝石 ${i + 1}/5`, { exact: true }),
    ).toBeVisible();
    await mapSnapshot(page, String(i + 1));
  }
  await expect(
    page.getByRole("button", { name: "进入飞船基地" }),
  ).toBeEnabled();
  await tap(page, "进入飞船基地");
  await expect(
    page.getByRole("button", { name: "启动救援飞船" }),
  ).toBeDisabled();
  await equipAll(page);
  await expect(
    page.getByRole("progressbar", { name: "飞船能源" }),
  ).toHaveAttribute("value", "100");
  await page.screenshot({ path: info.outputPath("energy-ready.png") });
  await tap(page, "启动救援飞船");
  await expect(page.locator(".launch-countdown")).toHaveText("3");
  await page.clock.runFor(3100);
  await expect(page.locator(".ship-flame")).toHaveCount(2);
  await page.clock.runFor(1900);
  await expect(
    page.getByRole("heading", { name: "机器人星球救援成功！" }),
  ).toBeVisible();
  await expect(page.getByText("已完成", { exact: true })).toHaveCount(5);
  await page.screenshot({ path: info.outputPath("celebration.png") });
  await tap(page, "结束课程");
  await expect(page.getByText(/课程已结束/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/课程已结束/)).toBeVisible();
});

test("demo scenes work offline, allow skips, and leave classroom records untouched", async ({
  page,
  context,
}) => {
  await page.goto("./?demo=reward");
  await expect(page.getByRole("dialog")).toBeVisible();
  await tap(page, "跳过动画");
  await expect(page.getByRole("dialog")).toHaveClass(/skip-reward-motion/);
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.goto("./?demo=launch");
  await equipAll(page);
  await tap(page, "启动救援飞船");
  await tap(page, "跳过发射动画");
  await expect(
    page.getByRole("heading", { name: "机器人星球救援成功！" }),
  ).toBeVisible();
  await page.goto("./?demo=celebration");
  await expect(
    page.getByRole("img", { name: "集体救援荣誉勋章" }),
  ).toBeVisible();
  await page.goto("./");
  await expect(page.getByRole("button", { name: "继续上次救援" })).toHaveCount(
    0,
  );
});
