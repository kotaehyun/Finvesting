import { describe, expect, it } from "vitest";
import {
  groupCalendarByDay,
  monthGridMeta,
  taxFilingEventsForMonth,
  yearEndSimplifyNoticeForMonth,
} from "./money-calendar";
import { yearEndSimplifyStatus } from "./year-end-filing";

describe("taxFilingEventsForMonth", () => {
  it("5월에 종소세·양도 확정 시작·마감", () => {
    const e = taxFilingEventsForMonth("2026-05");
    expect(e.some((x) => x.title.includes("종합소득세") && x.scheduledOn === "2026-05-01")).toBe(true);
    expect(e.some((x) => x.title.includes("종합소득세") && x.scheduledOn === "2026-05-31")).toBe(true);
    expect(e.some((x) => x.title.includes("양도소득세 확정신고") && x.scheduledOn === "2026-05-31")).toBe(true);
    expect(e.every((x) => x.kind === "tax_filing" && x.article)).toBe(true);
    // 2026-05-31 = 일요일 → 마감 제목에 주말 안내
    expect(
      e.filter((x) => x.scheduledOn === "2026-05-31").every((x) => x.title.includes("주말")),
    ).toBe(true);
  });

  it("8월에 상반기 예정신고 마감·해당자만", () => {
    const e = taxFilingEventsForMonth("2026-08");
    expect(e).toHaveLength(1);
    expect(e[0]?.scheduledOn).toBe("2026-08-31");
    expect(e[0]?.title).toContain("상반기");
    expect(e[0]?.title).toContain("해당자만");
  });

  it("2월에 연말정산·원천징수영수증·하반기 예정신고", () => {
    const e = taxFilingEventsForMonth("2026-02");
    expect(e.some((x) => x.title.includes("연말정산") && x.article?.includes("제137조"))).toBe(true);
    expect(e.some((x) => x.title.includes("원천징수영수증") && x.scheduledOn === "2026-02-28")).toBe(true);
    expect(e.some((x) => x.title.includes("해당자만"))).toBe(true);
    // 2026-02-28 = 토요일
    expect(e.filter((x) => x.title.includes("마감")).every((x) => x.title.includes("주말"))).toBe(true);
  });

  it("2027-02-28 일요일 마감에 주말 안내·연말정산은 JSON 연도 밖이어도 조문은 표시", () => {
    const e = taxFilingEventsForMonth("2027-02");
    expect(e.some((x) => x.title.includes("연말정산") && x.title.includes("주말"))).toBe(true);
    expect(e.some((x) => x.title.includes("해당자만"))).toBe(true);
  });

  it("2026-01에 간소화 개통·최종자료", () => {
    const e = taxFilingEventsForMonth("2026-01");
    expect(e.some((x) => x.title.includes("간소화") && x.scheduledOn === "2026-01-15")).toBe(true);
    expect(e.some((x) => x.title.includes("최종") && x.scheduledOn === "2026-01-20")).toBe(true);
  });

  it("2027-01은 간소화 날짜가 발표 전이라 날짜를 만들지 않고 안내만", () => {
    expect(taxFilingEventsForMonth("2027-01")).toEqual([]);
    expect(yearEndSimplifyStatus(2027)).toBe("pending");
    expect(yearEndSimplifyNoticeForMonth("2027-01")).toBe("아직 발표 전");
  });

  it("2026-01은 날짜가 있어 안내 없음, 2월은 안내 없음", () => {
    expect(yearEndSimplifyStatus(2026)).toBe("ready");
    expect(yearEndSimplifyNoticeForMonth("2026-01")).toBeNull();
    expect(yearEndSimplifyNoticeForMonth("2027-02")).toBeNull();
    expect(yearEndSimplifyStatus(2028)).toBe("none");
  });

  it("다른 달은 비움", () => {
    expect(taxFilingEventsForMonth("2026-11")).toEqual([]);
  });
});

describe("groupCalendarByDay", () => {
  it("날짜순·같은 날 묶음", () => {
    const g = groupCalendarByDay([
      {
        kind: "recurring",
        title: "B",
        scheduledOn: "2026-11-10",
        amount: 1,
        actualAmount: null,
        href: "/",
      },
      {
        kind: "tax_filing",
        title: "A",
        scheduledOn: "2026-11-10",
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: "소득세법",
      },
      {
        kind: "recurring",
        title: "C",
        scheduledOn: "2026-11-05",
        amount: 1,
        actualAmount: null,
        href: "/",
      },
    ]);
    expect(g.map((x) => x.date)).toEqual(["2026-11-05", "2026-11-10"]);
    expect(g[1]?.items.map((i) => i.title)).toEqual(["A", "B"]);
  });
});

describe("monthGridMeta", () => {
  it("2026-11은 일요일이 1일", () => {
    // 2026-11-01 = Sunday UTC
    const m = monthGridMeta("2026-11");
    expect(m.daysInMonth).toBe(30);
    expect(m.startWeekday).toBe(0);
  });
});
