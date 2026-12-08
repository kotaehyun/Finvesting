import { describe, expect, it } from "vitest";
import {
  THEMES,
  countMentionsByWeek,
  flowsCopyHasBannedPhrase,
  matchThemesForCompany,
  matchThemesForNews,
  mentionDelta,
  themeExposure,
  weekStartUtc,
} from "./themes";

describe("matchThemesForCompany", () => {
  it("업종 코드 앞자리로 반도체·전력·건설 매칭", () => {
    expect(matchThemesForCompany({ industryCode: "26112" }).themeIds).toContain("semiconductor");
    expect(matchThemesForCompany({ industryCode: "28112" }).themeIds).toContain("power");
    expect(matchThemesForCompany({ industryCode: "41200" }).themeIds).toContain("infra");
  });

  it("사업부문명 키워드로도 매칭", () => {
    const m = matchThemesForCompany({
      industryCode: null,
      segments: ["메모리 반도체 사업"],
    });
    expect(m.themeIds).toContain("semiconductor");
    expect(m.reasons.some((r) => r.reason.kind === "segment")).toBe(true);
  });
});

describe("matchThemesForNews", () => {
  it("영문 단어 경계: HBM은 매칭, CHBMX는 비매칭", () => {
    expect(matchThemesForNews({ title: "HBM 수요 증가" }).themeIds).toContain("semiconductor");
    expect(matchThemesForNews({ title: "CHBMX 부품" }).themeIds).not.toContain("semiconductor");
  });

  it("한글 키워드·조사", () => {
    expect(matchThemesForNews({ title: "전력망을 확충한다" }).themeIds).toContain("power");
    expect(matchThemesForNews({ title: "데이터센터 건설 수주" }).themeIds).toContain("infra");
  });
});

describe("countMentionsByWeek", () => {
  it("주간 버킷과 진행 중 표시", () => {
    const now = new Date("2026-12-08T12:00:00.000Z"); // 월
    const thisWeek = weekStartUtc(now);
    const rows = [
      { id: "1", title: "반도체 설비", summary: null, publishedAt: "2026-12-08T01:00:00.000Z" },
      { id: "2", title: "변압기 수출", summary: null, publishedAt: "2026-12-01T01:00:00.000Z" },
    ];
    const out = countMentionsByWeek(rows, 4, now);
    const semi = out.find((t) => t.themeId === "semiconductor")!;
    const power = out.find((t) => t.themeId === "power")!;
    expect(semi.weeks).toHaveLength(4);
    expect(semi.weeks.at(-1)?.weekStart).toBe(thisWeek);
    expect(semi.weeks.at(-1)?.inProgress).toBe(true);
    expect(semi.weeks.at(-1)?.count).toBe(1);
    expect(power.weeks.some((w) => w.count === 1)).toBe(true);
    const d = mentionDelta(semi.weeks);
    expect(d.thisWeek).toBe(1);
  });
});

describe("themeExposure", () => {
  it("겹침 시 각 테마에 전액, 시세 없음은 합계 제외", () => {
    const { rows, totalWithQuote, hasOverlap } = themeExposure([
      {
        instrumentId: "a",
        symbol: "0001",
        name: "겹침종목",
        marketValue: 1_000_000,
        themeIds: ["semiconductor", "power"],
      },
      {
        instrumentId: "b",
        symbol: "0002",
        name: "시세없음",
        marketValue: null,
        themeIds: ["infra"],
      },
    ]);
    expect(hasOverlap).toBe(true);
    expect(totalWithQuote).toBe(1_000_000);
    const semi = rows.find((r) => r.themeId === "semiconductor")!;
    const power = rows.find((r) => r.themeId === "power")!;
    const infra = rows.find((r) => r.themeId === "infra")!;
    expect(semi.marketValue).toBe(1_000_000);
    expect(power.marketValue).toBe(1_000_000);
    expect(semi.overlap).toBe(true);
    expect(infra.missingQuoteCount).toBe(1);
    expect(infra.marketValue).toBe(0);
  });
});

describe("flowsCopyHasBannedPhrase", () => {
  it("면책 문구의 「추천」은 허용하고, 그 밖의 추천·매수 등은 잡는다", () => {
    expect(flowsCopyHasBannedPhrase("기사 수와 시세를 모은 화면입니다. 종목 추천이 아닙니다.")).toBeNull();
    expect(flowsCopyHasBannedPhrase("반도체는 유망합니다. 기사 수와 시세를 모은 화면입니다. 종목 추천이 아닙니다.")).toBe(
      "유망",
    );
    expect(flowsCopyHasBannedPhrase("매수 타이밍")).toBe("매수");
  });
  it("테마 정의·라벨에 금지 문구가 없다", () => {
    for (const t of THEMES) {
      expect(flowsCopyHasBannedPhrase(`${t.label} ${t.note} ${t.newsKeywords.join(" ")}`)).toBeNull();
    }
  });
});
