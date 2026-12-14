import { describe, expect, it } from "vitest";
import {
  BUSINESS_NAV,
  PERSONAL_NAV,
  activeNav,
  isHiddenInMode,
  parseUiMode,
} from "./ui-mode";

describe("parseUiMode", () => {
  it("알려진 값만 받고 나머지는 일반", () => {
    expect(parseUiMode("business")).toBe("business");
    expect(parseUiMode(" Business ")).toBe("business");
    expect(parseUiMode("personal")).toBe("personal");
    expect(parseUiMode("admin")).toBe("personal");
    expect(parseUiMode(undefined)).toBe("personal");
  });
});

describe("activeNav", () => {
  it("홈은 정확히 /일 때만", () => {
    expect(activeNav("personal", "/")?.group.id).toBe("home");
  });
  it("내 보유·거래 흐름은 내 돈 묶음", () => {
    expect(activeNav("personal", "/holdings")?.group.id).toBe("money");
    expect(activeNav("personal", "/holdings")?.item.href).toBe("/holdings");
    expect(activeNav("personal", "/timeline")?.item.label).toBe("거래 흐름");
  });
  it("더 보기 항목도 activeNav가 잡는다", () => {
    expect(activeNav("personal", "/markets")?.group.id).toBe("more");
    expect(activeNav("personal", "/realty")?.group.id).toBe("more");
    expect(activeNav("personal", "/fundamentals")?.group.id).toBe("more");
    expect(activeNav("personal", "/invest")?.group.id).toBe("more");
  });
  it("하위 주소와 쿼리도 같은 화면", () => {
    expect(activeNav("personal", "/statements?q=005930")?.item.href).toBe("/statements");
    expect(activeNav("business", "/tax/anything")?.group.id).toBe("tax");
  });
  it("모드마다 묶음이 다르다", () => {
    expect(activeNav("personal", "/accounts")?.group.id).toBe("money");
    expect(activeNav("business", "/accounts")?.group.id).toBe("ledger");
    expect(activeNav("personal", "/profile")?.group.id).toBe("tax");
    expect(activeNav("business", "/profile")?.group.id).toBe("hr");
  });
  it("일반 모드에 업무 책상·비용전표 메뉴가 없다", () => {
    expect(isHiddenInMode("personal", "/accounting")).toBe(true);
    expect(isHiddenInMode("personal", "/erp")).toBe(true);
    expect(isHiddenInMode("business", "/accounting")).toBe(false);
  });
  it("준비 중 칸은 주소로 잡히지 않는다", () => {
    const pending = BUSINESS_NAV.flatMap((g) => g.items).filter((i) => i.pending);
    expect(pending.length).toBeGreaterThan(0);
    for (const p of pending) expect(p.href.startsWith("#")).toBe(true);
  });
});

describe("메뉴 정의", () => {
  it("일반은 5묶음(홈·내 돈·세금·물어보기·더 보기), 비즈니스는 7묶음", () => {
    expect(PERSONAL_NAV).toHaveLength(5);
    expect(PERSONAL_NAV.map((g) => g.id)).toEqual(["home", "money", "tax", "ask", "more"]);
    expect(BUSINESS_NAV).toHaveLength(7);
  });
  it("지금 있는 화면은 두 모드 중 적어도 한 곳 메뉴에 있다", () => {
    const pages = ["/", "/timeline", "/accounts", "/settle", "/calendar", "/goals", "/holdings", "/invest", "/markets", "/flows", "/practice", "/practice/learn", "/realty", "/statements", "/fundamentals", "/profile", "/tax", "/accounting", "/news", "/opinions", "/chat", "/erp"];
    for (const p of pages) {
      const inAny = !isHiddenInMode("personal", p) || !isHiddenInMode("business", p);
      expect(inAny, p).toBe(true);
    }
  });
  it("돈의 흐름은 일반 더 보기·비즈니스 시장", () => {
    expect(activeNav("personal", "/flows")?.group.id).toBe("more");
    expect(activeNav("business", "/flows")?.group.id).toBe("market");
  });
  it("차트 복기는 일반 더 보기·비즈니스 투자·기업", () => {
    expect(activeNav("personal", "/practice")?.group.id).toBe("more");
    expect(activeNav("business", "/practice")?.group.id).toBe("corp");
  });
  it("차트 배우기는 차트 복기보다 긴 주소를 고른다", () => {
    expect(activeNav("personal", "/practice/learn")?.item.href).toBe("/practice/learn");
    expect(activeNav("business", "/practice/learn")?.item.label).toBe("차트 배우기");
    expect(activeNav("personal", "/practice")?.item.href).toBe("/practice");
  });
});
