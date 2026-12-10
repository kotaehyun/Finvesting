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

  it("영문 부분 일치는 단어 경계로만 본다", () => {
    const n = chatContextNeeds("super cycle");
    expect(n.fundamentals).toBe(false);
  });

  it("직전 사용자 질문을 합치면 이어지는 보유 질문에도 뉴스가 남는다", () => {
    const joined = ["삼성전자 뉴스 요약해줘", "그럼 내 보유에 영향 있어?"].join("\n");
    expect(chatContextNeeds(joined).news).toBe(true);
  });

  it("테마·자금 흐름 질문은 flows만", () => {
    const n = chatContextNeeds("반도체 테마 기사와 내 노출을 알려줘.");
    expect(n.flows).toBe(true);
    expect(n.holdings).toBe(true);
    expect(n.statements).toBe(false);
    expect(n.macro).toBe(false);
  });
});
