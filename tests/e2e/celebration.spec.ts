import { startWithoutAnimations } from "./animation-setting";
import { test, expect } from "@playwright/test";
const reviews = [
  ["指令", "command", "给机器人清楚、准确的命令。"],
  ["顺序", "sequence", "按照正确的顺序执行指令。"],
  ["循环", "loop", "重复的事情，可以用循环完成。"],
  ["判断", "condition", "遇到不同的情况，采取不同的行动。"],
  ["调试", "debug", "发现错误，修改程序，再试一次。"],
] as const;

test("offline class photo settles and all five formal medals toggle without reflow", async ({
  page,
  context,
}, info) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.dataset.voice === "victory") {
        const finished = () => {
          document.documentElement.dataset.farewell = "done";
        };
        document.documentElement.dataset.farewell = "pending";
        this.addEventListener("ended", finished, { once: true });
        const playback = play.call(this);
        void playback.catch(finished);
        return playback;
      }
      return play.call(this);
    };
  });
  await page.goto("./?demo=celebration");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  const stage = page.locator(".victory");
  const panel = stage.locator(".showcase");
  const text = panel.getByRole("paragraph");
  const buttons = panel.getByRole("button");
  const capture = async (name: string) =>
    page.screenshot({
      path: process.env.CELEBRATION_CAPTURE
        ? `design/review/celebration-v2/${name}.png`
        : info.outputPath(name + ".png"),
    });
  await expect(buttons).toHaveCount(5);
  await stage
    .locator("img")
    .evaluateAll((images) =>
      Promise.all(images.map((i) => (i as HTMLImageElement).decode())),
    );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2150);
  await expect(page.locator("html")).toHaveAttribute("data-farewell", "done", {
    timeout: 10000,
  });
  for (const light of await stage.locator(".voice-lights i").all())
    await expect(light).toHaveCSS("opacity", "0");
  const first = await capture("class-photo");
  await page.waitForTimeout(400);
  expect(first.equals(await page.screenshot())).toBe(true);
  const original = await panel.boundingBox();
  const summary = "我们用编程帮助小布完成了救援！";
  await expect(text).toHaveText(summary);
  for (const [i, [name, id, message]] of reviews.entries()) {
    const button = buttons.nth(i);
    await expect(button).toHaveAccessibleName(name);
    await expect(button.locator("img")).toHaveAttribute(
      "src",
      new RegExp("badges/badges/" + id + "\\.webp$"),
    );
    await button.tap();
    await expect(text).toHaveText(name + "：" + message);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(panel.locator("[aria-pressed=true]")).toHaveCount(1);
    expect(await panel.boundingBox()).toEqual(original);
    if (i === 3) {
      await page.waitForTimeout(230);
      await capture("review");
    }
    await button.tap();
    await expect(text).toHaveText(summary);
    await expect(button).toHaveAttribute("aria-pressed", "false");
  }
  await stage.getByRole("button", { name: "教师控制" }).tap();
  await expect(
    page.getByRole("dialog", { name: "教师控制面板" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "关闭", exact: true }).tap();
  await expect(stage).toBeVisible();
});

test("the 720p photo stage fits, supports reduced motion and keeps controls usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await startWithoutAnimations(page);
  await page.goto("./?demo=celebration");
  const stage = page.locator(".victory");
  await expect(
    stage.getByRole("heading", { name: "救援成功！" }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const boxes = await stage
    .locator(".medals button")
    .evaluateAll((nodes) =>
      nodes.map((n) => n.getBoundingClientRect().toJSON()),
    );
  expect(boxes).toHaveLength(5);
  for (const [i, box] of boxes.entries()) {
    expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(1);
    expect(
      Math.abs(box.left - boxes[0].left - i * boxes[0].width),
    ).toBeLessThan(1);
  }
  expect(
    await stage
      .locator("button,.mascot,.ship-hull,.medals img,h1 use")
      .evaluateAll((nodes) =>
        nodes.flatMap((n) => {
          const rect = n.getBoundingClientRect();
          return rect.left >= 0 &&
            rect.top >= 0 &&
            rect.right <= innerWidth &&
            rect.bottom <= innerHeight &&
            rect.height >= 44
            ? []
            : [{ element: n.tagName, box: rect.toJSON() }];
        }),
      ),
  ).toEqual([]);
  const title = await stage.locator("h1 use").last().boundingBox();
  expect(title!.width).toBeLessThan(1280 * 0.42);
  await stage.getByRole("button", { name: "循环" }).tap();
  await stage.getByRole("button", { name: "调试" }).tap();
  await expect(stage.locator("[aria-pressed=true]")).toHaveCount(1);
  await expect(
    stage.getByText("调试：发现错误，修改程序，再试一次。"),
  ).toBeVisible();
});
