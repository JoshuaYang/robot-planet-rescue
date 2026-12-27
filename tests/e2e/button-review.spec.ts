import { test, expect } from "@playwright/test";
for (const width of [1280, 1920, 2560]) {
  test("Button review " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: (width * 9) / 16 });
    await page.goto("./");
    const tap = (name: string) =>
      page.getByRole("button", { name, exact: true }).tap();
    const capture = async (name: string) => {
      await page
        .locator("img:visible")
        .evaluateAll((images) =>
          Promise.all(
            images.map((image) => (image as HTMLImageElement).decode()),
          ),
        );
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("button:active")).toHaveCount(0);
      await page.screenshot({
        path: info.outputPath(name + ".png"),
        animations: "disabled",
      });
      await expect(
        page.locator("button:visible > svg.ui-icon").first(),
      ).toBeVisible();
      const problems = await page
        .locator("button:visible")
        .evaluateAll((buttons) =>
          buttons.flatMap((b) => {
            const icon = b.querySelector(":scope > svg.ui-icon");
            if (
              !icon ||
              getComputedStyle(b).alignItems !== "center" ||
              getComputedStyle(b).flexDirection !== "row"
            )
              return [];
            const a = b.getBoundingClientRect(),
              i = icon.getBoundingClientRect();
            return Math.abs(a.y + a.height / 2 - i.y - i.height / 2) > 1
              ? [b.textContent]
              : [];
          }),
        );
      expect(problems).toEqual([]);
    };
    await capture("cover");
    await tap("开始救援");
    await tap("继续");
    await capture("story");
    await expect(page.locator(".story-stage .course-button")).toHaveCount(4);
    await tap("跳过故事");
    await capture("planet");
    await page.getByRole("button", { name: /指令训练基地/ }).tap();
    await expect(page.locator(".board")).toBeVisible();
    await capture("level");
  });
}
