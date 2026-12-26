import { test, expect } from "@playwright/test";
for (const [name, setup] of [
  ["能量矿洞", "挖矿"],
  ["智能关卡", "绿灯"],
] as const) {
  test(name + " 长程序不遮挡运行控件并跟随当前指令", async ({ page }) => {
    await page.goto("./?practice=1");
    const press = async (label: string) =>
      page.getByRole("button", { name: label, exact: true }).tap();
    await press("开始救援");
    await page.getByRole("button", { name: new RegExp(name) }).tap();
    if (setup === "绿灯") await press(setup);
    for (let i = 0; i < 10; i++) await press(i % 2 === 0 ? "向左转" : "向右转");
    const list = page.locator(".program-list");
    await expect
      .poll(() => list.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    const capture = async (state: string) => {
      if (!process.env.STAGE5_CAPTURE) return;
      const id = setup === "绿灯" ? "4" : "3";
      await page.screenshot({
        path: "design/review/stage5/" + id + "-long-" + state + ".png",
      });
    };
    await capture("edit");
    const inside = async () =>
      list.evaluate((el) => {
        const row = el.querySelector(
          'li[aria-current="step"] .instruction-row',
        );
        const r = row?.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        const header = el
          .querySelector(".compound-controls")
          ?.getBoundingClientRect();
        return (
          !!r &&
          r.top >= (header?.bottom ?? box.top) - 1 &&
          r.bottom <= box.bottom + 1 &&
          el.scrollWidth <= el.clientWidth + 1 &&
          box.bottom <=
            document.querySelector(".run-controls")!.getBoundingClientRect().top
        );
      });
    for (let i = 0; i < 11; i++) {
      await press("单步");
      if (i === 1 || i === 9) await expect.poll(inside).toBe(true);
    }
    await expect(list.locator("[aria-current=step]")).toContainText("10.");
    await expect.poll(inside).toBe(true);
    await capture("step");
  });
}
