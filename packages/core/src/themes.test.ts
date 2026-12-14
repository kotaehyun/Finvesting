import { describe, expect, it } from "vitest";
import {
  THEMES,
  countMentionsByWeek,
  flowsCopyHasBannedPhrase,
  matchThemesForCompany,
  matchThemesForNews,
  mentionDelta,
  mergeThemeCatalog,
  parseThemeKeywords,
  rankThemeLeaders,
  rankThemeSurging,
  themeExposure,
  validateUserThemeInput,
  weekStartKst,
} from "./themes";

describe("user theme helpers", () => {
  it("키워드 파싱·검증", () => {
    expect(parseThemeKeywords("로봇, 휴머노이드\n로봇")).toEqual(["로봇", "휴머노이드"]);
    expect(validateUserThemeInput({ label: "로봇", group: "crowded", newsKeywords: ["로봇"] }).ok).toBe(true);
    expect(validateUserThemeInput({ label: "유망주", group: "crowded", newsKeywords: ["로봇"] }).ok).toBe(false);
  });

  it("사용자 테마를 카탈로그에 합치면 뉴스 매칭된다", () => {
    const catalog = mergeThemeCatalog(THEMES, [
      {
        id: "user-robot",
        label: "로봇",
        group: "crowded",
        ksicPrefixes: [],
        newsKeywords: ["휴머노이드"],
        segmentKeywords: ["로봇"],
        note: "test",
        kind: "user",
      },
    ]);
    expect(matchThemesForNews({ title: "휴머노이드 공개" }, catalog).themeIds).toContain("user-robot");
  });
});

describe("matchThemesForCompany", () => {
  it("업종 코드 앞자리로 주요 테마 매칭", () => {
    expect(matchThemesForCompany({ industryCode: "26112" }).themeIds).toContain("semiconductor");
    expect(matchThemesForCompany({ industryCode: "28202" }).themeIds).toContain("battery");
    expect(matchThemesForCompany({ industryCode: "21211" }).themeIds).toContain("bio");
    expect(matchThemesForCompany({ industryCode: "30121" }).themeIds).toContain("auto");
    expect(matchThemesForCompany({ industryCode: "58221" }).themeIds).toContain("internet");
    expect(matchThemesForCompany({ industryCode: "64100" }).themeIds).toContain("finance");
    expect(matchThemesForCompany({ industryCode: "31111" }).themeIds).toContain("defense");
    expect(matchThemesForCompany({ industryCode: "28112" }).themeIds).toContain("power");
    expect(matchThemesForCompany({ industryCode: "41200" }).themeIds).toContain("infra");
  });

  it("미국 SIC 코드는 KSIC 접두어로 매칭하지 않는다 (SIC 2834 의약품 ≠ KSIC 283 전력)", () => {
    expect(matchThemesForCompany({ industryCode: "2834" }).themeIds).toContain("power");
    expect(matchThemesForCompany({ industryCode: "2834", industryCodeSystem: "sic" }).themeIds).toEqual([]);
    expect(
      matchThemesForCompany({ industryCode: "2834", industryCodeSystem: "sic", segments: ["바이오 의약품"] }).themeIds,
    ).toEqual(["bio"]);
  });

  it("KSIC 29271·651, 사업부문 DS부문 매칭", () => {
    expect(matchThemesForCompany({ industryCode: "29271" }).themeIds).toEqual(["semiconductor"]);
    expect(matchThemesForCompany({ industryCode: "65121" }).themeIds).toEqual(["finance"]);
    expect(matchThemesForCompany({ industryCode: "264", segments: ["DX 부문", "DS부문"] }).themeIds).toEqual(["semiconductor"]);
    expect(matchThemesForCompany({ industryCode: "2629" }).themeIds).toEqual([]);
  });

  it("사업부문 「건설」은 이름 전체가 같을 때만 (「건설공사」 제외)", () => {
    expect(matchThemesForCompany({ industryCode: "2611", segments: ["반도체", "합금철", "부동산", "건설공사"] }).themeIds).not.toContain(
      "infra",
    );
    expect(matchThemesForCompany({ industryCode: "2611", segments: ["건설공사"] }).themeIds).not.toContain("infra");
    expect(matchThemesForCompany({ industryCode: null, segments: ["건설"] }).themeIds).toContain("infra");
    expect(matchThemesForCompany({ industryCode: "41200", segments: ["건설공사"] }).themeIds).toContain("infra");
    expect(matchThemesForCompany({ industryCode: null, segments: ["토목"] }).themeIds).toContain("infra");
    expect(matchThemesForNews({ title: "데이터센터 건설 수주" }).themeIds).toContain("infra");
  });

  it("금융 사업부문 키워드는 은행·보험·증권만 (「비금융업」·자동차 「금융」 제외)", () => {
    expect(matchThemesForCompany({ industryCode: "63120", segments: ["비금융업", "금융업"] }).themeIds).not.toContain("finance");
    expect(matchThemesForCompany({ industryCode: "30121", segments: ["차량", "금융", "기타"] }).themeIds).not.toContain("finance");
    expect(matchThemesForCompany({ industryCode: "64992", segments: ["은행 부문", "증권 부문"] }).themeIds).toContain("finance");
    expect(matchThemesForCompany({ industryCode: "64992", segments: ["전지재료사업", "기타사업"] }).themeIds).not.toContain("finance");
  });

  it("업종 대표 vs 테마·수급 그룹", () => {
    expect(THEMES.filter((t) => t.group === "leaders").map((t) => t.id)).toEqual([
      "semiconductor",
      "auto",
      "internet",
      "finance",
    ]);
    expect(THEMES.filter((t) => t.group === "crowded").map((t) => t.id)).toEqual([
      "battery",
      "bio",
      "defense",
      "power",
      "infra",
    ]);
  });

  it("사업부문명 키워드로도 매칭", () => {
    const m = matchThemesForCompany({
      industryCode: null,
      segments: ["메모리 반도체 매출"],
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

  it("excludeKeywords가 있으면 그 테마 키워드 매칭을 무시", () => {
    expect(matchThemesForNews({ title: "수출 전선에 긴장" }).themeIds).not.toContain("power");
    expect(matchThemesForNews({ title: "경기 전선 악화" }).themeIds).not.toContain("power");
    expect(matchThemesForNews({ title: "전선을 교체한다" }).themeIds).not.toContain("power");
    expect(matchThemesForNews({ title: "건설적 대화" }).themeIds).not.toContain("infra");
    expect(matchThemesForNews({ title: "변압기·전선 수주" }).themeIds).toContain("power");
    expect(matchThemesForNews({ title: "SOC 건설 착공" }).themeIds).toContain("infra");
  });
});

describe("weekStartKst", () => {
  it("월요일 03:00 KST 기사는 그 주(월요일)로 잡힌다", () => {
    // 2026-12-07은 월요일. 월 03:00 KST = 2026-12-06T18:00:00.000Z
    const mon0300Kst = new Date("2026-12-06T18:00:00.000Z");
    expect(weekStartKst(mon0300Kst)).toBe("2026-12-07");
  });

  it("일요일 23:00 KST는 그 주의 월요일로", () => {
    // 2026-12-13 일 23:00 KST = 2026-12-13T14:00:00.000Z → 주 시작 2026-12-07
    const sun2300Kst = new Date("2026-12-13T14:00:00.000Z");
    expect(weekStartKst(sun2300Kst)).toBe("2026-12-07");
  });
});

describe("countMentionsByWeek", () => {
  it("주간 버킷과 진행 중 표시", () => {
    const now = new Date("2026-12-08T12:00:00.000Z"); // 화(KST 21:00) — 주 시작 2026-12-07
    const thisWeek = weekStartKst(now);
    expect(thisWeek).toBe("2026-12-07");
    const rows = [
      { id: "1", title: "반도체 설비", summary: null, publishedAt: "2026-12-07T01:00:00.000Z" },
      { id: "2", title: "변압기 수출", summary: null, publishedAt: "2026-11-30T01:00:00.000Z" },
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

  it("월요일 03:00 KST 기사는 이번 주에 센다", () => {
    const now = new Date("2026-12-08T15:00:00.000Z"); // 수 00:00 KST, 주 시작 12-07
    const rows = [
      {
        id: "1",
        title: "반도체 설비",
        summary: null,
        publishedAt: "2026-12-06T18:00:00.000Z", // 월 03:00 KST
      },
    ];
    const out = countMentionsByWeek(rows, 4, now);
    const semi = out.find((t) => t.themeId === "semiconductor")!;
    expect(semi.weeks.at(-1)?.weekStart).toBe("2026-12-07");
    expect(semi.weeks.at(-1)?.count).toBe(1);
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

describe("rankThemeLeaders / rankThemeSurging", () => {
  const sample = [
    {
      instrumentId: "a",
      symbol: "1",
      name: "시총대",
      reason: "업종",
      marketCap: 300,
      marketCapAsOf: "2026-12-01",
      periodReturn: 0.1,
      quoteAsOf: "2026-12-08",
    },
    {
      instrumentId: "b",
      symbol: "2",
      name: "시세없음",
      reason: "업종",
      marketCap: 200,
      marketCapAsOf: "2026-12-01",
      periodReturn: null,
      quoteAsOf: null,
    },
    {
      instrumentId: "c",
      symbol: "3",
      name: "하락",
      reason: "업종",
      marketCap: null,
      marketCapAsOf: null,
      periodReturn: -0.2,
      quoteAsOf: "2026-12-08",
    },
    {
      instrumentId: "d",
      symbol: "4",
      name: "상승소",
      reason: "업종",
      marketCap: 100,
      marketCapAsOf: "2026-11-30",
      periodReturn: 0.05,
      quoteAsOf: "2026-12-07",
    },
  ];

  it("시총 없으면 leaders에서 제외", () => {
    const { rows, marketCapAsOf } = rankThemeLeaders(sample, 5);
    expect(rows.map((r) => r.symbol)).toEqual(["1", "2", "4"]);
    expect(marketCapAsOf).toBe("2026-12-01");
  });

  it("시세 없는 기업·하락만 있으면 surging 빈 배열", () => {
    expect(rankThemeSurging([{ ...sample[1]! }, { ...sample[2]! }], 5).rows).toEqual([]);
  });

  it("surging은 상승률 상위만, 시세 없음 제외", () => {
    const { rows, quoteAsOf } = rankThemeSurging(sample, 5);
    expect(rows.map((r) => r.symbol)).toEqual(["1", "4"]);
    expect(rows[0]?.periodReturn).toBe(0.1);
    expect(quoteAsOf).toBe("2026-12-08");
  });
});

describe("flowsCopyHasBannedPhrase", () => {
  it("면책 문구의 「추천」은 허용하고, 추천·매수는 잡는다. 급등·대표는 허용", () => {
    expect(flowsCopyHasBannedPhrase("기사 수와 시세를 모은 화면입니다. 종목 추천이 아닙니다.")).toBeNull();
    expect(flowsCopyHasBannedPhrase("반도체는 유망합니다. 기사 수와 시세를 모은 화면입니다. 종목 추천이 아닙니다.")).toBe(
      "유망",
    );
    expect(flowsCopyHasBannedPhrase("매수 타이밍")).toBe("매수");
    expect(flowsCopyHasBannedPhrase("급등 (1개월)")).toBeNull();
    expect(flowsCopyHasBannedPhrase("대표 (시가총액 기준)")).toBeNull();
  });
  it("테마 정의·라벨에 금지 문구가 없다", () => {
    for (const t of THEMES) {
      expect(flowsCopyHasBannedPhrase(`${t.label} ${t.note} ${t.newsKeywords.join(" ")}`)).toBeNull();
    }
  });
});
