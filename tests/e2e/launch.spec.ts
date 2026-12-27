import { test, expect } from "@playwright/test";
import placement from "../../public/assets/spaceship/placement.json" with { type: "json" };
test("offline launch fills five aligned sockets, waits for a tap and lifts off vertically", async ({
  page,
  context,
}) => {
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const stage = page.locator(".launch-stage");
  const capture = async (name: string) => {
    await stage
      .locator("img")
      .evaluateAll((images) =>
        Promise.all(images.map((i) => (i as HTMLImageElement).decode())),
      );
    await page.evaluate(() => document.fonts.ready);
    if (process.env.LAUNCH_CAPTURE)
      await page.screenshot({ path: `design/review/launch-v2/${name}.png` });
  };
  await page.goto("./?demo=launch");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(stage.locator(".meter")).toContainText("0/5");
  await expect(stage.locator(".ship-energy-gem")).toHaveCount(0);
  const pilot = stage.locator(".pilot img");
  await capture("waiting");
  await expect(pilot).toHaveJSProperty("naturalWidth", 1254);
  await tap("装入能量宝石");
  await expect(stage.locator(".action button")).toBeDisabled();
  await stage
    .locator(".action button")
    .evaluate((b) => (b as HTMLButtonElement).click());
  for (const [i, slot] of placement.slots.entries()) {
    await expect(stage.locator(".meter")).toContainText(`${i + 1}/5`);
    await expect(stage.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      String((i + 1) * 20),
    );
    await expect(stage.locator(".ship-energy-gem").nth(i)).toHaveAttribute(
      "src",
      new RegExp(slot.gem + "\\.webp"),
    );
  }
  await expect(stage.locator(".rack .loaded")).toHaveCount(5);
  await expect(pilot).toHaveJSProperty("naturalWidth", 403);
  await expect(
    stage.getByText("能量充满啦！大家准备好一起倒计时了吗？"),
  ).toBeVisible();
  await expect(stage.locator(".ship-energy-gem").last()).toHaveCSS(
    "transform",
    /matrix\(1, 0, 0, 1,/,
  );
  const hull = (await stage.locator(".ship-hull").boundingBox())!;
  for (const [i, slot] of placement.slots.entries()) {
    const g = (await stage.locator(".ship-energy-gem").nth(i).boundingBox())!;
    expect(
      Math.abs(
        g.x +
          g.width / 2 -
          hull.x -
          (hull.width * slot.center[0]!) / placement.canvas[0]!,
      ),
    ).toBeLessThan(1);
    expect(
      Math.abs(
        g.y +
          g.height / 2 -
          hull.y -
          (hull.height * slot.center[1]!) / placement.canvas[1]!,
      ),
    ).toBeLessThan(1);
  }
  await expect(stage.locator(".charge-lamps .ship-led")).toHaveCount(3);
  await expect(stage.locator(".nozzle-core")).toHaveCount(0);
  await capture("charged");
  await tap("启动飞船");
  for (const n of [5, 4, 3, 2, 1]) {
    await expect(stage.locator(".launch-countdown")).toHaveText(String(n), {
      timeout: 2000,
    });
    await expect(stage.locator(".nozzle-core")).toHaveCount(2);
    await expect(stage.locator(".ship-flame")).toHaveCount(n <= 2 ? 2 : 0);
    if (n === 3) {
      await stage
        .locator(".launch-countdown span")
        .evaluate((el) =>
          Promise.all(el.getAnimations().map((a) => a.finished)),
        );
      await capture("countdown");
    }
  }
  await expect(stage.locator(".lifting")).toBeVisible();
  await expect
    .poll(async () => (await stage.locator(".ship-hull").boundingBox())!.y, {
      intervals: [30],
    })
    .toBeLessThan(hull.y - hull.height * 0.135);
  await capture("liftoff");
  const lifted = (await stage.locator(".ship-hull").boundingBox())!;
  expect(lifted.x).toBeCloseTo(hull.x, 0);
  await expect(stage.locator(".ship-flame")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
});

test("teacher pause, exit and refresh preserve only completed insertions", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("./");
  const tap = (name: string) =>
    page.getByRole("button", { name, exact: true }).tap();
  const meter = page.locator(".launch-stage .meter");
  await tap("教师控制");
  await tap("补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await tap("飞船基地");
  await tap("装入能量宝石");
  await expect(page.locator("[data-flight=command]")).toBeVisible();
  await expect(meter).toContainText("1/5");
  await tap("教师控制");
  const frozen = await meter.textContent();
  await page.waitForTimeout(850);
  expect(await meter.textContent()).toBe(frozen);
  await tap("关闭");
  await tap("返回任务地图");
  await tap("进入飞船基地");
  await expect(meter).toHaveText(frozen!);
  await tap("装入能量宝石");
  await expect(meter).not.toHaveText(frozen!);
  const saved = await meter.textContent();
  await page.reload();
  await expect(meter).toHaveText(saved!);
  await expect(page.getByText("能量宝石 5/5")).toBeVisible();
  await tap("装入能量宝石");
  await expect(
    page.getByRole("button", { name: "启动飞船", exact: true }),
  ).toBeEnabled();
  await page.screenshot({ path: info.outputPath("assisted-720.png") });
  await tap("启动飞船");
  await expect(
    page.getByRole("button", { name: "跳过发射动画" }),
  ).toBeDisabled();
  await expect(page.locator(".launch-countdown")).toHaveText("4");
  await page.reload();
  await expect(meter).toContainText("5/5");
  await expect(page.locator(".launch-countdown")).toHaveCount(0);
  await tap("启动飞船");
  await tap("教师控制");
  await page
    .getByRole("dialog", { name: "教师控制面板" })
    .getByRole("button", { name: "任务地图", exact: true })
    .tap();
  await tap("进入飞船基地");
  await expect(meter).toContainText("5/5");
  await expect(
    page.getByRole("button", { name: "启动飞船", exact: true }),
  ).toBeEnabled();
});
