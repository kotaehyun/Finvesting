import { describe, expect, it } from "vitest";
import { outsideCompanyPicks, outsideCompanyPicksLine } from "./flows-outside-picks";

describe("outsideCompanyPicks", () => {
  it("구성 기업 심볼에 있는 고른 종목은 뺀다", () => {
    const rows = outsideCompanyPicks(
      ["005930", "000660"],
      [
        { symbol: "005930", name: "삼성전자" },
        { symbol: "PLTR", name: "Palantir Technologies Inc." },
      ],
    );
    expect(rows).toEqual([{ symbol: "PLTR", name: "Palantir Technologies Inc." }]);
  });

  it("같은 심볼은 한 번만 남긴다", () => {
    const rows = outsideCompanyPicks([], [
      { symbol: "PLTR", name: "Palantir" },
      { symbol: "PLTR", name: "Palantir" },
    ]);
    expect(rows).toHaveLength(1);
  });
});

describe("outsideCompanyPicksLine", () => {
  it("없으면 줄을 만들지 않는다", () => {
    expect(outsideCompanyPicksLine([])).toBeNull();
  });

  it("개수와 이름·심볼을 적는다", () => {
    expect(
      outsideCompanyPicksLine([{ symbol: "PLTR", name: "Palantir Technologies Inc." }]),
    ).toBe("구성 기업 밖에서 고른 종목 1개: Palantir Technologies Inc. PLTR");
  });
});
