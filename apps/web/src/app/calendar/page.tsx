"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import type { MoneyCalendarItem } from "@finvesting/core";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function currentMonth() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 7);
}

function won(n: number) {
  return `${n.toLocaleString("ko-KR")}원`;
}

function kindLabel(kind: MoneyCalendarItem["kind"]) {
  switch (kind) {
    case "recurring":
      return "고정비";
    case "savings_pay":
      return "적금";
    case "savings_maturity":
      return "만기";
    case "tax_filing":
      return "세금";
    default:
      return kind;
  }
}

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const mode = useUiMode();
  const business = mode === "business";
  const [month, setMonth] = useState(currentMonth);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const { data, isLoading, error } = trpc.calendar.month.useQuery({ month });

  const countByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const it of data?.items ?? []) {
      map.set(it.scheduledOn, (map.get(it.scheduledOn) ?? 0) + 1);
    }
    return map;
  }, [data?.items]);

  const dayItems = useMemo(() => {
    if (!selectedDay || !data) return data?.items ?? [];
    return data.items.filter((i) => i.scheduledOn === selectedDay);
  }, [data, selectedDay]);

  const grid = data?.grid;
  const cells: Array<{ day: number | null; date: string | null }> = [];
  if (grid) {
    for (let i = 0; i < grid.startWeekday; i += 1) cells.push({ day: null, date: null });
    for (let d = 1; d <= grid.daysInMonth; d += 1) {
      const date = `${month}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, date });
    }
  }

  return (
    <div className={business ? "erp wehago cal-page" : "card-page cal-page"}>
      <header className="cal-header">
        <div>
          <h1>{business ? "일정 달력" : "다가오는 돈 달력"}</h1>
          <p className="muted">
            고정비·적금과 세금 신고기한(조문 달력)을 한곳에 모읍니다. 반복 지출 자동 등록은 하지 않습니다.
          </p>
        </div>
        <div className="cal-controls">
          <button type="button" onClick={() => { setMonth(shiftMonth(month, -1)); setSelectedDay(null); }}>
            이전
          </button>
          <input
            type="month"
            value={month}
            aria-label="달력 월"
            onChange={(e) => {
              setMonth(e.target.value);
              setSelectedDay(null);
            }}
          />
          <button type="button" onClick={() => { setMonth(shiftMonth(month, 1)); setSelectedDay(null); }}>
            다음
          </button>
        </div>
      </header>

      {isLoading && <p className="muted">불러오는 중…</p>}
      {error && <p className="warn">달력을 불러오지 못했습니다.</p>}
      {data?.simplifyNotice && <p className="muted" role="status">연말정산 간소화 일정 · {data.simplifyNotice}. 국세청 보도자료가 나오면 날짜를 넣습니다.</p>}

      {data && grid && (
        <div className="cal-layout">
          <section className="cal-section" aria-label="월 그리드">
            <div className="cal-weekdays">
              {WEEKDAYS.map((w) => (
                <div key={w} className="cal-weekday">
                  {w}
                </div>
              ))}
            </div>
            <div className="cal-grid">
              {cells.map((c, i) => {
                if (c.day == null || !c.date) {
                  return <div key={`e-${i}`} className="cal-cell empty" />;
                }
                const n = countByDay.get(c.date) ?? 0;
                const on = selectedDay === c.date;
                return (
                  <button
                    key={c.date}
                    type="button"
                    className={`cal-cell${n ? " has" : ""}${on ? " on" : ""}`}
                    onClick={() => setSelectedDay(on ? null : c.date)}
                  >
                    <span className="cal-daynum">{c.day}</span>
                    {n > 0 && <span className="cal-dot">{n}</span>}
                  </button>
                );
              })}
            </div>
            <p className="muted cal-hint">
              {selectedDay
                ? `${selectedDay} 일정`
                : `${month} 전체 ${data.items.length}건 · 날짜를 누르면 그날만`}
            </p>
          </section>

          <section className="cal-section" aria-labelledby="cal-list">
            <h2 id="cal-list">{selectedDay ? `${selectedDay} 목록` : "이달 목록"}</h2>
            {dayItems.length === 0 ? (
              <p className="muted">일정이 없습니다.</p>
            ) : (
              <ul className="cal-list">
                {dayItems.map((it) => (
                  <li key={`${it.kind}-${it.scheduledOn}-${it.title}`}>
                    <div className="cal-list-main">
                      <span className={`cal-kind ${it.kind}`}>{kindLabel(it.kind)}</span>
                      <Link href={it.href} className="cal-title">
                        {it.title}
                      </Link>
                    </div>
                    <div className="cal-list-meta muted">
                      {it.scheduledOn}
                      {it.amount != null ? ` · ${won(it.amount)}` : ""}
                      {it.article ? ` · ${it.article}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
