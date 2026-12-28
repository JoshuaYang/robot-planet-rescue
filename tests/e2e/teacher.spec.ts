import { mapSnapshot } from "./mission-snapshot";
import { expect, test, type Page } from "@playwright/test";
const tap = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).tap();
const panel = (page: Page) =>
  page.getByRole("dialog", { name: "教师控制面板" });

test("opens by tap, omits teaching aids, and restores the draft offline", async ({
  page,
  context,
}, info) => {
  test.setTimeout(60_000);
  await page.clock.install();
  await page.goto("./");
  await tap(page, "教师控制");
  await expect(panel(page)).toBeVisible();
  await panel(page)
    .getByRole("button", { name: /迷宫森林/ })
    .tap();
  await tap(page, "向左转");
  await page.keyboard.press("Control+Shift+M");
  await expect(panel(page)).not.toContainText(
    /教学辅助|参考答案|一级提示|基础地图|进阶地图|重新开始本关|暂停课堂交互|恢复课堂交互|对白：|音效：|已接入的音频|跳过当前关|教师协助完成/,
  );
  await page.screenshot({ path: info.outputPath("teacher-panel.png") });
  await tap(page, "关闭");
  await expect(page.getByRole("list", { name: "指令顺序" })).toContainText(
    "向左转",
  );
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "迷宫森林" })).toBeVisible();
  await expect(
    page.getByRole("list", { name: "指令顺序" }).getByRole("listitem"),
  ).toHaveCount(1);
  await page.keyboard.press("Control+Shift+M");
  await expect(
    panel(page).getByRole("button", { name: "切换全屏" }),
  ).toBeVisible();
  await expect(panel(page).getByText("应急操作")).toBeVisible();
});

test("filling gems completes every mission and persists all awards", async ({
  page,
}) => {
  await page.goto("./?teacher=true");
  await tap(page, "任务地图");
  await tap(page, "教师控制");
  await tap(page, "补齐宝石");
  await tap(page, "取消");
  await expect(
    panel(page).getByRole("button", { name: "补齐宝石" }),
  ).toBeFocused();
  await tap(page, "补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await expect(
    panel(page).getByRole("button", { name: "宝石已齐" }),
  ).toBeDisabled();
  await tap(page, "关闭");
  await expect(page.locator(".mission-stage")).toBeVisible();
  await expect(page.locator(".planet-stop.complete")).toHaveCount(5);
  await expect(page.getByText("能量宝石 5/5", { exact: true })).toBeVisible();
  await page.reload();
  await expect(panel(page).getByText("已完成", { exact: true })).toHaveCount(5);
  await tap(page, "飞船基地");
  await expect(page.getByText("教师补能", { exact: true })).toHaveCount(0);
  await expect(page.getByText("能量宝石 5/5")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "装入能量宝石" }),
  ).toBeEnabled();
  await tap(page, "教师控制");
  await tap(page, "救援庆典");
  await tap(page, "进入庆典");
  await expect(page.locator(".medals button:not(.supplement)")).toHaveCount(5);
});

test("empty base stays locked until explicit gem fill, and reset clears the session", async ({
  page,
}) => {
  await page.goto("./?teacher=true");
  await tap(page, "任务地图");
  await tap(page, "教师控制");
  await expect(panel(page)).toBeVisible();
  await mapSnapshot(page, "teacher");

  await tap(page, "飞船基地");
  const load = page.getByRole("button", { name: "装入能量宝石" });
  await expect(load).toBeDisabled();
  await expect(page.locator(".rack .missing img")).toHaveCount(5);
  await expect(page.locator(".rack")).toHaveText("");
  await load.evaluate((b) => (b as HTMLButtonElement).click());
  await expect(page.locator(".meter")).toContainText("0/5");
  await expect(page.getByText("能量宝石 0/5")).toBeVisible();
  await tap(page, "返回任务地图");
  await expect(page.locator(".hangar")).toBeDisabled();
  await tap(page, "教师控制");
  await expect(panel(page).getByText("未完成", { exact: true })).toHaveCount(5);
  await tap(page, "飞船基地");
  await tap(page, "教师控制");
  await tap(page, "补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await tap(page, "关闭");
  await expect(load).toBeEnabled();
  await tap(page, "装入能量宝石");
  await tap(page, "启动飞船");
  await page.keyboard.press("Control+Shift+M");
  await expect(panel(page)).toBeVisible();
  await tap(page, "关闭");
  await expect(page.locator(".launch-countdown")).toHaveText("4");
  await expect(page.getByRole("button", { name: "跳过发射动画" })).toHaveCount(
    0,
  );
  await expect(page.locator(".victory")).toBeVisible({ timeout: 12000 });
  await expect(page.locator(".medals button:not(.supplement)")).toHaveCount(5);
  await expect(page.locator(".medals")).not.toContainText("补充介绍");
  await page.keyboard.press("Control+Shift+M");
  await tap(page, "重置整堂课");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "重置整堂课" })
    .tap();
  await expect(page.getByRole("button", { name: "开始救援" })).toBeVisible();
  await expect(page.getByRole("button", { name: "继续上次救援" })).toHaveCount(
    0,
  );
});

test("teachers can authorize a direct celebration without recording student completions", async ({
  page,
}) => {
  await page.goto("./?teacher=true");
  await tap(page, "救援庆典");
  await tap(page, "进入庆典");
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
  await expect(page.locator(".medals button.supplement")).toHaveCount(5);
  await expect(page.locator(".medals")).not.toContainText("补充介绍");
  const gray = page.locator(".medals button").first();
  await expect(gray).toHaveAccessibleDescription("未获得勋章，仍可回顾");
  await gray.tap();
  await expect(gray).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await tap(page, "关闭");
  await expect(page.locator(".medals button.supplement")).toHaveCount(5);
  await expect(page.locator(".medals")).not.toContainText("补充介绍");
  await tap(page, "教师控制");
  await tap(page, "补齐宝石");
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "补齐宝石" })
    .tap();
  await tap(page, "关闭");
  await expect(page.locator(".medals button:not(.supplement)")).toHaveCount(5);
  await expect(
    page.locator(".medals button").first(),
  ).toHaveAccessibleDescription("已获得勋章");
  await page.locator(".medals button").first().tap();
  await expect(
    page.getByText("指令：给机器人清楚、准确的命令。"),
  ).toBeVisible();
  await tap(page, "再看任务地图");
  await expect(page.getByText(/点「查看成果」/)).toBeVisible();
  await expect(page.locator(".planet-stop.complete")).toHaveCount(5);
  await expect(page.getByText("能量宝石 5/5", { exact: true })).toBeVisible();
});

test("invalid storage falls back to a playable cover", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      `robot-rescue:classroom:v2:${location.pathname}`,
      "{corrupted",
    ),
  );
  await page.goto("./");
  await tap(page, "开始救援");
  await expect(page.getByText(/大家好！/)).toBeVisible();
});

test("freezes running instructions when the panel opens and resumes on close", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("./?practice=1");
  await tap(page, "开始救援");
  await page.getByRole("button", { name: /迷宫森林/ }).tap();
  for (let i = 0; i < 3; i++) await tap(page, "前进一步");
  await tap(page, "运行程序");
  const robot = page.getByRole("img", { name: /^小布，第/ });
  await expect(robot).toHaveAttribute("data-x", "2");
  await page.keyboard.press("Control+Shift+M");
  await page.clock.runFor(2100);
  await tap(page, "关闭");
  await expect(robot).toHaveAttribute("data-x", "2");
  await page.clock.runFor(600);
  await expect(robot).toHaveAttribute("data-x", "3");
});

test("teacher navigation, fullscreen and reset stay within the stage", async ({
  page,
}) => {
  await page.goto("./?teacher=true");
  const dialog = panel(page);
  const action = (name: string) =>
    dialog.getByRole("button", { name, exact: true });
  const open = async () => {
    await page.keyboard.press("Control+Shift+M");
    await expect(dialog).toBeVisible();
  };
  const capture = async (name: string) => {
    await dialog
      .locator("img")
      .evaluateAll((nodes) =>
        Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())),
      );
    const titles = dialog.locator(".teacher-missions strong span");
    await expect(titles.first()).toHaveText("训练基地");
    expect(
      await titles.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            node.clientHeight <=
              parseFloat(getComputedStyle(node).lineHeight) + 1 &&
            node.closest("button")!.scrollWidth <=
              node.closest("button")!.clientWidth + 1,
        ),
      ),
    ).toBe(true);
    const box = (await dialog.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    expect(Math.abs(box.y * 2 + box.height - height)).toBeLessThan(2);
    expect(Math.abs(box.x * 2 + box.width - width)).toBeLessThan(2);
    expect(box.y).toBeGreaterThan(0);
    expect(
      await dialog.evaluate((el) => el.scrollHeight - el.clientHeight),
    ).toBeLessThanOrEqual(1);
    if (name && process.env.TEACHER_CAPTURE)
      await page.screenshot({
        path: "design/review/teacher-panel-v2/" + name + ".png",
      });
  };
  await action("任务地图").tap();
  await open();
  await capture("map");
  await expect(dialog.getByText(/授权补能|授权直达/)).toHaveCount(0);
  await action("救援庆典").tap();
  await expect(dialog.getByRole("alertdialog")).toContainText("跳过剩余任务");
  await expect(dialog.getByRole("alertdialog")).not.toContainText(
    "补能不计入学生成绩",
  );
  await action("取消").tap();
  await expect(dialog.getByText("未完成", { exact: true })).toHaveCount(5);
  await action("切换全屏").click();
  await expect(action("退出全屏")).toBeVisible();
  await action("退出全屏").tap();
  await expect(action("切换全屏")).toBeVisible();
  await action("关闭").click();
  await expect(page.locator(".mission-stage")).toBeVisible();
  await open();
  for (const scene of ["课程封面", "开场对白", "飞船基地"]) {
    await action(scene).tap();
    await expect(dialog).toHaveCount(0);
    if (scene === "课程封面")
      await expect(
        page.getByRole("button", { name: "开始救援" }),
      ).toBeVisible();
    if (scene === "开场对白")
      await expect(page.getByText(/大家好！/)).toBeVisible();
    if (scene === "飞船基地")
      await expect(
        page.getByRole("heading", { name: "救援飞船基地" }),
      ).toBeVisible();
    await open();
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const name of [
    "指令训练基地",
    "迷宫森林",
    "能量矿洞",
    "智能关卡",
    "程序维修站",
  ]) {
    await dialog
      .getByRole("button", {
        name: new RegExp(name.replace("指令训练基地", "训练基地")),
      })
      .tap();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await open();
    await expect(dialog.getByText("教学辅助")).toHaveCount(0);
    await capture("guide-" + name);
    await action("关闭").tap();
    await tap(page, "进阶");
    await open();
    await expect(dialog.getByText("教学辅助")).toHaveCount(0);
    await capture("");
  }
  await action("飞船基地").tap();
  await expect(page.locator(".launch-stage")).toBeVisible();
  await open();
  await action("救援庆典").tap();
  await action("进入庆典").tap();
  await open();
  await expect(dialog.locator("small.skipped")).toHaveCount(5);
  await expect(action("救援庆典")).toBeEnabled();
  await expect(action("飞船基地")).toBeEnabled();
  await action("飞船基地").tap();
  await expect(
    page.getByRole("heading", { name: "救援飞船基地" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "装入能量宝石" }),
  ).toBeDisabled();
  await page.reload();
  await expect(action("救援庆典")).toBeEnabled();
  await action("救援庆典").tap();
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
  await open();
  await action("任务地图").tap();
  await open();
  await capture("skipped");
  await action("重置整堂课").tap();
  await capture("reset");
  await action("取消").tap();
  await expect(dialog.locator("small.skipped")).toHaveCount(5);
  await action("救援庆典").tap();
  await expect(page.getByRole("heading", { name: "救援成功！" })).toBeVisible();
});

test("student awards are distinct from unfinished missions", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("./?teacher=true");
  await panel(page)
    .getByRole("button", { name: /训练基地/ })
    .tap();
  for (let i = 0; i < 4; i++) {
    await tap(page, "前进一步");
    await page.clock.runFor(350);
  }
  await page.clock.runFor(1500);
  await tap(page, "返回任务地图");
  await tap(page, "教师控制");
  await expect(panel(page).locator("small.completed")).toHaveText("已完成");
  await expect(panel(page).getByText("未完成", { exact: true })).toHaveCount(4);
  await tap(page, "飞船基地");
  await expect(page.getByText("能量宝石 1/5")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "装入能量宝石" }),
  ).toBeDisabled();
});

test("teacher gear is identical across scenes", async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  let reference: string[] | undefined;
  let mapGems: number[] | undefined;
  let mapButton: number[] | undefined;
  const check = async (scene: string) => {
    const button = page.getByRole("button", { name: "教师控制", exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveText("");
    const box = (await button.boundingBox())!;
    expect(
      Math.abs(1280 - box.x - box.width - 1280 * 0.02),
      scene,
    ).toBeLessThan(1);
    expect(Math.abs(720 - box.y - box.height - 720 * 0.04), scene).toBeLessThan(
      1,
    );
    const dialogue = page.locator(".play-footer .dialogue");
    if (await dialogue.isVisible()) {
      if (scene === "workspace" || scene === "launch") {
        const size = await page.locator(".map-return").evaluate((button) => {
          const box = button.getBoundingClientRect();
          return [
            box.width,
            box.height,
            button.querySelector("svg")!.getBoundingClientRect().width,
          ].map(Math.round);
        });
        mapButton ??= size;
        expect(size, scene).toEqual(mapButton);
      }
      if (scene === "map" || scene === "launch") {
        const title = page.locator(".scene-title");
        await expect(title.locator("img")).toBeVisible();
        expect(
          await title.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
      }
      const dimensions = await page.locator(".gem-progress").evaluate((bar) => {
        const icons = [...bar.querySelectorAll("img")];
        const label = bar.querySelector("strong")!;
        const { width, height, right } = bar.getBoundingClientRect();
        if (
          icons.length !== 5 ||
          label.getBoundingClientRect().right >=
            icons[0]!.getBoundingClientRect().left ||
          icons[4]!.getBoundingClientRect().right > right
        )
          throw Error("Gem progress overflow");
        return [
          width,
          height,
          icons[0]!.getBoundingClientRect().width,
          parseFloat(getComputedStyle(label).fontSize),
        ];
      });
      if (scene === "map") mapGems = dimensions;
      if (scene === "launch") {
        expect(dimensions).toEqual(mapGems);
        const bar = (await page.locator(".gem-progress").boundingBox())!;
        const consoleBox = (await page.locator(".console").boundingBox())!;
        const outline = 1280 * 0.0043;
        expect(Math.abs(consoleBox.x - outline - bar.x)).toBeLessThan(1);
        expect(
          Math.abs(consoleBox.width + 2 * outline - bar.width),
        ).toBeLessThan(1);
      }
      const rect = (await dialogue.boundingBox())!;
      expect(Math.abs(rect.x - 1280 * 0.02), scene).toBeLessThan(1);
      expect(
        Math.abs(box.x - rect.x - rect.width - 1280 * 0.017),
        scene,
      ).toBeLessThan(1);
      expect(
        Math.abs(rect.y + rect.height / 2 - box.y - box.height / 2),
        scene,
      ).toBeLessThan(1);
      const header = (await page
        .locator(".planet-header, .play-header")
        .boundingBox())!;
      expect(Math.abs(header.x - rect.x), scene).toBeLessThan(1);
      expect(Math.abs(header.y - 720 * 0.02), scene).toBeLessThan(1);
      expect(
        Math.abs(header.x + header.width - box.x - box.width),
        scene,
      ).toBeLessThan(1);
    }
    await page.screenshot({ path: info.outputPath(scene + "-stage.png") });
    const style = await button.evaluate((el) => {
      const icon = el.querySelector("svg")!;
      const a = el.getBoundingClientRect(),
        b = icon.getBoundingClientRect();
      if (
        a.width < 48 ||
        Math.abs(a.width - a.height) > 1 ||
        Math.abs(a.x + a.width / 2 - b.x - b.width / 2) > 1 ||
        Math.abs(a.y + a.height / 2 - b.y - b.height / 2) > 1
      )
        throw Error("teacher gear size or centering");
      return [el, icon].flatMap((node) =>
        [
          "width",
          "height",
          "background",
          "border",
          "border-radius",
          "box-shadow",
          "opacity",
          "color",
          "fill",
          "filter",
        ].map((key) => getComputedStyle(node).getPropertyValue(key)),
      );
    });
    reference ??= style;
    expect(style, scene).toEqual(reference);
    await button.screenshot({ path: info.outputPath(scene + ".png") });
    await button.tap();
    await expect(panel(page)).toBeVisible();
  };
  await page.goto("./");
  await check("cover");
  await tap(page, "开场对白");
  await check("story");
  await tap(page, "任务地图");
  await check("map");
  await panel(page)
    .getByRole("button", { name: /迷宫森林/ })
    .tap();
  await check("workspace");
  for (const mode of ["reward", "launch", "celebration"]) {
    await page.goto("./?demo=" + mode);
    await check(mode);
  }
  await page.goto("./?practice=1");
  await check("practice");
});

test("Escape and cancel restore each teacher trigger", async ({ page }) => {
  await page.goto("./?teacher=true");
  for (const [trigger, label] of [
    ["救援庆典", "进入庆典"],
    ["补齐宝石", "补齐宝石"],
    ["重置整堂课", "重置整堂课"],
  ] as const) {
    const source = panel(page).getByRole("button", {
      name: trigger,
      exact: true,
    });
    for (const keyboard of [true, false]) {
      if (keyboard) await source.press("Enter");
      else await source.tap();
      const dialog = page.getByRole("alertdialog");
      const cancel = dialog.getByRole("button", { name: "取消" });
      await expect(cancel).toBeFocused();
      await expect(dialog.getByRole("button", { name: label })).toBeVisible();
      await expect(dialog.locator(".teacher-danger")).toHaveCount(
        trigger === "重置整堂课" ? 1 : 0,
      );
      if (keyboard) await page.keyboard.press("Escape");
      else await cancel.tap();
      await expect(source).toBeFocused();
    }
  }
});

test("keeps earned and missing gems aligned in the base", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "robot-rescue:classroom:v2:" + location.pathname,
      JSON.stringify({
        version: 2,
        schemaVersion: 1,
        results: { training: "completed", forest: "completed" },
        scene: "map",
      }),
    );
  });
  await page.goto("./?teacher=true");
  await tap(page, "飞船基地");
  await expect(page.locator(".rack .missing img")).toHaveCount(3);
  await expect(page.locator(".rack")).toHaveText("");
  const gems = page.locator(".rack img");
  await expect(gems).toHaveCount(5);
  const centers = await gems.evaluateAll(async (images) =>
    Promise.all(
      images.map(async (image) => {
        await (image as HTMLImageElement).decode();
        const { y, height } = image.getBoundingClientRect();
        return y + height / 2;
      }),
    ),
  );
  expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
  await expect(
    page.getByRole("button", { name: "装入能量宝石" }),
  ).toBeDisabled();
  await page.screenshot({ path: test.info().outputPath("base-partial.png") });
});
