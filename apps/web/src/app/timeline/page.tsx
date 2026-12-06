"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatEasyWon, formatExactWon, type TimelineTypeGroup, type TimelineDateGroup, type UnifiedFinancialEvent } from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { EASY } from "@/lib/easy-terms";
import { categoryLabel } from "@/lib/categories";

export default function TimelinePage() {
  return (
    <Suspense fallback={<p className="muted" style={{ padding: 20 }}>불러오는 중…</p>}>
      <TimelineWorkspace />
    </Suspense>
  );
}

function eventKindLabel(type: UnifiedFinancialEvent["type"]): string {
  switch (type) {
    case "income":
      return "수입";
    case "expense":
      return "지출";
    case "transfer":
      return "이체";
    case "trade_buy":
      return "매수";
    case "trade_sell":
      return "매도";
    case "dividend":
      return "배당";
    case "interest":
      return "이자";
    case "savings_deposit":
      return "저축";
    case "payroll_statement":
      return "급여";
    default:
      return "거래";
  }
}

function eventContent(ev: UnifiedFinancialEvent): string {
  const parts = [ev.title];
  if (ev.subtitle) parts.push(ev.subtitle);
  return parts.join(" · ");
}

/** 단식부기 장부용: 오래된 날→최근 날, 같은 날은 시간순. */
function cashbookGroups(groups: TimelineDateGroup[]): TimelineDateGroup[] {
  return [...groups]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((g) => ({
      ...g,
      events: [...g.events].sort((a, b) => a.timestamp - b.timestamp),
    }));
}

function kstMonth() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 7);
}

function TimelineWorkspace() {
  const mode = useUiMode();
  const business = mode === "business";
  const personal = mode === "personal";
  const searchParams = useSearchParams();
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const m = searchParams.get("month");
    return m && /^\d{4}-\d{2}$/.test(m) ? m : kstMonth();
  });
  const [selectedType, setSelectedType] = useState<TimelineTypeGroup>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(() => {
    const c = searchParams.get("category");
    return c?.trim() || undefined;
  });

  useEffect(() => {
    const m = searchParams.get("month");
    if (m && /^\d{4}-\d{2}$/.test(m)) setSelectedMonth(m);
    const c = searchParams.get("category");
    setCategoryFilter(c?.trim() || undefined);
  }, [searchParams]);

  const queryInput = useMemo(() => {
    return {
      month: selectedMonth === "all" ? undefined : selectedMonth,
      typeGroup: selectedType,
      keyword: searchQuery.trim() || undefined,
      category: categoryFilter,
    };
  }, [selectedMonth, selectedType, searchQuery, categoryFilter]);

  const { data, isLoading } = trpc.timeline.list.useQuery(queryInput);

  const months = data?.availableMonths?.length ? data.availableMonths : [kstMonth()];
  const latestTradeMonth = data?.availableMonths?.[0];
  const summary = data?.summary;
  const groups = data?.groups || [];
  const isFallback = data?.isFallback ?? false;

  const personalGroups = useMemo(
    () => (personal ? cashbookGroups(groups) : groups),
    [personal, groups],
  );

  /** 이 목록에 보이는 행만으로 누적(통장 잔액이 아님). */
  const cashbookRows = useMemo(() => {
    if (!personal) return [];
    let running = 0;
    const rows: Array<{
      key: string;
      date: string;
      dayOfWeek: string;
      content: string;
      account?: string;
      category?: string;
      inAmt: number | null;
      outAmt: number | null;
      transferAmt: number | null;
      running: number | null;
      planned?: boolean;
      ev: UnifiedFinancialEvent;
    }> = [];
    for (const g of personalGroups) {
      for (const ev of g.events) {
        const inAmt = ev.direction === "in" ? ev.amount : null;
        const outAmt = ev.direction === "out" ? ev.amount : null;
        const transferAmt = ev.direction === "neutral" ? ev.amount : null;
        if (inAmt != null) running += inAmt;
        if (outAmt != null) running -= outAmt;
        const planned = ev.type === "savings_deposit";
        rows.push({
          key: ev.id,
          date: g.date,
          dayOfWeek: g.dayOfWeek,
          content: `${eventKindLabel(ev.type)} · ${eventContent(ev)}${planned ? " · 예정" : ""}`,
          account: ev.accountName || undefined,
          category: ev.category && ev.category !== "uncategorized" ? ev.category : undefined,
          inAmt,
          outAmt,
          transferAmt,
          running: ev.direction === "neutral" ? null : running,
          planned,
          ev,
        });
      }
    }
    return rows;
  }, [personal, personalGroups]);

  const handlePrevMonth = () => {
    if (selectedMonth === "all") return;
    const idx = months.indexOf(selectedMonth);
    if (idx !== -1 && idx < months.length - 1) {
      const nextMonth = months[idx + 1];
      if (nextMonth) setSelectedMonth(nextMonth);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === "all") return;
    const idx = months.indexOf(selectedMonth);
    if (idx > 0) {
      const prevMonth = months[idx - 1];
      if (prevMonth) setSelectedMonth(prevMonth);
    }
  };

  const monthLabel =
    selectedMonth === "all"
      ? "전체 기간"
      : `${selectedMonth.slice(0, 4)}년 ${selectedMonth.slice(5, 7)}월`;

  if (personal) {
    return (
      <div className="card-page timeline-page timeline-personal">
        <div className="card-page-head">
          <div>
            <h1>거래 흐름</h1>
            <p className="lead">
              들어오고 나간 돈을 날짜순으로 적습니다. 통장 잔액과 다를 수 있습니다.
            </p>
          </div>
        </div>

        {isFallback && (
          <p className="muted" style={{ marginTop: 0 }}>
            시연용 데모 데이터입니다. 실데이터를 넣으면 바뀝니다.
          </p>
        )}

        <div className="ledger-kpis timeline-easy-kpis">
          <div className="k">
            <span className="l">{EASY.moneyIn}</span>
            <span className="v in" title={formatExactWon(summary?.totalIn ?? 0)}>
              {formatEasyWon(summary?.totalIn ?? 0)}
            </span>
          </div>
          <div className="k">
            <span className="l">{EASY.moneyOut}</span>
            <span className="v" title={formatExactWon(summary?.totalOut ?? 0)}>
              {formatEasyWon(summary?.totalOut ?? 0)}
            </span>
          </div>
          <div className="k">
            <span className="l">{EASY.diff}</span>
            <span
              className={`v ${(summary?.netFlow ?? 0) > 0 ? "in" : ""}`}
              title={formatExactWon(summary?.netFlow ?? 0)}
            >
              {formatEasyWon(summary?.netFlow ?? 0)}
            </span>
          </div>
        </div>
        <p className="muted" style={{ marginTop: -4 }}>
          {monthLabel} · 화면에 모은 거래 합입니다. {EASY.spent}·{EASY.remaining}은{" "}
          <Link href="/settle">결산</Link>을 보세요.
        </p>

        <div className="timeline-controls-card timeline-personal-controls">
          <div className="timeline-month-bar">
            <div className="month-selector">
              <button
                type="button"
                className="month-nav-btn"
                onClick={handlePrevMonth}
                disabled={selectedMonth === "all" || selectedMonth === months[months.length - 1]}
                title="이전 달"
              >
                ◀
              </button>
              <select
                className="month-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="조회 월"
              >
                {months.map((m: string) => (
                  <option key={m} value={m}>
                    {m.slice(0, 4)}년 {m.slice(5, 7)}월
                  </option>
                ))}
                <option value="all">전체 기간</option>
              </select>
              <button
                type="button"
                className="month-nav-btn"
                onClick={handleNextMonth}
                disabled={selectedMonth === "all" || selectedMonth === months[0]}
                title="다음 달"
              >
                ▶
              </button>
            </div>
            <div className="timeline-search-box">
              <input
                type="search"
                placeholder="내용·계좌 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="timeline-search-input"
                aria-label="거래 검색"
              />
            </div>
          </div>
          {categoryFilter && (
            <p className="muted" style={{ margin: "8px 0 0" }}>
              분류: {categoryLabel(categoryFilter)}{" "}
              <button type="button" className="link" onClick={() => setCategoryFilter(undefined)}>
                해제
              </button>
            </p>
          )}
          <div className="timeline-filter-tabs" role="tablist" aria-label="거래 종류">
            {(
              [
                ["all", "전체"],
                ["cashflow", "통장·카드"],
                ["trade", "투자 체결"],
                ["income", "배당·이자"],
                ["savings", "저축"],
                ["payroll", "급여"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selectedType === id}
                className={`timeline-filter-tab${selectedType === id ? " active" : ""}`}
                onClick={() => setSelectedType(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <p className="muted">불러오는 중…</p>
        ) : !cashbookRows.length ? (
          <div className="card">
            <p className="muted" style={{ margin: 0 }}>
              이 기간에 모을 거래가 없습니다.
            </p>
            {latestTradeMonth ? (
              <button
                type="button"
                className="link"
                style={{ marginTop: 8, display: "block" }}
                onClick={() => {
                  setSelectedMonth(latestTradeMonth);
                  setSelectedType("all");
                  setSearchQuery("");
                  setCategoryFilter(undefined);
                }}
              >
                가장 최근 거래 달({latestTradeMonth}) 보기
              </button>
            ) : null}
            <button
              type="button"
              className="link"
              style={{ marginTop: 8 }}
              onClick={() => {
                setSelectedMonth(months[0] || kstMonth());
                setSelectedType("all");
                setSearchQuery("");
                setCategoryFilter(undefined);
              }}
            >
              필터 지우기
            </button>
          </div>
        ) : (
          <div className="card cashbook-wrap">
            <div className="table-wrap">
              <table className="cashbook-table">
                <thead>
                  <tr>
                    <th scope="col">날짜</th>
                    <th scope="col">내용</th>
                    <th scope="col" className="num">
                      {EASY.moneyIn}
                    </th>
                    <th scope="col" className="num">
                      {EASY.moneyOut}
                    </th>
                    <th scope="col" className="num">
                      {EASY.diff}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cashbookRows.map((row) => (
                    <tr key={row.key}>
                      <td className="cashbook-date">
                        {row.planned ? (
                          <span className="muted">{row.date.slice(5, 7)}월 예정</span>
                        ) : (
                          <>
                            <span>
                              {row.date.slice(5, 7)}/{row.date.slice(8, 10)}
                            </span>
                            {row.dayOfWeek ? (
                              <span className="muted"> {row.dayOfWeek}</span>
                            ) : null}
                          </>
                        )}
                      </td>
                      <td>
                        <div className="cashbook-content">{row.content}</div>
                        <div className="cashbook-meta muted">
                          {row.account ? <span>{row.account}</span> : null}
                          {row.category ? (
                            <span>{row.account ? " · " : ""}{categoryLabel(row.category)}</span>
                          ) : null}
                          {row.transferAmt != null ? (
                            <span>
                              {(row.account || row.category) ? " · " : ""}
                              이체 {row.transferAmt.toLocaleString("ko-KR")}원
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="num">
                        {row.inAmt != null ? (
                          <span className="ledger-amt in" title={formatExactWon(row.inAmt)}>
                            {row.inAmt.toLocaleString("ko-KR")}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="num">
                        {row.outAmt != null ? (
                          <span className="ledger-amt out" title={formatExactWon(row.outAmt)}>
                            {row.outAmt.toLocaleString("ko-KR")}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="num muted">
                        {row.running == null
                          ? "—"
                          : row.running.toLocaleString("ko-KR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>합계 (이 목록)</td>
                    <td className="num">
                      <span className="ledger-amt in" title={formatExactWon(summary?.totalIn ?? 0)}>
                        {(summary?.totalIn ?? 0).toLocaleString("ko-KR")}
                      </span>
                    </td>
                    <td className="num">
                      <span className="ledger-amt out" title={formatExactWon(summary?.totalOut ?? 0)}>
                        {(summary?.totalOut ?? 0).toLocaleString("ko-KR")}
                      </span>
                    </td>
                    <td className="num" title={formatExactWon(summary?.netFlow ?? 0)}>
                      {(summary?.netFlow ?? 0).toLocaleString("ko-KR")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="muted" style={{ margin: "10px 0 0" }}>
              「{EASY.diff}」 열은 위 표에 보이는 {EASY.moneyIn}−{EASY.moneyOut}만 더합니다. 이체는
              넣지 않습니다. 통장 잔액이 아닙니다.{" "}
              <Link href="/accounts">통장 내역</Link>
              {" · "}
              <Link href="/settle">결산</Link>
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="timeline-page">
      <div className="timeline-header">
        <div>
          <h1 className="timeline-title">거래 흐름</h1>
          <p className="timeline-desc">
            {business
              ? "장부 보기: 통장·카드·체결·배당·적금·급여를 날짜순으로 모은 거래 피드"
              : "통장 입출금 · 카드 지출 · 주식/ETF 체결 · 배당 · 적금 · 급여를 시간순으로 모은 기록"}
          </p>
        </div>
        {isFallback && (
          <div className="timeline-fallback-badge">
            <span className="dot"></span>
            시연용 데모 데이터 표시 중 (실데이터 등록 시 자동 전환)
          </div>
        )}
      </div>

      <div className="timeline-kpi-grid">
        <div className="timeline-kpi-card">
          <div className="timeline-kpi-label">
            <span className="kpi-icon in">🟢</span> 총 유입 (수입·배당)
          </div>
          <div className="timeline-kpi-val highlight-in">
            +{summary ? summary.totalIn.toLocaleString() : 0}
            <span className="unit">원</span>
          </div>
          <div className="timeline-kpi-sub">
            배당/이자 {summary ? summary.totalDividends.toLocaleString() : 0}원 포함
          </div>
        </div>

        <div className="timeline-kpi-card">
          <div className="timeline-kpi-label">
            <span className="kpi-icon out">🔴</span> 총 유출 (지출·납입)
          </div>
          <div className="timeline-kpi-val highlight-out">
            -{summary ? summary.totalOut.toLocaleString() : 0}
            <span className="unit">원</span>
          </div>
          <div className="timeline-kpi-sub">생활비, 카드대금, 적금 납입 합계</div>
        </div>

        <div className="timeline-kpi-card">
          <div className="timeline-kpi-label">
            <span className="kpi-icon invest">📈</span> 투자 체결액
          </div>
          <div className="timeline-kpi-val highlight-invest">
            {summary ? summary.totalInvested.toLocaleString() : 0}
            <span className="unit">원</span>
          </div>
          <div className="timeline-kpi-sub">주식·ETF 매수 체결 자산 전환액</div>
        </div>

        <div className="timeline-kpi-card">
          <div className="timeline-kpi-label">
            <span className="kpi-icon net">⚡</span> 순 현금흐름
          </div>
          <div
            className={`timeline-kpi-val ${
              (summary?.netFlow ?? 0) > 0
                ? "highlight-in"
                : (summary?.netFlow ?? 0) < 0
                  ? "highlight-out"
                  : "highlight-flat"
            }`}
          >
            {(summary?.netFlow ?? 0) > 0 ? "+" : ""}
            {summary ? summary.netFlow.toLocaleString() : 0}
            <span className="unit">원</span>
          </div>
          <div className="timeline-kpi-sub">총 유입 대비 유출 잔여 자금</div>
        </div>
      </div>

      <div className="timeline-controls-card">
        <div className="timeline-month-bar">
          <div className="month-selector">
            <button
              className="month-nav-btn"
              onClick={handlePrevMonth}
              disabled={selectedMonth === "all" || selectedMonth === months[months.length - 1]}
              title="이전 달"
            >
              ◀
            </button>
            <select
              className="month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {months.map((m: string) => (
                <option key={m} value={m}>
                  {m.slice(0, 4)}년 {m.slice(5, 7)}월
                </option>
              ))}
              <option value="all">전체 기간 보기</option>
            </select>
            <button
              className="month-nav-btn"
              onClick={handleNextMonth}
              disabled={selectedMonth === "all" || selectedMonth === months[0]}
              title="다음 달"
            >
              ▶
            </button>
          </div>

          <div className="timeline-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="가맹점, 종목명, 메모, 계좌 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="timeline-search-input"
            />
            {searchQuery && (
              <button className="search-clear-btn" onClick={() => setSearchQuery("")}>
                ✕
              </button>
            )}
          </div>
          {categoryFilter && (
            <p className="muted" style={{ margin: "8px 0 0" }}>
              분류 필터: <code>{categoryFilter}</code>{" "}
              <button type="button" className="link" onClick={() => setCategoryFilter(undefined)}>
                해제
              </button>
            </p>
          )}
        </div>

        <div className="timeline-filter-tabs">
          <button
            className={`timeline-filter-tab ${selectedType === "all" ? "active" : ""}`}
            onClick={() => setSelectedType("all")}
          >
            전체 ({summary?.eventCount ?? 0})
          </button>
          <button
            className={`timeline-filter-tab ${selectedType === "cashflow" ? "active" : ""}`}
            onClick={() => setSelectedType("cashflow")}
          >
            💸 통장 입출금·소비
          </button>
          <button
            className={`timeline-filter-tab ${selectedType === "trade" ? "active" : ""}`}
            onClick={() => setSelectedType("trade")}
          >
            📊 주식·ETF 체결
          </button>
          <button
            className={`timeline-filter-tab ${selectedType === "income" ? "active" : ""}`}
            onClick={() => setSelectedType("income")}
          >
            🎁 배당·이자 수취
          </button>
          <button
            className={`timeline-filter-tab ${selectedType === "savings" ? "active" : ""}`}
            onClick={() => setSelectedType("savings")}
          >
            🏦 적금 납입
          </button>
          <button
            className={`timeline-filter-tab ${selectedType === "payroll" ? "active" : ""}`}
            onClick={() => setSelectedType("payroll")}
          >
            📑 급여 명세서
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="timeline-loading-state">
          <div className="spinner"></div>
          <p>금융 타임라인을 불러오는 중입니다...</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="timeline-empty-state">
          <div className="empty-icon">📂</div>
          <h3>조회된 금융 이벤트가 없습니다</h3>
          <p>
            선택한 기간({selectedMonth === "all" ? "전체" : selectedMonth}) 또는 필터 조건에 해당하는 거래·체결 내역이
            없습니다.
          </p>
          {latestTradeMonth ? (
            <button
              type="button"
              className="empty-reset-btn"
              onClick={() => {
                setSelectedMonth(latestTradeMonth);
                setSelectedType("all");
                setSearchQuery("");
              }}
            >
              가장 최근 거래 달({latestTradeMonth}) 보기
            </button>
          ) : null}
          <button
            className="empty-reset-btn"
            onClick={() => {
              setSelectedMonth(months[0] || kstMonth());
              setSelectedType("all");
              setSearchQuery("");
            }}
          >
            기본 필터로 초기화
          </button>
        </div>
      ) : (
        <div className="timeline-feed">
          {groups.map((group: TimelineDateGroup) => (
            <div key={group.date} className="timeline-date-group">
              <div className="timeline-date-header">
                <div className="timeline-date-title">
                  <span className="date-badge">
                    {group.date.slice(0, 4)}년 {group.date.slice(5, 7)}월 {group.date.slice(8, 10)}일
                  </span>
                  <span className="day-badge">({group.dayOfWeek})</span>
                </div>
                <div className="timeline-date-subtotal">
                  {group.subtotalIn > 0 && (
                    <span className="subtotal-in">+{group.subtotalIn.toLocaleString()}원</span>
                  )}
                  {group.subtotalOut > 0 && (
                    <span className="subtotal-out">-{group.subtotalOut.toLocaleString()}원</span>
                  )}
                </div>
              </div>

              <div className="timeline-event-list">
                {group.events.map((ev: UnifiedFinancialEvent) => {
                  const isPositive = ev.direction === "in";
                  const isNegative = ev.direction === "out";

                  return (
                    <div key={ev.id} className={`timeline-event-card ${ev.type}`}>
                      <div className="event-badge-col">
                        <div className={`event-icon-badge ${ev.type}`}>
                          {ev.type === "income" && "💰"}
                          {ev.type === "expense" && "💳"}
                          {ev.type === "transfer" && "🔄"}
                          {ev.type === "trade_buy" && "📈"}
                          {ev.type === "trade_sell" && "📉"}
                          {ev.type === "dividend" && "💵"}
                          {ev.type === "interest" && "🪙"}
                          {ev.type === "savings_deposit" && "🏦"}
                          {ev.type === "payroll_statement" && "📜"}
                        </div>
                        <span className="event-time">{ev.time ? ev.time.slice(0, 5) : "—"}</span>
                      </div>

                      <div className="event-body-col">
                        <div className="event-header-row">
                          <div className="event-title-wrap">
                            <span className="event-title">{ev.title}</span>
                            <span className={`event-type-tag ${ev.type}`}>
                              {eventKindLabel(ev.type)}
                            </span>
                          </div>

                          <div className="event-amount-wrap">
                            <span
                              className={`event-amount ${
                                isPositive ? "in" : isNegative ? "out" : "neutral"
                              }`}
                            >
                              {isPositive ? "+" : isNegative ? "-" : ""}
                              {ev.amount.toLocaleString()}
                              <span className="currency">원</span>
                            </span>
                            {ev.currency !== "KRW" && ev.originalAmount && (
                              <span className="event-original-amount">
                                {ev.originalAmount.toLocaleString()} {ev.currency}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="event-meta-row">
                          <div className="event-tags">
                            {ev.accountName && (
                              <span className="event-meta-tag account">
                                🏛️ {ev.accountName}
                              </span>
                            )}
                            {ev.subtitle && (
                              <span className="event-meta-tag detail">{ev.subtitle}</span>
                            )}
                            {ev.category && ev.category !== "uncategorized" && (
                              <span className="event-meta-tag category">
                                #{ev.category}
                              </span>
                            )}
                            {ev.memo && (
                              <span className="event-meta-tag memo">💬 {ev.memo}</span>
                            )}
                          </div>

                          <div className="event-link-wrap">
                            {ev.sourceType === "transaction" && (
                              <Link href="/accounts" className="event-origin-link">
                                통장내역 ↗
                              </Link>
                            )}
                            {ev.sourceType === "trade" && (
                              <Link href="/holdings" className="event-origin-link">
                                보유종목 ↗
                              </Link>
                            )}
                            {ev.sourceType === "income" && (
                              <Link href="/profile?menu=invest" className="event-origin-link">
                                투자내역 ↗
                              </Link>
                            )}
                            {ev.sourceType === "savings" && (
                              <Link href="/profile?menu=savings" className="event-origin-link">
                                적금대장 ↗
                              </Link>
                            )}
                            {ev.sourceType === "payroll" && (
                              <Link href="/profile?menu=pay" className="event-origin-link">
                                급여상세 ↗
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
