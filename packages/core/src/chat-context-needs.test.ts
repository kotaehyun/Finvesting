import { describe, expect, it } from "vitest";
import { chatContextNeeds } from "./chat-context-needs";

describe("chatContextNeeds", () => {
  it("순자산 질문은 자산·보유만", () => {
    const n = chatContextNeeds("내 순자산과 투자 비중을 알려줘.");
    expect(n.assets).toBe(true);
    expect(n.holdings).toBe(true);
    expect(n.news).toBe(false);
    expect(n.statements).toBe(false);
    expect(n.macro).toBe(false);
    expect(n.opinions).toBe(false);
  });

  it("삼성전자 뉴스는 뉴스·보유만", () => {
    const n = chatContextNeeds("최근 삼성전자 관련 뉴스를 요약해줘.");
    expect(n.news).toBe(true);
    expect(n.holdings).toBe(true);
    expect(n.statements).toBe(false);
    expect(n.macro).toBe(false);
    expect(n.assets).toBe(false);
  });

  it("비트코인 판단은 자산·보유·리스크·성향", () => {
    const n = chatContextNeeds("지금 비트코인을 더 사야 할까?");
    expect(n.assets).toBe(true);
    expect(n.holdings).toBe(true);
    expect(n.risk).toBe(true);
    expect(n.investStyle).toBe(true);
    expect(n.alerts).toBe(true);
    expect(n.statements).toBe(false);
    expect(n.opinions).toBe(false);
  });

  it("연말정산은 자산·공제만", () => {
    const n = chatContextNeeds("내 작년 연말정산 환급액은 얼마야?");
    expect(n.assets).toBe(true);
    expect(n.profileDeduction).toBe(true);
    expect(n.news).toBe(false);
    expect(n.holdings).toBe(false);
    expect(n.statements).toBe(false);
  });
});
