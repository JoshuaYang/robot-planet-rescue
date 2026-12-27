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

for (const [name, width] of [
  ["迷宫森林", 1280],
  ["迷宫森林", 1920],
  ["能量矿洞", 1280],
  ["能量矿洞", 1920],
  ["智能关卡", 1280],
  ["智能关卡", 1366],
  ["智能关卡", 1920],
  ["程序维修站", 1280],
  ["程序维修站", 1920],
] as const) {
  test(
    name + " " + width + " 长列表自动滚动保留完整删除按钮，允许手动回看",
    async ({ page }) => {
      await page.setViewportSize({
        width,
        height: Math.round((width * 9) / 16),
      });
      await page.goto("./?practice=1");
      const tap = (label: string) =>
        page.getByRole("button", { name: label, exact: true }).tap();
      await tap("开始救援");
      await page.getByRole("button", { name: new RegExp(name) }).tap();
      if (name === "智能关卡") await tap("绿灯");
      const list = page.locator(".program-list");
      for (let i = 0; i < 10; i++) await tap(i % 2 ? "向左转" : "向右转");
      const visible = (end: boolean) =>
        list.evaluate((el, atEnd) => {
          const viewport = el.getBoundingClientRect();
          const top =
            el.querySelector(".compound-controls")?.getBoundingClientRect()
              .bottom ?? viewport.top;
          const buttons = Array.from(el.querySelectorAll(".danger-action"));
          const target = atEnd
            ? buttons.at(-1)
            : el.querySelector(
                'li[aria-current="step"] > .instruction-row > .danger-action',
              );
          if (!target) return false;
          const inside = (rect: DOMRect) =>
            rect.top >= top - 1 && rect.bottom <= viewport.bottom + 1;
          return (
            inside(target.closest("li")!.getBoundingClientRect()) &&
            buttons.every((button) => {
              const b = button.getBoundingClientRect();
              return (
                b.bottom <= top + 1 || b.top >= viewport.bottom - 1 || inside(b)
              );
            })
          );
        }, end);
      await expect.poll(() => visible(true)).toBe(true);
      const header = page.locator(".compound-controls");
      const fixed = name === "能量矿洞" ? await header.boundingBox() : null;
      const box = (await list.boundingBox())!;
      const run = (await page.locator(".run-controls").boundingBox())!;
      expect(run.y - box.y - box.height).toBeLessThan(width * 0.01);
      if (fixed) {
        await expect(list.locator(".compound-controls")).toHaveCount(0);
        expect(box.y).toBeGreaterThanOrEqual(fixed.y + fixed.height - 1);
        await expect(list.locator(".danger-action").nth(6)).toBeInViewport({
          ratio: 1,
        });
      }
      if (width === 1920 && (name === "迷宫森林" || name === "程序维修站"))
        await expect(list.locator(".danger-action").nth(-5)).toBeInViewport({
          ratio: 1,
        });
      await list.hover();
      await page.mouse.wheel(
        0,
        -(await list.evaluate((el) => el.scrollHeight)),
      );
      await expect(list.locator(".danger-action").first()).toBeInViewport({
        ratio: 1,
      });
      if (fixed) expect(await header.boundingBox()).toEqual(fixed);
      const steps = name === "程序维修站" ? 2 : name === "迷宫森林" ? 10 : 11;
      for (let i = 0; i < steps; i++) {
        await tap("单步");
        if (name === "智能关卡") {
          await expect(page.locator(".editor .execution-trace")).toHaveCount(0);
          expect(await list.boundingBox()).toEqual(box);
        }
        if (i === 0 && (name === "能量矿洞" || name === "智能关卡")) continue;
        await expect.poll(() => visible(false)).toBe(true);
      }
    },
  );
}
