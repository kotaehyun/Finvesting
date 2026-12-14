import { expect, test } from "@playwright/test";
import { EMOJI_RE, expectNoPageError, setMode, switchMode } from "./helpers";

test("관심 링크를 누르면 /invest 검색창에 종목이 채워진다", async ({ page }) => {
  await setMode(page, "personal");
  await page.goto("/flows");
  await expect(page.getByRole("heading", { name: "돈의 흐름" })).toBeVisible();

  const queries = ["NFLX", "BABA"];
  let missed: string | null = null;
  for (const q of queries) {
    const box = page.getByLabel("내가 고른 대표 추가").first();
    await box.fill(q);
    const hit = page.locator(".flows-pick-hits button").first();
    await expect(hit).toBeVisible();
    const label = (await hit.innerText()).trim();
    const symbol = label.split("·")[0]?.trim() ?? "";
    await hit.click();
    const link = page.getByRole("link", { name: "관심 종목에 먼저 추가" }).first();
    if (await link.isVisible().catch(() => false)) {
      missed = symbol;
      await link.click();
      break;
    }
    const added = page.locator(".flows-reps-name").filter({ hasText: symbol });
    if (await added.first().isVisible().catch(() => false)) {
      await added.first().locator("xpath=..").getByRole("button", { name: "삭제" }).click();
    }
  }

  expect(missed, "DB에 없는 종목의 관심 링크가 화면에 나와야 한다").toBeTruthy();
  await page.waitForURL(/\/invest\?add=/);
  await expect(page.getByLabel("기업 검색")).toHaveValue(missed!);
});

test("모드를 바꾼 뒤 홈·/flows·/realty에 오류가 없다", async ({ page }) => {
  await setMode(page, "personal");
  await page.goto("/");
  await switchMode(page, "비즈니스");
  for (const path of ["/", "/flows", "/realty"]) {
    await page.goto(path);
    await expectNoPageError(page);
  }
  await switchMode(page, "일반");
  for (const path of ["/", "/flows", "/realty"]) {
    await page.goto(path);
    await expectNoPageError(page);
  }
});

test("일반 모드 홈·/flows·/realty에 이모지가 없다", async ({ page }) => {
  await setMode(page, "personal");
  for (const path of ["/", "/flows", "/realty"]) {
    await page.goto(path);
    if (path === "/realty") {
      const more = page.getByRole("button", { name: "더 보기" });
      const n = await more.count();
      for (let i = 0; i < n; i += 1) {
        await more.nth(i).click();
      }
    }
    const text = await page.locator("body").innerText();
    expect(text, `${path} 일반 모드`).not.toMatch(EMOJI_RE);
  }
});

test("비즈니스 /flows에서 고른 대표를 추가하고 삭제한다", async ({ page }) => {
  await setMode(page, "business");
  await page.goto("/flows");
  await expect(page.getByRole("heading", { name: "돈의 흐름" })).toBeVisible();

  const chip = page.locator(".flows-biz-chip").filter({ hasText: "반도체" }).first();
  await expect(chip).toBeVisible();
  const box = chip.getByLabel("내가 고른 대표 추가");
  await box.fill("AAPL");
  // Yahoo 국내 코드는 005930.KS처럼 오고, DB 심볼은 005930이라 그 클릭은 NOT_IN_DB가 된다.
  const hit = chip.getByRole("button", { name: /^AAPL ·/ });
  await expect(hit).toBeVisible();
  await hit.click();

  const picked = chip.locator(".flows-reps-name").filter({ hasText: "AAPL" });
  try {
    await expect(picked).toBeVisible();
    await expect(page.locator(".flows-outside-picks")).toContainText("AAPL");
    await picked.locator("xpath=ancestor::li[1]").getByRole("button", { name: "삭제" }).click();
    await expect(picked).toHaveCount(0);
  } finally {
    if (await picked.count()) {
      await picked.locator("xpath=ancestor::li[1]").getByRole("button", { name: "삭제" }).click();
    }
  }
});
