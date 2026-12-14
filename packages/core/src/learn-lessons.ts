/**
 * 차트 배우기 레슨 글. 화면 문구는 이 파일만 읽는다.
 * 확인일은 원문 레슨 목록을 적은 날이다. 시세 확인일이 아니다.
 */
import lessonsFile from "../data/learn/lessons.json";
import { FLOWS_BANNED_PHRASES } from "./themes";

export const LEARN_BANNED_PHRASES = [
  ...FLOWS_BANNED_PHRASES,
  "확실",
  "무조건",
  "반드시 오른다",
  "사세요",
  "파세요",
] as const;

export type LearnLesson = {
  id: number;
  title: string;
  easy: string;
  screen: string;
  checkedOn: string;
};

export type LearnLessonsFile = {
  checkedOn: string;
  intro: string;
  outro: string;
  machineLine: string;
  emptyExample: string;
  rulesNote: string;
  rules: { pivot: number; bandPct: number; minTouches: number; volumeMultiple: number };
  quiz: {
    question: string;
    up: string;
    down: string;
    side: string;
    right: string;
    wrong: string;
  };
  lessons: LearnLesson[];
};

export const LEARN_LESSONS = lessonsFile as LearnLessonsFile;

export function learnCopyHasBannedPhrase(text: string): boolean {
  return LEARN_BANNED_PHRASES.some((p) => text.includes(p));
}

export function learnLessonsText(file: LearnLessonsFile = LEARN_LESSONS): string {
  return [
    file.intro,
    file.outro,
    file.machineLine,
    file.emptyExample,
    file.rulesNote,
    file.quiz.question,
    file.quiz.up,
    file.quiz.down,
    file.quiz.side,
    file.quiz.right,
    file.quiz.wrong,
    ...file.lessons.flatMap((l) => [l.title, l.easy, l.screen]),
  ].join("\n");
}
