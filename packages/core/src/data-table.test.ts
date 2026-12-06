import { describe, expect, it } from "vitest";
import {
  buildDataTableCsv,
  buildSettleCategoryCompare,
  filterDataTableRows,
  sortDataTableRows,
} from "./data-table";

const cols = [
  { key: "name", title: "이름", sortable: true },
  { key: "amt", title: "금액", sortable: true, numeric: true },
] as const;

describe("sortDataTableRows", () => {
  const rows = [
    { name: "식비", amt: 50_000 },
    { name: "주거", amt: 200_000 },
    { name: "교통", amt: 30_000 },
  ];
  it("숫자 내림차순", () => {
    const sorted = sortDataTableRows(rows, { key: "amt", dir: "desc" }, [...cols]);
    expect(sorted.map((r) => r.name)).toEqual(["주거", "식비", "교통"]);
  });
  it("문자 오름차순", () => {
    const sorted = sortDataTableRows(rows, { key: "name", dir: "asc" }, [...cols]);
    expect(sorted.map((r) => r.name)).toEqual(["교통", "식비", "주거"]);
  });
});

describe("buildDataTableCsv", () => {
  it("BOM과 헤더·행", () => {
    const csv = buildDataTableCsv(
      [...cols],
      [{ name: "식비", amt: 50000 }],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("이름,금액");
    expect(csv).toContain("식비,50000");
  });
  it("콤마 이스케이프", () => {
    const csv = buildDataTableCsv(
      [{ key: "n", title: "항목" }],
      [{ n: "a,b" }],
    );
    expect(csv).toContain('"a,b"');
  });
  it("decimal은 값 그대로, int는 반올림 정수", () => {
    const csv = buildDataTableCsv(
      [
        { key: "qty", title: "수량", numeric: true },
        { key: "rate", title: "비율", numeric: true },
        { key: "amt", title: "금액", numeric: true, csv: "int" },
      ],
      [{ qty: 1.5, rate: 1.25, amt: 1_632_870.4 }],
    );
    expect(csv).toContain("1.5,1.25,1632870");
  });
  it("numeric 기본 csv는 decimal", () => {
    const csv = buildDataTableCsv(
      [{ key: "n", title: "값", numeric: true }],
      [{ n: 1.5 }],
    );
    expect(csv).toContain("1.5");
  });
  it("문자 열 수식 주입 방지", () => {
    const csv = buildDataTableCsv(
      [{ key: "n", title: "종목" }],
      [{ n: "=cmd|'/c calc'!A0" }, { n: "+1-555" }, { n: "@sum" }],
    );
    expect(csv).toContain("'=cmd|'/c calc'!A0");
    expect(csv).toContain("'+1-555");
    expect(csv).toContain("'@sum");
  });
});

describe("filterDataTableRows", () => {
  it("보이는 열만 검색", () => {
    const rows = [{ name: "식비", amt: 1 }, { name: "주거", amt: 2 }];
    expect(filterDataTableRows(rows, "식", ["name"])).toHaveLength(1);
    expect(filterDataTableRows(rows, "9", ["name"])).toHaveLength(0);
  });
});

describe("buildSettleCategoryCompare", () => {
  it("증감·증감률", () => {
    const rows = buildSettleCategoryCompare({
      current: [{ category: "food", amount: 120, count: 3 }],
      prev: [{ category: "food", amount: 100, count: 2 }],
      yearAgo: [{ category: "food", amount: 80, count: 1 }],
    });
    expect(rows[0]!.delta).toBe(20);
    expect(rows[0]!.deltaRate).toBeCloseTo(0.2);
    expect(rows[0]!.yearAgo).toBe(80);
    expect(rows[0]!.count).toBe(3);
  });
  it("전월 원장 있음·분류 없음 → prev=0·delta=current", () => {
    const rows = buildSettleCategoryCompare({
      current: [{ category: "food", amount: 120, count: 1 }],
      prev: [],
      yearAgo: null,
    });
    expect(rows[0]!.prev).toBe(0);
    expect(rows[0]!.delta).toBe(120);
    expect(rows[0]!.yearAgo).toBeNull();
  });
  it("전월 원장 없음(null) → prev·delta null", () => {
    const rows = buildSettleCategoryCompare({
      current: [{ category: "food", amount: 120, count: 1 }],
      prev: null,
      yearAgo: null,
    });
    expect(rows[0]!.prev).toBeNull();
    expect(rows[0]!.delta).toBeNull();
  });
});
