import { describe, expect, it } from "vitest";
import { PRACTICE_SETTINGS_DEFAULT, parsePracticeSettings, practiceMinBars } from "./practice-settings";

describe("practice settings", () => {
  it("기본값은 원문 표와 같다", () => {
    const parsed = parsePracticeSettings({});
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.settings.frame).toBe("1d");
    expect(parsed.settings.lookback).toBe(60);
    expect(parsed.settings.maPeriods).toEqual([5, 20, 60]);
    expect(parsed.settings.startCash).toBe(10_000_000);
    expect(parsed.settings.stepBars).toBe(1);
    expect(parsed.settings.buyPct).toBe(1);
    expect(parsed.settings.fillRule).toBe("nextOpen");
    expect(parsed.settings.blind).toBe(false);
    expect(parsed.settings.endBars).toBe(60);
    expect(parsed.settings.compare).toBe("hold");
    expect(practiceMinBars(PRACTICE_SETTINGS_DEFAULT)).toBe(120);
  });

  it("범위 밖은 거절한다", () => {
    expect(parsePracticeSettings({ lookback: 10 }).ok).toBe(false);
    expect(parsePracticeSettings({ startCash: 100 }).ok).toBe(false);
    expect(parsePracticeSettings({ maPeriods: [5, 20, 60, 120, 240] }).ok).toBe(false);
    expect(parsePracticeSettings({ macdFast: 26, macdSlow: 12 }).ok).toBe(false);
  });
});
