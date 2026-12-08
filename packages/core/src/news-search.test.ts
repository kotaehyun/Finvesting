import { describe, expect, it } from "vitest";
import { newsQuestionKeywords } from "./news-search";

describe("newsQuestionKeywords", () => {
  it("삼성전자 뉴스 질문에서 회사명만 남긴다", () => {
    expect(newsQuestionKeywords("최근 삼성전자 관련 뉴스를 요약해줘.")).toEqual(["삼성전자"]);
  });

  it("영문 티커와 한글을 같이 뽑는다", () => {
    expect(newsQuestionKeywords("AAPL 애플 실적 뉴스")).toEqual(["AAPL", "실적", "애플"]);
  });

  it("전망·주가 등 흔한 말은 키워드에서 뺀다", () => {
    expect(newsQuestionKeywords("삼성전자 실적 전망 뉴스")).toEqual(["삼성전자", "실적"]);
    expect(newsQuestionKeywords("삼성전자 실적 전망 뉴스")).not.toContain("전망");
  });

  it("불용어만 있으면 빈 배열", () => {
    expect(newsQuestionKeywords("최근 뉴스 요약해줘")).toEqual([]);
  });

  it("빈 질문은 빈 배열", () => {
    expect(newsQuestionKeywords("   ")).toEqual([]);
  });
});
