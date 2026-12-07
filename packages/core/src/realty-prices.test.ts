import { describe, expect, it } from "vitest";
import {
  ECOS_KB_PRICE_SPECS,
  ECOS_REB_PRICE_SPECS,
  ECOS_REB_REGIONS,
  ecosAllPriceMacroCodes,
  ecosRebPriceMacroCodes,
  packRealtyPriceSeries,
  priceMomSeries,
  priceTrendTone,
  rankRealtyPricesByMom,
} from "./realty-prices";

describe("realty-prices", () => {
  it("KB·부동산원 스펙 코드가 겹치지 않는다", () => {
    expect(ECOS_KB_PRICE_SPECS.length).toBeGreaterThanOrEqual(4);
    expect(ECOS_REB_REGIONS.some((r) => r.id === "seoul")).toBe(true);
    expect(ECOS_REB_PRICE_SPECS.length).toBe(ECOS_REB_REGIONS.length * 3);
    const codes = ecosAllPriceMacroCodes();
    expect(new Set(codes).size).toBe(codes.length);
    expect(ecosRebPriceMacroCodes().some((c) => c.includes("RENT"))).toBe(true);
  });

  it("전월비 시계열·추세", () => {
    const pts = [
      { date: "2026-01-01", value: 100 },
      { date: "2026-02-01", value: 101 },
      { date: "2026-03-01", value: 99 },
    ];
    const mom = priceMomSeries(pts);
    expect(mom).toHaveLength(2);
    expect(priceTrendTone(0.01)).toBe("up");
    expect(priceTrendTone(-0.01)).toBe("down");
  });

  it("pack·전월비 순위", () => {
    const spec = ECOS_REB_PRICE_SPECS.find((s) => s.id === "saleApt_jibang")!;
    const pts = [
      { date: "2025-12-01", value: 100 },
      { date: "2026-01-01", value: 99 },
    ];
    const pack = packRealtyPriceSeries(spec, pts, "reb");
    expect(pack.tone).toBe("down");
    expect(pack.regionLabel).toBe("지방");
    const ranked = rankRealtyPricesByMom([
      pack,
      packRealtyPriceSeries(
        ECOS_REB_PRICE_SPECS.find((s) => s.id === "saleApt_seoul")!,
        [
          { date: "2025-12-01", value: 100 },
          { date: "2026-01-01", value: 102 },
        ],
        "reb",
      ),
    ]);
    expect(ranked[0]!.region).toBe("seoul");
    expect(ranked[1]!.region).toBe("jibang");
  });

  it("priceMomSeries: 달이 빠진 구간은 전월비로 부르지 않는다", () => {
    const mom = priceMomSeries([
      { date: "2025-11-01", value: 100 },
      { date: "2025-12-01", value: 110 },
      { date: "2026-02-01", value: 121 },
      { date: "2026-03-01", value: 121 },
    ]);
    expect(mom.map((p) => p.date)).toEqual(["2025-12-01", "2026-03-01"]);
    expect(mom[0]!.value).toBeCloseTo(0.1);
    expect(mom[1]!.value).toBe(0);
  });
});
