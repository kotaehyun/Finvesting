import { describe, expect, it } from "vitest";
import { LEARN_BANNED_PHRASES, LEARN_LESSONS, learnCopyHasBannedPhrase, learnLessonsText } from "./learn-lessons";

describe("차트 배우기 레슨", () => {
  it("레슨 9개와 첫머리·끝 공통 문장이 있다", () => {
    expect(LEARN_LESSONS.lessons).toHaveLength(9);
    expect(LEARN_LESSONS.lessons.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(LEARN_LESSONS.intro).toBe(LEARN_LESSONS.outro);
    expect(LEARN_LESSONS.intro).toContain("지나간 가격의 기록");
    expect(LEARN_LESSONS.machineLine).toContain("정답이 아니에요");
    expect(LEARN_LESSONS.emptyExample).toBe("예시로 쓸 시세가 아직 없어요");
    expect(LEARN_LESSONS.rules.pivot).toBe(5);
    expect(LEARN_LESSONS.rules.bandPct).toBe(0.015);
    for (const lesson of LEARN_LESSONS.lessons) {
      expect(lesson.title.length).toBeGreaterThan(0);
      expect(lesson.easy.length).toBeGreaterThan(0);
      expect(lesson.screen.length).toBeGreaterThan(0);
      expect(lesson.checkedOn).toBe("2026-12-14");
    }
  });

  it("레슨 글에 금지어가 없다", () => {
    const text = learnLessonsText();
    expect(learnCopyHasBannedPhrase(text)).toBe(false);
    for (const phrase of LEARN_BANNED_PHRASES) {
      expect(text.includes(phrase), phrase).toBe(false);
    }
  });

  it("금지어가 있으면 검사에 걸린다", () => {
    expect(learnCopyHasBannedPhrase("이 종목은 확실합니다")).toBe(true);
    expect(learnCopyHasBannedPhrase("반드시 오른다")).toBe(true);
  });
});
