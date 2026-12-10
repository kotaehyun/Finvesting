import { describe, expect, it } from "vitest";
import {
  dartSegmentNamesFallback,
  isKsicFinanceIndustry,
  parseDartXbrlKoLabels,
  parseDartXbrlOperatingSegments,
  pickDartAnnualReceipt,
} from "./dart-xbrl-segments";

describe("pickDartAnnualReceipt", () => {
  it("사업보고서 (연도.월) 접수번호를 고른다", () => {
    expect(pickDartAnnualReceipt([
      { report_nm: "분기보고서 (2024.09)", rcept_no: "1" },
      { report_nm: "사업보고서 (2024.12)", rcept_no: "20250311001085" },
    ], 2024)).toBe("20250311001085");
  });
});

describe("parseDartXbrlOperatingSegments", () => {
  const lab = `
<link:label id="Label_label_entity00126380_DxDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember_ko">DX 부문 [구성요소]</link:label>
<link:label id="Label_label_entity00126380_DxDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember_ko_1">DX 부문</link:label>
<link:label id="Label_label_entity00126380_DsDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember_ko_1">DS부문</link:label>
`;

  it("한글 라벨은 구성요소 없는 쪽", () => {
    const m = parseDartXbrlKoLabels(lab);
    expect(m.get("DxDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember")).toBe("DX 부문");
  });

  it("연결·영업부문 Revenue만", () => {
    const instance = `
<xbrli:context id="c_dx"><xbrli:startDate>2024-01-01</xbrli:startDate><xbrli:endDate>2024-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="a">ifrs-full:ConsolidatedMember</xbrldi:explicitMember>
<xbrldi:explicitMember dimension="b">entity00126380:DxDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember</xbrldi:explicitMember>
</xbrli:context>
<xbrli:context id="c_ds"><xbrli:startDate>2024-01-01</xbrli:startDate><xbrli:endDate>2024-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="a">ifrs-full:ConsolidatedMember</xbrldi:explicitMember>
<xbrldi:explicitMember dimension="b">entity00126380:DsDivisionMemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember</xbrldi:explicitMember>
</xbrli:context>
<xbrli:context id="c_adj"><xbrli:endDate>2024-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="a">ifrs-full:ConsolidatedMember</xbrldi:explicitMember>
<xbrldi:explicitMember dimension="b">ifrs-full:MaterialReconcilingItemsMember</xbrldi:explicitMember>
</xbrli:context>
<ifrs-full:Revenue contextRef="c_dx">174887683000000</ifrs-full:Revenue>
<ifrs-full:Revenue contextRef="c_ds">111065950000000</ifrs-full:Revenue>
<ifrs-full:Revenue contextRef="c_adj">-100</ifrs-full:Revenue>
`;
    const rows = parseDartXbrlOperatingSegments({ instanceXml: instance, labKoXml: lab, fiscalYear: 2024 });
    expect(rows).toEqual([
      { name: "DX 부문", amount: 174887683000000 },
      { name: "DS부문", amount: 111065950000000 },
    ]);
  });

  it("SegmentsAxis 제품 세분화도 인식", () => {
    const instance = `
<xbrli:context id="c_dram"><xbrli:endDate>2024-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="a">ifrs-full:ConsolidatedMember</xbrldi:explicitMember>
<xbrldi:explicitMember dimension="b">entity00164779:DramMemberOfSegmentsMemberOfDisclosureOfRevenueFromContractsWithCustomersByProductAndServiceTypesAbstractAbstractTableOfMember</xbrldi:explicitMember>
</xbrli:context>
<ifrs-full:Revenue contextRef="c_dram">44731664000000</ifrs-full:Revenue>
`;
    const lab = `<link:label id="Label_label_entity00164779_DramMemberOfSegmentsMemberOfDisclosureOfRevenueFromContractsWithCustomersByProductAndServiceTypesAbstractAbstractTableOfMember_ko_1">DRAM</link:label>`;
    expect(parseDartXbrlOperatingSegments({ instanceXml: instance, labKoXml: lab, fiscalYear: 2024 }))
      .toEqual([{ name: "DRAM", amount: 44731664000000 }]);
  });

  it("Revenue가 없는 금융지주는 보고부문 이름만, 금액은 null", () => {
    const m = "entity00688996:BankingBusinessOfReportableSegmentsMemberOfOverallSegmentInformationAndBusinessSegmentsTableOfMember";
    const instance = `
<xbrli:context id="c_bank"><xbrli:startDate>2025-01-01</xbrli:startDate><xbrli:endDate>2025-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="b">${m}</xbrldi:explicitMember>
</xbrli:context>
<xbrli:context id="c_bank_prev"><xbrli:startDate>2024-01-01</xbrli:startDate><xbrli:endDate>2024-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="b">${m}</xbrldi:explicitMember>
</xbrli:context>
<ifrs-full:RevenueFromInterest contextRef="c_bank">1000</ifrs-full:RevenueFromInterest>
`;
    const lab = `<link:label id="Label_label_entity00688996_BankingBusinessOfReportableSegmentsMemberOfOverallSegmentInformationAndBusinessSegmentsTableOfMember_ko_1">은행부문</link:label>`;
    expect(parseDartXbrlOperatingSegments({ instanceXml: instance, labKoXml: lab, fiscalYear: 2025, namesOnlyFallback: "holding" }))
      .toEqual([{ name: "은행부문", amount: null }]);
  });

  it("금융업이 아니면 부문 매출을 못 읽어도 이름만 채우지 않는다", () => {
    const instance = `
<xbrli:context id="c_bank"><xbrli:endDate>2025-12-31</xbrli:endDate>
<xbrldi:explicitMember dimension="b">entity1:BankingBusinessOfReportableSegmentsMemberOfX</xbrldi:explicitMember>
</xbrli:context>
`;
    expect(parseDartXbrlOperatingSegments({ instanceXml: instance, fiscalYear: 2025 })).toEqual([]);
  });

  it("KSIC 금융 및 보험업(64~66), 지주회사 64992 제외", () => {
    expect(isKsicFinanceIndustry("64992")).toBe(false);
    expect(isKsicFinanceIndustry("6411")).toBe(true);
    expect(isKsicFinanceIndustry("65121")).toBe(true);
    expect(isKsicFinanceIndustry("264")).toBe(false);
    expect(isKsicFinanceIndustry(null)).toBe(false);
  });

  it("하나 형식(영업부문 표의 OfSegmentsMember)은 인식하고 사업결합 조정·시장위험 표 멤버는 제외", () => {
    const ctx = (id: string, member: string) =>
      `<xbrli:context id="${id}"><xbrli:endDate>2025-12-31</xbrli:endDate><xbrldi:explicitMember dimension="b">${member}</xbrldi:explicitMember></xbrli:context>`;
    const instance = [
      ctx("a", "entity00547583:BankSegmentsMemberOfSegmentsMemberOfDisclosureOfSignificantNonCashTransactionsIncludedInIncomeOfOperatingSegmentsTableOfMember"),
      ctx("b", "entity00547583:HanaCardMemberOfSegmentsMemberOfMarketRiskAtNontradingPositionTableOfMember"),
      ctx("c", "entity00382199:AmountsRecognizedInABusinessCombinationOfSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember"),
    ].join("\n");
    const lab = `<link:label id="Label_label_entity00547583_BankSegmentsMemberOfSegmentsMemberOfDisclosureOfSignificantNonCashTransactionsIncludedInIncomeOfOperatingSegmentsTableOfMember_ko_1">은행부문</link:label>`;
    expect(parseDartXbrlOperatingSegments({ instanceXml: instance, labKoXml: lab, fiscalYear: 2025, namesOnlyFallback: "holding" }))
      .toEqual([{ name: "은행부문", amount: null }]);
  });

  describe("T1 지주회사 64992 판별", () => {
    const ctx = (id: string, member: string) =>
      `<xbrli:context id="${id}"><xbrli:endDate>2025-12-31</xbrli:endDate><xbrldi:explicitMember dimension="b">${member}</xbrldi:explicitMember></xbrli:context>`;
    const holdingXml = (members: string[]) => members.map((m, i) => ctx(`c${i}`, m)).join("\n");

    it("업종 → 대체 경로 종류", () => {
      expect(dartSegmentNamesFallback("64992")).toBe("holding");
      expect(dartSegmentNamesFallback("6411")).toBe("finance");
      expect(dartSegmentNamesFallback("65110")).toBe("finance");
      expect(dartSegmentNamesFallback("2612")).toBeUndefined();
    });

    it("64992 비금융 지주(부문 Revenue 없음, 은행 부문 없음) → []", () => {
      const instance = holdingXml(["entity1:BatteryMaterialsOfReportableSegmentsMemberOfX"]);
      const lab = `<link:label id="Label_label_entity1_BatteryMaterialsOfReportableSegmentsMemberOfX_ko_1">전지재료사업</link:label>`;
      expect(parseDartXbrlOperatingSegments({
        instanceXml: instance, labKoXml: lab, fiscalYear: 2025, namesOnlyFallback: dartSegmentNamesFallback("64992"),
      })).toEqual([]);
    });

    it("64992 금융지주(보고부문에 은행) → 이름만", () => {
      const instance = holdingXml([
        "entity2:BankingSegmentOfReportableSegmentsMemberOfX",
        "entity2:SecuritiesSegmentOfReportableSegmentsMemberOfX",
      ]);
      const lab = [
        `<link:label id="Label_label_entity2_BankingSegmentOfReportableSegmentsMemberOfX_ko_1">은행 부문</link:label>`,
        `<link:label id="Label_label_entity2_SecuritiesSegmentOfReportableSegmentsMemberOfX_ko_1">증권 부문</link:label>`,
      ].join("\n");
      expect(parseDartXbrlOperatingSegments({
        instanceXml: instance, labKoXml: lab, fiscalYear: 2025, namesOnlyFallback: dartSegmentNamesFallback("64992"),
      })).toEqual([{ name: "은행 부문", amount: null }, { name: "증권 부문", amount: null }]);
    });

    it("6411 은행 → 이름만(은행 부문 이름이 없어도)", () => {
      const instance = holdingXml(["entity3:RetailOfReportableSegmentsMemberOfX"]);
      const lab = `<link:label id="Label_label_entity3_RetailOfReportableSegmentsMemberOfX_ko_1">가계금융</link:label>`;
      expect(parseDartXbrlOperatingSegments({
        instanceXml: instance, labKoXml: lab, fiscalYear: 2025, namesOnlyFallback: dartSegmentNamesFallback("6411"),
      })).toEqual([{ name: "가계금융", amount: null }]);
    });
  });
});
