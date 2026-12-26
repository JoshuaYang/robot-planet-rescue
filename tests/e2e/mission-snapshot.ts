import { expect, type Page } from "@playwright/test";

export async function mapSnapshot(page: Page, state: string) {
  const stage = page.locator(".mission-stage");
  await expect(stage.locator(".planet-stop")).toHaveCount(6);
  await expect(stage.locator(".planet-routes g")).toHaveCount(5);
  const count = Number(state);
  if (Number.isInteger(count)) {
    await expect(stage.locator(".planet-stop.complete")).toHaveCount(count);
    await expect(stage.locator(".planet-stop.current")).toHaveCount(1);
    await expect(stage.locator(".planet-stop:disabled")).toHaveCount(5 - count);
    await expect(stage.locator(".planet-routes g.open")).toHaveCount(
      count ? 1 : 0,
    );
    if (count)
      await expect(
        stage.locator(".planet-routes g").nth(count - 1),
      ).toHaveClass("open");
  }
  const boxes = await stage
    .locator("button")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON()),
    );
  for (const [i, a] of boxes.entries()) {
    expect(Math.min(a.width, a.height)).toBeGreaterThanOrEqual(48);
    for (const b of boxes.slice(i + 1)) {
      expect(
        a.right <= b.left ||
          b.right <= a.left ||
          a.bottom <= b.top ||
          b.bottom <= a.top,
      ).toBeTruthy();
    }
  }
  if (!process.env.MISSION_CAPTURE) return;
  await stage
    .locator("img")
    .evaluateAll((nodes) =>
      Promise.all(nodes.map((node) => (node as HTMLImageElement).decode())),
    );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `design/review/mission-map-v2/${state}.png`,
    animations: "disabled",
  });
}
