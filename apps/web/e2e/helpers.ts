import { expect, type Page } from "@playwright/test";

export const EMOJI_RE = /\p{Extended_Pictographic}/u;

export async function setMode(page: Page, mode: "personal" | "business") {
  await page.context().addCookies([
    {
      name: "finvesting_ui_mode",
      value: mode,
      url: "http://127.0.0.1:3000",
    },
  ]);
}

export async function expectNoPageError(page: Page) {
  await expect(page.locator("body")).not.toContainText("Application error");
  await expect(page.getByText("오류:", { exact: false })).toHaveCount(0);
}

export async function switchMode(page: Page, label: "일반" | "비즈니스") {
  await page.getByRole("group", { name: "화면 모드" }).getByRole("button", { name: label }).click();
  await page.waitForURL("**/");
}
