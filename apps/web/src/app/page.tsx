"use client";
import { useMemo, useState } from "react";
import {
  formatEasyWon,
  formatExactWon,
  homeCashflowSentenceBits,
  pnlTone,
  quoteStaleItemsMessage,
  signedWon,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { categoryLabel } from "@/lib/categories";
import { useUiMode } from "@/lib/ui-mode";
import { EASY } from "@/lib/easy-terms";
import { DetailsMore } from "@/components/details-more";
import { Pnl } from "./pnl";
import { NetWorthChart } from "./net-worth-chart";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const pct = (r: number) => `${(r * 100).toFixed(1)}%`;

function kstMonth() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 7);
}

function monthOptions(count = 12) {
  const cur = kstMonth();
  const [y0, m0] = cur.split("-").map(Number) as [number, number];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(y0, m0 - 1 - i, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

const CHAT_Q = "내 현재 재무 상태를 컨텍스트 숫자만으로 짧게 정리해 줘. 순자산은 오늘 잔액 기준이고, 선택한 달의 수입·소비·저축은 거래 원장 기준이다. 없는 값은 없다고 해.";

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export default function Dashboard() {
  const mode = useUiMode();
  const business = mode === "business";
  const months = useMemo(() => monthOptions(), []);
  const [month, setMonth] = useState(kstMonth);
  const { data, isLoading, error } = trpc.dashboard.overview.useQuery({ month });
  const news = trpc.market.latestNews.useQuery({ limit: 3 });

  if (isLoading) return <p>불러오는 중…</p>;
  if (error) return <p>오류: {error.message}</p>;
  if (!data) return null;

  const { assets, cashflow, spendAnomaly, riskExplain, repeatMistake, alerts, guide, holdings, profile, txnCount, quoteAsOf, quoteStale, upcoming, isCurrentMonth, asOf } = data;
  const spent = cashflow.fixedCost + cashflow.variableCost;
  const emptyLedger = txnCount === 0;
  const noHoldings = holdings.totals.openCount === 0;
  const freshStart = assets.accountCount === 0 && noHoldings;
  const classRows = holdings.byClass.filter((c) => c.count > 0);
  const currencyRows = holdings.byCurrency.filter((c) => c.count > 0);
  const contrib = holdings.pnlContribution.slice(0, 5);
  const todos = alerts;

  if (!business) {
    const topFlag = [...spendAnomaly.flags].sort(
      (a, b) => (b.monthTotal - b.baselineMax) - (a.monthTotal - a.baselineMax),
    )[0];
    const until = addDaysYmd(asOf, 7);
    const soon = upcoming.filter((u) => u.scheduledOn >= asOf && u.scheduledOn <= until);
    const soonSum = soon.reduce((s, u) => s + (u.amount ?? 0), 0);
    const save = cashflow.savingAndInvest;
    const remain = cashflow.net;
    const barSpent = Math.max(0, spent);
    const barSave = Math.max(0, save);
    const barRemain = Math.max(0, remain);
    const barTotal = Math.max(1, barSpent + barSave + barRemain);
    const spentPct = (barSpent / barTotal) * 100;
    const savePct = (barSave / barTotal) * 100;
    const remainPct = (barRemain / barTotal) * 100;
    const monthLead = isCurrentMonth ? "이번 달" : `${month}`;
    const homeBits = homeCashflowSentenceBits(save, remain);

    return (
      <div className="card-page personal-home">
        <div className="page-head">
          <div>
            <h1 style={{ marginBottom: 4 }}>홈</h1>
            <p className="muted" style={{ margin: 0 }}>
              조회 {month} · 화면 기준 {asOf} (한국)
              {quoteAsOf ? ` · 보유 시세 ${quoteAsOf}` : ""}
              {quoteStale.staleCount > 0 && quoteStale.oldest && (
                <span className="warn" role="status"> · {quoteStaleItemsMessage(quoteStale.staleCount, quoteStale.oldest)}</span>
              )}
            </p>
          </div>
          <div className="row">
            <label className="muted" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              조회 월
              <select aria-label="조회 월" value={month} onChange={(e) => setMonth(e.target.value)}>
                {months.map((m) => (
                  <option key={m} value={m}>{m}{m === kstMonth() ? " (이번 달)" : ""}</option>
                ))}
              </select>
            </label>
            <a className="starter" href="/accounts">내역 가져오기</a>
          </div>
        </div>

        {freshStart ? (
          <div className="card onboarding" style={{ marginBottom: 16 }}>
            <h3>시작하기</h3>
            <p className="muted" style={{ margin: "0 0 8px" }}>
              계좌와 거래를 넣으면 {EASY.netWorth}·현금흐름이 채워집니다. 보유는 체결을 입력한 뒤 시세를 모으면 평가손익이 나옵니다.
            </p>
            <div className="row">
              <a href="/accounts">계좌·거래</a>
              <a href="/holdings">내 보유</a>
              <a href="/profile">급여·공제 입력</a>
            </div>
          </div>
        ) : (
          <>
            {!emptyLedger ? (
              <p className="personal-home-lead">
                {monthLead}{" "}
                <span title={formatExactWon(cashflow.income)}>{formatEasyWon(cashflow.income)}</span>{" "}
                들어오고{" "}
                <span title={formatExactWon(spent)}>{formatEasyWon(spent)}</span> 쓰고
                {homeBits.includeSave ? (
                  <>
                    {" "}
                    <span title={formatExactWon(save)}>{formatEasyWon(save)}</span> {EASY.savingInvest}
                    했어요.{" "}
                  </>
                ) : (
                  " "
                )}
                {homeBits.remainMode === "deficit" ? (
                  <>
                    <span title={formatExactWon(remain)}>{formatEasyWon(Math.abs(remain))}</span>{" "}
                    적자입니다.
                  </>
                ) : (
                  <>
                    <span title={formatExactWon(remain)}>{formatEasyWon(remain)}</span> 남았습니다.
                  </>
                )}
              </p>
            ) : (
              <p className="personal-home-lead muted">{monthLead} 원장 거래가 없어 수입·지출 문장을 만들지 않습니다.</p>
            )}
            {topFlag ? (
              <p className="personal-home-sub">
                이전보다 많이 늘어난 분류는 {categoryLabel(topFlag.category)}(
                <span title={formatExactWon(topFlag.monthTotal)}>{formatEasyWon(topFlag.monthTotal)}</span>
                , 이전 최댓값{" "}
                <span title={formatExactWon(topFlag.baselineMax)}>{formatEasyWon(topFlag.baselineMax)}</span>
                )입니다.
              </p>
            ) : null}

            {!emptyLedger && (
              <div
                className="personal-spend-bar"
                role="img"
                aria-label={`${EASY.spent} ${formatEasyWon(spent)}, ${EASY.savingInvest} ${formatEasyWon(save)}, ${EASY.remaining} ${formatEasyWon(remain)}`}
              >
                <span className="spent" style={{ width: `${spentPct}%` }} title={EASY.spent} />
                <span className="save" style={{ width: `${savePct}%` }} title={EASY.savingInvest} />
                <span className="remain" style={{ width: `${remainPct}%` }} title={EASY.remaining} />
              </div>
            )}

            <div className="personal-kpi-grid">
              <div className="card-kpi">
                <span className="k">{EASY.netWorth}</span>
                <span className="v" title={formatExactWon(assets.net)}>{formatEasyWon(assets.net)}</span>
              </div>
              <div className="card-kpi">
                <span className="k">{EASY.alerts}</span>
                <span className="v">{todos.length}건</span>
                <a
                  href="#personal-todos"
                  className="muted"
                  style={{ fontSize: 12 }}
                  onClick={() => {
                    /* DetailsMore expandHash + 같은 해시 재클릭 대응 */
                    if (window.location.hash === "#personal-todos") {
                      window.dispatchEvent(new HashChangeEvent("hashchange"));
                    }
                  }}
                >
                  목록 보기
                </a>
              </div>
              <div className="card-kpi">
                <span className="k">{EASY.upcoming}</span>
                <span className="v" title={formatExactWon(soonSum)}>
                  {soon.length ? `${formatEasyWon(soonSum)} · ${soon.length}건` : "없음"}
                </span>
                <span className="muted" style={{ fontSize: 12 }}>오늘부터 7일 이내 예정</span>
              </div>
            </div>
          </>
        )}

        <DetailsMore storageKey="home" expandHash="personal-todos">
          <div style={{ marginBottom: 16 }}>
            <NetWorthChart selectedMonth={month} onSelectMonth={setMonth} />
          </div>

          <div className="grid">
            <div className="card">
              <h3>{EASY.netWorth}</h3>
              <div className="big" title={formatExactWon(assets.net)}>{formatEasyWon(assets.net)}</div>
              <div className="muted">
                {EASY.liquid} {formatEasyWon(assets.liquid)} · {EASY.invested} {formatEasyWon(assets.invested)} · {EASY.debt}{" "}
                {formatEasyWon(assets.debt)}
              </div>
              {!isCurrentMonth && (
                <p className="muted" style={{ margin: "8px 0 0" }}>월말 잔액 기록이 없어 {month}의 순자산은 표시하지 않습니다. 위 숫자는 오늘 계좌 잔액입니다.</p>
              )}
            </div>
            <div className="card">
              <h3>{isCurrentMonth ? "이번 달 소비" : `${month} 소비`}</h3>
              {emptyLedger
                ? <p className="muted" style={{ margin: 0 }}>이 달 거래 없음</p>
                : (
                  <>
                    <div className="big" title={formatExactWon(spent)}>{formatEasyWon(spent)}</div>
                    <div className="muted">고정 {formatEasyWon(cashflow.fixedCost)} · 변동 {formatEasyWon(cashflow.variableCost)}</div>
                  </>
                )}
            </div>
            <div className="card">
              <h3>{isCurrentMonth ? `이번 달 ${EASY.savingInvest}` : `${month} ${EASY.savingInvest}`}</h3>
              {emptyLedger
                ? <p className="muted" style={{ margin: 0 }}>이 달 거래 없음</p>
                : (
                  <>
                    <div className="big" title={formatExactWon(cashflow.savingAndInvest)}>{formatEasyWon(cashflow.savingAndInvest)}</div>
                    <div className="muted">거래에서 저축·투자로 분류한 출금</div>
                  </>
                )}
            </div>
            <div className="card">
              <h3>보유 평가손익</h3>
              {noHoldings
                ? <p className="muted" style={{ margin: 0 }}>보유 종목 없음</p>
                : holdings.totals.missingQuote === holdings.totals.openCount
                  ? <p className="muted" style={{ margin: 0 }}>시세가 없어 평가손익을 계산하지 못했습니다. <a href="/holdings">내 보유</a></p>
                  : (
                    <>
                      <div className={`big ${pnlTone(holdings.totals.pnlKrw)}`}>{signedWon(holdings.totals.pnlKrw)}</div>
                      <div className="muted">평가 {formatEasyWon(holdings.totals.marketValueKrw)} · 원가 {formatEasyWon(holdings.totals.costKrw)} · {holdings.totals.openCount}종목</div>
                    </>
                  )}
            </div>
          </div>

          <section className="card" style={{ marginTop: 16 }}>
            <h3>{isCurrentMonth ? "이번 달 현금흐름" : `${month} 현금흐름`}</h3>
            {emptyLedger
              ? <p className="muted" style={{ margin: 0 }}>이 달 거래가 없습니다. 통장 잔액과 다른 숫자입니다.</p>
              : (
                <>
                  <div className="flow">
                    <div><span className="muted">{EASY.income}</span><strong title={formatExactWon(cashflow.income)}>{formatEasyWon(cashflow.income)}</strong></div>
                    <div className="muted">→</div>
                    <div><span className="muted">{EASY.spent}</span><strong title={formatExactWon(spent)}>{formatEasyWon(spent)}</strong></div>
                    <div className="muted">→</div>
                    <div><span className="muted">{EASY.savingInvest}</span><strong title={formatExactWon(cashflow.savingAndInvest)}>{formatEasyWon(cashflow.savingAndInvest)}</strong></div>
                    <div className="muted">→</div>
                    <div><span className="muted">{EASY.remaining}</span><strong title={formatExactWon(cashflow.net)}>{formatEasyWon(cashflow.net)}</strong></div>
                  </div>
                  <p className="muted" style={{ margin: "8px 0 0" }}>
                    {EASY.remaining}은 이 달 거래로 계산한 월 현금흐름입니다. 통장 잔액({formatEasyWon(assets.liquid)})과 같지 않습니다.
                    {cashflow.income > 0 ? ` 소비율 ${pct(cashflow.spendingRate)} · 저축·투자율 ${pct(cashflow.savingRate)}.` : " 수입 분류 거래가 없어 비율은 표시하지 않습니다."}
                  </p>
                </>
              )}
            {guide && !emptyLedger && (
              <p style={{ margin: "10px 0 0" }}>
                저축·투자 목표 {formatEasyWon(guide.saveAndInvest)} 대비 실행액 {formatEasyWon(cashflow.savingAndInvest)}
                {profile && <> · <a href="/profile">급여·공제 입력</a></>}
              </p>
            )}
          </section>

          <section className="card" style={{ marginTop: 16 }}>
            <h3>이상 지출</h3>
            <p className="muted" style={{ margin: "0 0 8px" }}>
              소비 분류만 봅니다. 이전 {spendAnomaly.lookbackMonths}개월 최댓값보다 큰 달만 표시합니다.
            </p>
            {spendAnomaly.status === "empty" && <p className="muted" style={{ margin: 0 }}>이 달 소비로 볼 거래가 없습니다.</p>}
            {spendAnomaly.status === "insufficient" && (
              <p className="muted" style={{ margin: 0 }}>소비가 있는 이전 달은 {spendAnomaly.comparedMonths}개월이라 비교하지 않습니다.</p>
            )}
            {spendAnomaly.status === "ok" && spendAnomaly.flags.length === 0 && (
              <p className="muted" style={{ margin: 0 }}>분류별 소비는 이전 {spendAnomaly.lookbackMonths}개월 최댓값을 넘지 않습니다.</p>
            )}
            {spendAnomaly.flags.length > 0 && (
              <ul className="plain">
                {spendAnomaly.flags.map((f) => (
                  <li key={f.category}>
                    {categoryLabel(f.category)} {formatEasyWon(f.monthTotal)}
                    <span className="muted"> · 이전 최댓값 {formatEasyWon(f.baselineMax)} ({f.baselineMonth})</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card" style={{ marginTop: 16 }}>
            <h3>리스크</h3>
            <ul className="plain">{riskExplain.lines.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>

          <section className="card" style={{ marginTop: 16 }}>
            <h3>반복 패턴</h3>
            {repeatMistake.status === "empty" && <p className="muted" style={{ margin: 0 }}>체결이 없습니다.</p>}
            {repeatMistake.status === "insufficient" && (
              <p className="muted" style={{ margin: 0 }}>{repeatMistake.minCount}회 이상인 종목이 없습니다.</p>
            )}
            {repeatMistake.status === "ok" && repeatMistake.patterns.length > 0 && (
              <ul className="plain">
                {repeatMistake.patterns.map((p) => (
                  <li key={`${p.accountId}-${p.instrumentId}`}>
                    {p.symbol}{p.name ? ` (${p.name})` : ""} {p.count}회
                  </li>
                ))}
              </ul>
            )}
          </section>

          {(classRows.length > 0 || currencyRows.length > 0 || contrib.length > 0) && (
            <div className="grid" style={{ marginTop: 16 }}>
              {classRows.length > 0 && (
                <div className="card">
                  <h3>자산군 비중</h3>
                  <ul className="plain">
                    {classRows.map((c) => (
                      <li key={c.assetClass}>{c.label} {c.weight > 0 ? pct(c.weight) : "시세 없음"} · {c.count}종목</li>
                    ))}
                  </ul>
                </div>
              )}
              {currencyRows.length > 0 && (
                <div className="card">
                  <h3>통화 비중</h3>
                  <ul className="plain">
                    {currencyRows.map((c) => (
                      <li key={c.currency}>{c.currency} {c.weight != null ? pct(c.weight) : "시세 없음"} · {c.count}종목</li>
                    ))}
                  </ul>
                </div>
              )}
              {contrib.length > 0 && (
                <div className="card">
                  <h3>종목별 평가손익</h3>
                  <ul className="plain">
                    {contrib.map((p) => (
                      <li key={p.instrumentId}>{p.symbol} <Pnl n={p.pnlKrw} /><span className="muted"> · {p.name}</span></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {upcoming.length > 0 && (
            <section className="card" style={{ marginTop: 16 }}>
              <h3>{month} 예정</h3>
              <ul className="plain">
                {upcoming.map((u) => (
                  <li key={`${u.kind}-${u.title}`}>
                    <a href={u.href}>{u.title}</a>
                    <span className="muted"> · {u.scheduledOn}</span>
                    {u.amount != null && <span> · 예정 {formatEasyWon(u.amount)}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid" style={{ marginTop: 16 }} id="personal-todos">
            <section className="card">
              <h3>{EASY.alerts}</h3>
              {todos.length === 0
                ? <p className="muted" style={{ margin: 0 }}>지금 확인할 항목이 없습니다.</p>
                : (
                  <ul className="plain todo-list">
                    {todos.map((t) => (
                      <li key={t.id}><a href={t.href}>{t.label}</a></li>
                    ))}
                  </ul>
                )}
            </section>
            <section className="card">
              <h3>주요 뉴스 <a href="/news" className="muted">전체 보기</a></h3>
              {news.isLoading && <p className="muted">불러오는 중…</p>}
              {news.error && <p>오류: {news.error.message}</p>}
              <ul className="plain news-list">
                {news.data?.map((n) => (
                  <li key={n.id} className="news-item">
                    <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
                    {n.publisher && <div className="muted">{n.publisher}</div>}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <p style={{ marginTop: 20 }}>
            <a className="starter" href={`/chat?q=${encodeURIComponent(CHAT_Q)}`}>현재 재무 상태 묻기</a>
          </p>
        </DetailsMore>
      </div>
    );
  }

  // —— 비즈니스: 기존 배치 유지 ——
  return (
    <>
      <div className="page-head">
        <div>
          <h1 style={{ marginBottom: 4 }}>이번 달 현황</h1>
          <p className="muted" style={{ margin: 0 }}>
            대시보드 · 조회 {month} · 화면 기준 {asOf} (한국)
            {quoteAsOf ? ` · 보유 시세 ${quoteAsOf}` : ""}
            {quoteStale.staleCount > 0 && quoteStale.oldest && (
              <span className="warn" role="status"> · {quoteStaleItemsMessage(quoteStale.staleCount, quoteStale.oldest)}</span>
            )}
          </p>
        </div>
        <div className="row">
          <label className="muted" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            조회 월
            <select aria-label="조회 월" value={month} onChange={(e) => setMonth(e.target.value)}>
              {months.map((m) => (
                <option key={m} value={m}>{m}{m === kstMonth() ? " (이번 달)" : ""}</option>
              ))}
            </select>
          </label>
          <a className="starter" href="/accounts">내역 가져오기</a>
        </div>
      </div>

      {freshStart && (
        <div className="card onboarding" style={{ marginBottom: 16 }}>
          <h3>시작하기</h3>
          <p className="muted" style={{ margin: "0 0 8px" }}>계좌와 거래를 넣으면 순자산·현금흐름이 채워집니다. 보유는 체결을 입력한 뒤 시세를 모으면 평가손익이 나옵니다.</p>
          <div className="row">
            <a href="/accounts">계좌·거래</a>
            <a href="/holdings">보유·체결</a>
            <a href="/profile">프로필대장</a>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 16 }}>
        <NetWorthChart selectedMonth={month} onSelectMonth={setMonth} />
      </div>

      <div className="grid">
        <div className="card">
          <h3>현재 순자산</h3>
          <div className="big">{won(assets.net)}</div>
          <div className="muted">유동 {won(assets.liquid)} · 투자 {won(assets.invested)} · 부채 {won(assets.debt)}</div>
          {!isCurrentMonth && (
            <p className="muted" style={{ margin: "8px 0 0" }}>월말 잔액 기록이 없어 {month}의 순자산은 표시하지 않습니다. 위 숫자는 오늘 계좌 잔액입니다.</p>
          )}
        </div>
        <div className="card">
          <h3>{isCurrentMonth ? "이번 달 소비" : `${month} 소비`}</h3>
          {emptyLedger
            ? <p className="muted" style={{ margin: 0 }}>이 달 거래 없음</p>
            : (
              <>
                <div className="big">{won(spent)}</div>
                <div className="muted">고정 {won(cashflow.fixedCost)} · 변동 {won(cashflow.variableCost)}</div>
              </>
            )}
        </div>
        <div className="card">
          <h3>{isCurrentMonth ? "이번 달 저축·투자 실행액" : `${month} 저축·투자 실행액`}</h3>
          {emptyLedger
            ? <p className="muted" style={{ margin: 0 }}>이 달 거래 없음</p>
            : (
              <>
                <div className="big">{won(cashflow.savingAndInvest)}</div>
                <div className="muted">거래에서 저축·투자로 분류한 출금</div>
              </>
            )}
        </div>
        <div className="card">
          <h3>보유 평가손익</h3>
          {noHoldings
            ? <p className="muted" style={{ margin: 0 }}>보유 종목 없음</p>
            : holdings.totals.missingQuote === holdings.totals.openCount
              ? <p className="muted" style={{ margin: 0 }}>시세가 없어 평가손익을 계산하지 못했습니다. <a href="/holdings">보유</a></p>
              : (
                <>
                  <div className={`big ${pnlTone(holdings.totals.pnlKrw)}`}>{signedWon(holdings.totals.pnlKrw)}</div>
                  <div className="muted">평가 {won(holdings.totals.marketValueKrw)} · 원가 {won(holdings.totals.costKrw)} · {holdings.totals.openCount}종목</div>
                  {holdings.totals.missingQuote > 0 && (
                    <div className="muted">시세 없는 {holdings.totals.missingQuote}종목은 합계에 넣지 않았습니다.</div>
                  )}
                </>
              )}
        </div>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <h3>{isCurrentMonth ? "이번 달 현금흐름" : `${month} 현금흐름`}</h3>
        {emptyLedger
          ? <p className="muted" style={{ margin: 0 }}>이 달 거래가 없습니다. 통장 잔액과 다른 숫자입니다.</p>
          : (
            <>
              <div className="flow">
                <div><span className="muted">수입</span><strong>{won(cashflow.income)}</strong></div>
                <div className="muted">→</div>
                <div><span className="muted">소비</span><strong>{won(spent)}</strong></div>
                <div className="muted">→</div>
                <div><span className="muted">저축·투자</span><strong>{won(cashflow.savingAndInvest)}</strong></div>
                <div className="muted">→</div>
                <div><span className="muted">남은 금액</span><strong>{won(cashflow.net)}</strong></div>
              </div>
              <p className="muted" style={{ margin: "8px 0 0" }}>
                남은 금액은 이 달 거래로 계산한 월 현금흐름입니다. 통장 잔액({won(assets.liquid)})과 같지 않습니다.
                {cashflow.income > 0 ? ` 소비율 ${pct(cashflow.spendingRate)} · 저축·투자율 ${pct(cashflow.savingRate)}.` : " 수입 분류 거래가 없어 비율은 표시하지 않습니다."}
              </p>
            </>
          )}
        {guide && !emptyLedger && (
          <p style={{ margin: "10px 0 0" }}>
            저축·투자 목표 {won(guide.saveAndInvest)} 대비 실행액 {won(cashflow.savingAndInvest)}
            {profile && <> · <a href="/profile">프로필대장</a></>}
          </p>
        )}
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h3>이상 지출</h3>
        <p className="muted" style={{ margin: "0 0 8px" }}>
          소비 분류만 봅니다. 저축·투자·이체·미분류는 빼 두고, 이전 달에 없던 분류는 이상으로 보지 않습니다.
          이전 {spendAnomaly.lookbackMonths}개월 가운데 소비가 있는 달이 {spendAnomaly.minBaselineMonths}개월 이상일 때, 그 분류의 월 합계 최댓값보다 큰 달만 표시합니다.
        </p>
        {spendAnomaly.status === "empty" && (
          <p className="muted" style={{ margin: 0 }}>이 달 소비로 볼 거래가 없습니다.</p>
        )}
        {spendAnomaly.status === "insufficient" && (
          <p className="muted" style={{ margin: 0 }}>
            소비가 있는 이전 달은 {spendAnomaly.comparedMonths}개월이라 비교하지 않습니다.
          </p>
        )}
        {spendAnomaly.status === "ok" && spendAnomaly.flags.length === 0 && (
          <p className="muted" style={{ margin: 0 }}>
            분류별 소비는 이전 {spendAnomaly.lookbackMonths}개월 최댓값을 넘지 않습니다.
          </p>
        )}
        {spendAnomaly.flags.length > 0 && (
          <ul className="plain">
            {spendAnomaly.flags.map((f) => (
              <li key={f.category}>
                {categoryLabel(f.category)} {won(f.monthTotal)}
                <span className="muted"> · 이전 최댓값 {won(f.baselineMax)} ({f.baselineMonth})</span>
                {f.outliers.length > 0 && (
                  <ul className="plain">
                    {f.outliers.map((t) => (
                      <li key={t.id ?? `${t.date}-${t.amount}-${t.merchant ?? ""}`}>
                        <span className="muted">{t.date}</span>
                        {" "}
                        {t.merchant || t.memo || categoryLabel(f.category)}
                        {" "}
                        {won(t.amount)}
                      </li>
                    ))}
                  </ul>
                )}
                {f.outlierCount === 0 && (
                  <div className="muted">한 건이 월 최댓값을 넘긴 것은 아니고, 달 합계가 넘었습니다.</div>
                )}
                {f.outlierCount > f.outliers.length && (
                  <div className="muted">월 최댓값을 넘긴 거래 {f.outlierCount}건 중 {f.outliers.length}건만 표시합니다.</div>
                )}
              </li>
            ))}
          </ul>
        )}
        {isCurrentMonth && (
          <p className="muted" style={{ margin: "8px 0 0" }}>이 달은 아직 끝나지 않았습니다. 합계는 {asOf}까지의 거래입니다.</p>
        )}
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h3>리스크</h3>
        <p className="muted" style={{ margin: "0 0 8px" }}>
          시세가 있는 평가액 비중만 말합니다. 40%·20%는 투자성향과 같은 경험 규칙이고, 가격 변동폭은 계산하지 않습니다.
        </p>
        <ul className="plain">
          {riskExplain.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <h3>반복 패턴</h3>
        <p className="muted" style={{ margin: "0 0 8px" }}>
          손실 실현 뒤 같은 계좌·같은 종목을 다시 산 횟수만 셉니다. {repeatMistake.minCount}회 이상만 반복으로 봅니다. 실수라고 단정하지 않습니다.
        </p>
        {repeatMistake.status === "empty" && (
          <p className="muted" style={{ margin: 0 }}>체결이 없습니다.</p>
        )}
        {repeatMistake.status === "insufficient" && (
          <p className="muted" style={{ margin: 0 }}>{repeatMistake.minCount}회 이상인 종목이 없습니다.</p>
        )}
        {repeatMistake.status === "ok" && repeatMistake.patterns.length > 0 && (
          <ul className="plain">
            {repeatMistake.patterns.map((p) => (
              <li key={`${p.accountId}-${p.instrumentId}`}>
                {p.symbol}{p.name ? ` (${p.name})` : ""}
                {p.accountName ? <span className="muted"> · {p.accountName}</span> : null}
                {" "}
                {p.count}회
                <span className="muted"> · 최근 재매수 {p.lastBuyAt}</span>
                <ul className="plain">
                  {p.samples.map((s) => (
                    <li key={`${s.sellAt}-${s.buyAt}-${s.realizedPnlKrw}`}>
                      <span className="muted">손실 매도 {s.sellAt}</span>
                      {" "}
                      {won(s.realizedPnlKrw)}
                      {" → "}
                      <span className="muted">재매수 {s.buyAt}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(classRows.length > 0 || currencyRows.length > 0 || contrib.length > 0) && (
        <div className="grid" style={{ marginTop: 16 }}>
          {classRows.length > 0 && (
            <div className="card">
              <h3>자산군 비중</h3>
              <p className="muted" style={{ margin: "0 0 8px" }}>시세가 있는 평가액 기준. 평가손익이지 기간 수익률이 아닙니다.</p>
              <ul className="plain">
                {classRows.map((c) => (
                  <li key={c.assetClass}>
                    {c.label} {c.weight > 0 ? pct(c.weight) : "시세 없음"}
                    <span className="muted"> · {c.count}종목</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {currencyRows.length > 0 && (
            <div className="card">
              <h3>통화 비중</h3>
              <ul className="plain">
                {currencyRows.map((c) => (
                  <li key={c.currency}>
                    {c.currency}{" "}
                    {c.weight != null ? pct(c.weight) : "시세 없음"}
                    <span className="muted"> · {c.count}종목</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {contrib.length > 0 && (
            <div className="card">
              <h3>종목별 평가손익</h3>
              <p className="muted" style={{ margin: "0 0 8px" }}>실현손익·기간 수익률이 아닙니다.</p>
              <ul className="plain">
                {contrib.map((p) => (
                  <li key={p.instrumentId}>
                    {p.symbol} <Pnl n={p.pnlKrw} />
                    <span className="muted"> · {p.name}</span>
                  </li>
                ))}
              </ul>
              <div className="muted"><a href="/holdings">보유 전체</a></div>
            </div>
          )}
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="card" style={{ marginTop: 16 }}>
          <h3>{month} 예정</h3>
          <p className="muted" style={{ margin: "0 0 8px" }}>프로필에 적어 둔 예정일입니다. 통장 거래와 같지 않습니다.</p>
          <ul className="plain">
            {upcoming.map((u) => (
              <li key={`${u.kind}-${u.title}`}>
                <a href={u.href}>{u.title}</a>
                <span className="muted"> · {u.scheduledOn}</span>
                {u.amount != null && <span> · 예정 {won(u.amount)}</span>}
                {u.kind === "savings_pay" && (
                  u.actualAmount != null
                    ? <span className="muted"> · 실제 납입 {won(u.actualAmount)}</span>
                    : <span className="muted"> · 실제 납입 기록 없음</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card">
          <h3>확인할 일</h3>
          <p className="muted" style={{ margin: "0 0 8px" }}>
            미분류·시세 없음·이상 지출·보유 집중·반복 패턴을 모읍니다. 푸시·메일은 보내지 않습니다.
          </p>
          {todos.length === 0
            ? <p className="muted" style={{ margin: 0 }}>지금 확인할 항목이 없습니다.</p>
            : (
              <ul className="plain todo-list">
                {todos.map((t) => (
                  <li key={t.id}><a href={t.href}>{t.label}</a></li>
                ))}
              </ul>
            )}
        </section>
        <section className="card">
          <h3>주요 뉴스 <a href="/news" className="muted">전체 보기</a></h3>
          {news.isLoading && <p className="muted">불러오는 중…</p>}
          {news.error && <p>오류: {news.error.message}</p>}
          {news.data && news.data.length === 0 && <p className="muted" style={{ margin: 0 }}>수집된 뉴스가 없습니다.</p>}
          <ul className="plain news-list">
            {news.data?.map((n) => (
              <li key={n.id} className="news-item">
                <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
                {n.publisher && <div className="muted">{n.publisher}</div>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p style={{ marginTop: 20 }}>
        <a className="starter" href={`/chat?q=${encodeURIComponent(CHAT_Q)}`}>현재 재무 상태 묻기</a>
      </p>
    </>
  );
}
