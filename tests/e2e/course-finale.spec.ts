import { startWithoutAnimations } from "./animation-setting";
import { levels, levelOrder } from "../../src/levels/catalog";
import { mapSnapshot } from "./mission-snapshot";
import { expect, test, type Page } from "@playwright/test";

const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();
const forward = "前进一步";
const left = "向左转";
const right = "向右转";

async function equipAll(page: Page) {
  await tap(page, "装入能量宝石");
  await expect(
    page.getByRole("button", { name: "启动飞船", exact: true }),
  ).toBeVisible({ timeout: 8000 });
  await expect(page.locator(".ship-energy-gem")).toHaveCount(5);
}

test("finishes all five real missions and the full classroom finale", async ({
  page,
}, info) => {
  test.setTimeout(60_000);
  await page.clock.install();
  await page.goto("./");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await page.context().setOffline(true);
  await page.reload();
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
      for (let j = 0; j < 4; j++) {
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
    const level = levels[levelOrder[i]!].basic;
    await expect(reward.getByText(`能量宝石 ${i + 1}/5`)).toBeVisible();
    await expect(reward.getByText(level.badgeName)).toBeVisible();
    await expect(reward.locator(".recap")).toHaveText(level.recap);
    await expect(reward.locator(".map-gems img:not(.missing)")).toHaveCount(
      i + 1,
    );
    await reward
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(
          images.map((image) => (image as HTMLImageElement).decode()),
        ),
      );
    await expect(reward.getByText("跳过动画")).toHaveCount(0);
    await expect(reward.locator(".cheer img")).toHaveJSProperty(
      "naturalWidth",
      403,
    );
    const prize = reward.locator(".prize");
    await expect(prize).toHaveJSProperty(
      "naturalWidth",
      level.reward.gem === "loop" ? 406 : 512,
    );
    if (level.reward.gem === "loop") {
      const gemBox = (await prize.boundingBox())!;
      const panelBox = (await reward.locator(".panel").boundingBox())!;
      expect(
        Math.abs(gemBox.x + gemBox.width / 2 - panelBox.x - panelBox.width / 2),
      ).toBeLessThan(1);
      await page.screenshot({ path: info.outputPath("mine-reward.png") });
    }
    await expect(reward.locator(".prize")).toHaveAttribute(
      "src",
      new RegExp(level.reward.gem + "\\.webp$"),
    );
    await expect(reward.locator(".medal")).toHaveAttribute(
      "src",
      new RegExp(level.reward.badge + "\\.webp$"),
    );
    expect(
      await reward.locator(".panel").evaluate((panel) =>
        Array.from(panel.querySelectorAll("img, button, p, strong")).every(
          (el) => {
            const box = el.getBoundingClientRect(),
              frame = panel.getBoundingClientRect();
            return (
              box.left >= frame.left &&
              box.right <= frame.right &&
              box.top >= frame.top &&
              box.bottom <= frame.bottom &&
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1
            );
          },
        ),
      ),
    ).toBe(true);
    if (process.env.REWARD_CAPTURE)
      await page.screenshot({
        path: `design/review/reward-v2/${i + 1}-${level.id}.png`,
        animations: "disabled",
      });
    await tap(page, "继续救援");
    if (i === 4) break;
    await expect(
      page.getByText(`能量宝石 ${i + 1}/5`, { exact: true }),
    ).toBeVisible();
    await mapSnapshot(page, String(i + 1));
  }
  await expect(
    page.getByRole("button", { name: "装入能量宝石" }),
  ).toBeEnabled();
  await tap(page, "返回任务地图");
  await mapSnapshot(page, "5");
  await tap(page, "进入飞船基地");
  await equipAll(page);
  await expect(
    page.getByRole("progressbar", { name: "飞船能源" }),
  ).toHaveAttribute("aria-valuenow", "100");
  await page.screenshot({ path: info.outputPath("energy-ready.png") });
  await tap(page, "启动飞船");
  await expect(page.locator(".launch-countdown")).toHaveText("5");
  await page.clock.runFor(5100);
  await expect(page.locator(".ship-flame")).toHaveCount(2);
  await page.clock.runFor(2700);
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
  await expect(page.locator(".medals button:not(.supplement)")).toHaveCount(5);
  await page.clock.runFor(2200);
  await page.screenshot({ path: info.outputPath("celebration.png") });
  await page.reload();
  await expect(page.locator(".medals button:not(.supplement)")).toHaveCount(5);
  await tap(page, "再看任务地图");
  await expect(page.getByText("能量宝石 5/5")).toBeVisible();
  await expect(page.locator(".planet-stop.complete")).toHaveCount(5);
  await tap(page, "查看救援成果");
  await tap(page, "返回封面");
  await page.reload();
  await tap(page, "继续上次救援");
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
});

test("demo scenes work offline, finish launch automatically, and leave classroom records untouched", async ({
  page,
  context,
}) => {
  await page.goto("./?demo=reward");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("跳过动画")).toHaveCount(0);
  await expect(page.getByRole("dialog")).not.toHaveClass(/playing/);
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.goto("./?demo=launch");
  await equipAll(page);
  await tap(page, "启动飞船");
  await expect(page.locator(".launch-countdown")).toHaveText("4");
  await expect(page.getByRole("button", { name: "跳过发射动画" })).toHaveCount(
    0,
  );
  await expect(page.locator(".victory")).toBeVisible({ timeout: 12000 });
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
  await page.goto("./?demo=celebration");
  await expect(
    page.getByRole("heading", { name: "星际小小程序员" }),
  ).toBeVisible();
  await page.goto("./");
  await expect(page.getByRole("button", { name: "继续上次救援" })).toHaveCount(
    0,
  );
});

test("reward navigation works with reduced motion and does not duplicate gems", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await startWithoutAnimations(page);
  await page.goto("./");
  await tap(page, "开始救援");
  await tap(page, "跳过故事");
  await page.getByRole("button", { name: /指令训练基地/ }).tap();
  const reward = page.getByRole("dialog", { name: "任务完成！" });
  for (const action of ["重新挑战", "返回任务地图"]) {
    for (let n = 0; n < 4; n++) await tap(page, forward);
    await expect(reward).toBeVisible();
    await expect(reward.getByText("跳过动画")).toHaveCount(0);
    await expect(reward.locator(".map-gems")).toHaveText("能量宝石 1/5");
    for (const button of await reward.locator(".choices button").all()) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await tap(page, action);
    await expect(reward).toHaveCount(0);
  }
  await mapSnapshot(page, "1");
});
