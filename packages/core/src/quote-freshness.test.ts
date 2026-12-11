import { describe, expect, it } from "vitest";
import {
  hasPeriodQuoteCoverage,
  quoteBackfillStart,
  quoteFreshness,
  quoteFreshnessByItem,
  quoteStaleItemsMessage,
  quoteStaleMessage,
  weekdaysBetween,
} from "./quote-freshness";

describe("quoteFreshnessByItem", () => {
  it("업비트만 최신이고 Yahoo가 멈추면 Yahoo 종목을 센다", () => {
    const r = quoteFreshnessByItem(
      [
        { id: "btc", lastDate: "2026-12-11" },
        { id: "005930", lastDate: "2026-11-27" },
        { id: "aapl", lastDate: "2026-11-26" },
        { id: "none", lastDate: null },
      ],
      "2026-12-11",
    );
    expect(r).toEqual({ staleCount: 2, oldest: "2026-11-26", staleIds: ["005930", "aapl"] });
    expect(quoteStaleItemsMessage(r.staleCount, r.oldest!)).toBe("시세가 멈춘 종목 2개(가장 오래된 2026-11-26)");
  });
  it("모두 최신이면 0", () => {
    expect(quoteFreshnessByItem([{ id: "a", lastDate: "2026-12-10" }], "2026-12-11")).toEqual({ staleCount: 0, oldest: null, staleIds: [] });
  });
});

describe("hasPeriodQuoteCoverage", () => {
  // 1개월 급등: since 2026-11-11(수), today 2026-12-11(금)
  it("시작·끝 5평일 안이면 true", () => {
    expect(hasPeriodQuoteCoverage("2026-11-11", "2026-12-11", "2026-11-11", "2026-12-11")).toBe(true);
    expect(hasPeriodQuoteCoverage("2026-11-18", "2026-12-04", "2026-11-11", "2026-12-11")).toBe(true);
  });
  it("수집을 중간에 시작했으면 false", () => {
    expect(hasPeriodQuoteCoverage("2026-11-19", "2026-12-11", "2026-11-11", "2026-12-11")).toBe(false);
  });
  it("마지막 종가가 오래됐으면 false", () => {
    expect(hasPeriodQuoteCoverage("2026-11-11", "2026-12-03", "2026-11-11", "2026-12-11")).toBe(false);
    expect(hasPeriodQuoteCoverage(null, "2026-12-11", "2026-11-11", "2026-12-11")).toBe(false);
  });
});

describe("weekdaysBetween", () => {
  it("주말은 세지 않는다", () => {
    // 2026-11-27 금 → 2026-11-30 월
    expect(weekdaysBetween("2026-11-27", "2026-11-30")).toBe(1);
    expect(weekdaysBetween("2026-11-27", "2026-11-29")).toBe(0);
  });
  it("같은 날·역순은 0", () => {
    expect(weekdaysBetween("2026-12-10", "2026-12-10")).toBe(0);
    expect(weekdaysBetween("2026-12-10", "2026-12-01")).toBe(0);
  });
});

describe("quoteFreshness", () => {
  it("7영업일까지는 ok, 넘으면 stale", () => {
    expect(quoteFreshness("2026-11-27", "2026-12-08")).toEqual({ status: "ok", asOf: "2026-11-27", businessDaysBehind: 7 });
    expect(quoteFreshness("2026-11-27", "2026-12-09").status).toBe("stale");
    expect(quoteFreshness("2026-11-27", "2026-12-10")).toEqual({ status: "stale", asOf: "2026-11-27", businessDaysBehind: 9 });
  });
  it("기준일이 없으면 empty", () => {
    expect(quoteFreshness(null, "2026-12-10").status).toBe("empty");
    expect(quoteFreshness("bad", "2026-12-10").status).toBe("empty");
  });
  it("문구", () => {
    expect(quoteStaleMessage("2026-11-27")).toBe("시세가 2026-11-27에서 멈춰 있어요");
  });
});

describe("quoteBackfillStart", () => {
  it("다음 영업일 시세면 채우지 않는다", () => {
    expect(quoteBackfillStart("2026-12-09", "2026-12-10")).toBeNull();
    expect(quoteBackfillStart("2026-11-27", "2026-11-30")).toBeNull();
    expect(quoteBackfillStart("2026-12-10", "2026-12-10")).toBeNull();
  });
  it("평일이 비면 마지막 저장일 다음 날부터", () => {
    expect(quoteBackfillStart("2026-11-27", "2026-12-10")).toBe("2026-11-28");
  });
  it("오래 비었거나 시세가 없으면 maxDays 전부터", () => {
    expect(quoteBackfillStart("2026-01-02", "2026-12-10", 90)).toBe("2026-09-11");
    expect(quoteBackfillStart(null, "2026-12-10", 90)).toBe("2026-09-11");
  });
});
