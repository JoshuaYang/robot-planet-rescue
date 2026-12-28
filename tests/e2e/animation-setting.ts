import { type Page } from "@playwright/test";

export async function toggleAnimations(page: Page) {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const open = await button("动画").isVisible();
  if (!open) await button("教师控制").tap();
  await button("动画").tap();
  if (!open) await button("关闭").tap();
}

export async function startWithoutAnimations(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem("robot-rescue:animations", "false"),
  );
}
