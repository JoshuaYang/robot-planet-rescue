import { toggleAnimations } from "./animation-setting";
import { expect, test } from "@playwright/test";

["指令训练基地", "迷宫森林", "能量矿洞", "智能关卡", "程序维修站"].forEach(
  (title, i) => {
    test(title + " 基础与进阶地图瓦片完整", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("./?practice=1");
      await page.getByRole("button", { name: "开始救援" }).tap();
      await page.getByRole("button", { name: new RegExp(title) }).tap();
      for (const mode of ["basic", "advanced"]) {
        if (mode === "advanced")
          await page.getByRole("button", { name: "进阶", exact: true }).tap();
        const board = page.locator(".board");
        const animations = () =>
          board.evaluate((el) =>
            el
              .getAnimations({ subtree: true })
              .map((a) => (a as CSSAnimation).animationName)
              .join(" "),
          );
        const cue = [
          "target-pulse",
          "firefly",
          "ore-light",
          "standby-light",
          "gear-drive",
        ][i]!;
        await expect.poll(animations).toContain(cue);
        if (i === 3) {
          const lens = board
            .locator('[data-kind="stop"],[data-kind="go"]')
            .first();
          expect(
            await lens.evaluate(
              (el) => getComputedStyle(el, "::before").animationName,
            ),
          ).toContain("standby-light");
        }
        await toggleAnimations(page);
        await expect.poll(animations).not.toContain(cue);
        await toggleAnimations(page);
        const robot = board.locator(".robot-piece");
        await expect(robot.locator(".robot-pose")).toHaveCSS(
          "animation-name",
          /robot-idle/,
        );
        const rear = (await robot.getAttribute("data-direction")) === "north";
        await expect(robot.locator(".robot-eyes")).toHaveCount(rear ? 0 : 1);
        await expect(board.locator(".tile-cell")).toHaveCount(48);
        await board
          .locator("img")
          .evaluateAll((images) =>
            Promise.all(
              images.map((img) => (img as HTMLImageElement).decode()),
            ),
          );
        if (i < 2)
          await expect(board.locator('img[src*="/v6/"]')).toHaveCount(0);
        if (i === 2)
          await expect(board.locator('img[src*="/crystal.webp"]')).toHaveCount(
            3,
          );
        if (i === 4)
          await expect(
            board.locator('img[src*="/v6/workshop/machine-broken"]'),
          ).toBeVisible();
        if (process.env.MAP_CAPTURE) {
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: `design/review/frozen/${i + 1}-${mode}.png`,
            animations: "disabled",
          });
        }
      }
    });
  },
);
