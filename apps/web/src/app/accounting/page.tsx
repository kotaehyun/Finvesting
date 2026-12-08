"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildYearChoices,
  CHART_OF_ACCOUNTS_META,
  seoulTodayYear,
  STANDARD_CHART_OF_ACCOUNTS,
  type ExpenseMapRole,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { EASY } from "@/lib/easy-terms";
import { useUiMode } from "@/lib/ui-mode";
import { ExpenseMapPanel } from "./expense-map-panel";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

type SourceFilter = "all" | "transaction" | "dividend" | "interest" | "trade" | "payroll";

const SOURCE_LABELS: Record<SourceFilter, string> = {
  all: "전부",
  transaction: "생활비·수입",
  dividend: "배당",
  interest: "이자",
  trade: "주식 사고팔기",
  payroll: "월급",
};

const SOURCE_MENU: SourceFilter[] = ["all", "transaction", "dividend", "interest", "trade", "payroll"];

type ExportFormat = "douzone" | "wehago" | "semusarang" | "xlsx";

const EXPORT_FORMATS: Array<{ id: ExportFormat; label: string; usesChartCodes: boolean }> = [
  { id: "douzone", label: "더존", usesChartCodes: true },
  { id: "wehago", label: "위하고", usesChartCodes: true },
  { id: "semusarang", label: "세무사랑", usesChartCodes: true },
  { id: "xlsx", label: "엑셀 묶음", usesChartCodes: false },
];

const CHART_CODES_UNVERIFIED = !CHART_OF_ACCOUNTS_META.verifiedBy.trim();

const chartItems = (codes: string[]): Array<[string, string]> =>
  codes.flatMap((c) => {
    const a = STANDARD_CHART_OF_ACCOUNTS[c];
    return a ? [[a.code, a.name] as [string, string]] : [];
  });

export default function AccountingPage() {
  const mode = useUiMode();
  const business = mode === "business";
  const yearsQuery = trpc.accounting.availableYears.useQuery();
  const yearChoices = useMemo(
    () => yearsQuery.data?.years ?? buildYearChoices(seoulTodayYear(), null),
    [yearsQuery.data?.years],
  );
  const [selectedYear, setSelectedYear] = useState<number>(() => seoulTodayYear());
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [sourceType, setSourceType] = useState<SourceFilter>("all");
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("douzone");
  const [showChartGuide, setShowChartGuide] = useState(false);
  const [showExpenseMap, setShowExpenseMap] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<number | null>(null);
  const [mapRole, setMapRole] = useState<ExpenseMapRole>(() =>
    mode === "business" ? "business" : "personal",
  );

  useEffect(() => {
    setMapRole(mode === "business" ? "business" : "personal");
  }, [mode]);

  useEffect(() => {
    if (!yearChoices.length) return;
    if (!yearChoices.includes(selectedYear)) {
      setSelectedYear(yearChoices[0]!);
      setSelectedMonth("all");
      setSelectedVoucher(null);
    }
  }, [yearChoices, selectedYear]);

  const { data: journal, isLoading, refetch } = trpc.accounting.preview.useQuery({
    year: selectedYear,
    month: selectedMonth,
    sourceType,
    mapRole,
  });

  const exportMutation = trpc.accounting.exportFile.useMutation();

  const handleExport = async (format: ExportFormat) => {
    setIsExporting(format);
    try {
      const data = await exportMutation.mutateAsync({
        year: selectedYear,
        month: selectedMonth,
        format,
        mapRole,
      });

      let blob: Blob;
      if (data.isBase64) {
        const byteCharacters = atob(data.content);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        blob = new Blob([byteArray], { type: data.mimeType });
      } else {
        blob = new Blob([data.content], { type: data.mimeType });
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      alert(`전표 내보내기 실패: ${message}`);
    } finally {
      setIsExporting(null);
    }
  };

  const months = useMemo(
    () => [
      { value: "all", label: "전체" },
      ...Array.from({ length: 12 }, (_, i) => {
        const m = 12 - i;
        const value = `${selectedYear}-${String(m).padStart(2, "0")}`;
        return { value, label: `${m}월` };
      }),
    ],
    [selectedYear],
  );

  const unbalancedEntries = useMemo(() => {
    if (!journal?.entries.length) return [];
    return journal.entries
      .filter((e) => !e.isBalanced)
      .map((e) => ({
        ...e,
        gap: e.debitTotal - e.creditTotal,
      }))
      .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  }, [journal]);

  const selectedEntry = useMemo(() => {
    if (!journal?.entries.length) return null;
    if (selectedVoucher != null) {
      const hit = journal.entries.find((e) => e.voucherNo === selectedVoucher);
      if (hit) return hit;
    }
    return journal.entries[0] ?? null;
  }, [journal, selectedVoucher]);

  const pathLabel = [
    `${selectedYear}년`,
    selectedMonth === "all" ? "전체월" : selectedMonth,
    SOURCE_LABELS[sourceType],
  ].join(" · ");

  /** 비즈니스=복식 전문용어, 일반=쉬운 말 */
  const debitLabel = business ? "차변" : EASY.debitEasy;
  const creditLabel = business ? "대변" : EASY.creditEasy;
  const debitCol = debitLabel;
  const creditCol = creditLabel;
  const balancedMsg = business
    ? "차변과 대변이 일치합니다."
    : `${EASY.debitEasy}과 ${EASY.creditEasy}이 같습니다.`;
  const unbalancedMsg = business
    ? "차변과 대변이 일치하지 않습니다."
    : `${EASY.debitEasy}과 ${EASY.creditEasy}이 다릅니다.`;
  const lead = business
    ? "거래·배당·주식·급여를 복식 전표로 맞춥니다. 파일은 고른 월의 전부입니다. 위 종류 버튼은 화면만 거릅니다."
    : `돈이 ${EASY.creditEasy}과 ${EASY.debitEasy}을 한 장(전표)으로 맞춰 둔 기록입니다. 파일은 고른 월의 전부입니다. 위 종류 버튼은 화면만 거릅니다.`;
  const detailHint = business
    ? "한 줄을 누르면 오른쪽에 차변·대변 분개가 나옵니다."
    : `한 줄을 누르면 오른쪽에 ${EASY.debitEasy}·${EASY.creditEasy}이 나옵니다.`;

  return (
    <div className="erp wehago journal-page">
      <div className="erp-titlebar">
        <h1>
          <span className="wehago-mark" aria-hidden>전표</span>
          회계전표
          <span className="path">{pathLabel}</span>
        </h1>
        <div className="wehago-title-meta">
          <a href="/tax">세금/연말정산</a>
          <a href="/accounts">계좌·거래</a>
        </div>
      </div>

      <div className="erp-toolbar journal-toolbar">
        {yearChoices.map((y) => (
          <button
            key={y}
            type="button"
            className={selectedYear === y ? "primary" : ""}
            onClick={() => {
              setSelectedYear(y);
              setSelectedMonth("all");
              setSelectedVoucher(null);
            }}
          >
            {y}년
          </button>
        ))}
        <label className="journal-month">
          월
          <select
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setSelectedVoucher(null);
            }}
            aria-label="전표 월"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => refetch()}>새로고침</button>
        <div className="journal-export" role="group" aria-label="내보내기">
          {EXPORT_FORMATS.find((f) => f.id === exportFormat)?.usesChartCodes &&
            (CHART_CODES_UNVERIFIED ? (
              <p className="journal-export-warn" role="note">
                계정 코드가 아직 확인되지 않았습니다. 받는 프로그램의 계정과목과 대조하세요.
              </p>
            ) : (
              <p className="erp-hint" role="note">
                전산회계 표준 계정코드입니다. 회사에서 계정코드를 바꿨다면 그 코드표가 우선입니다.
              </p>
            ))}
          <span className="erp-hint">이 달 전체 파일</span>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
            aria-label="내보내기 형식"
          >
            {EXPORT_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
          <button
            type="button"
            className="primary"
            disabled={isExporting !== null}
            onClick={() => handleExport(exportFormat)}
          >
            {isExporting ? "생성 중…" : "내보내기"}
          </button>
        </div>
      </div>

      <div className="erp-body">
        <div className="erp-work">
          <div className="journal-sources" role="group" aria-label="돈 종류">
            {SOURCE_MENU.map((id) => (
              <button
                key={id}
                type="button"
                className={sourceType === id ? "on" : ""}
                aria-pressed={sourceType === id}
                onClick={() => {
                  setSourceType(id);
                  setSelectedVoucher(null);
                }}
              >
                {SOURCE_LABELS[id]}
              </button>
            ))}
            <button type="button" className={showChartGuide ? "on" : ""} aria-pressed={showChartGuide} onClick={() => setShowChartGuide((v) => !v)}>
              계정 이름표
            </button>
            <button
              type="button"
              className={showExpenseMap ? "on" : ""}
              aria-pressed={showExpenseMap}
              onClick={() => setShowExpenseMap((v) => !v)}
            >
              {business ? "비용계정 매핑" : "비용 맞추기"}
            </button>
          </div>
          <p className="erp-plain-lead">{lead}</p>
          <div className="wehago-kpis fund-compact-kpi">
            <div className="wehago-kpi">
              <span className="k">{business ? "전표 건수" : "기록 건수"}</span>
              <span className="v">{journal ? `${journal.totalVouchers}건` : "—"}</span>
            </div>
            <div className="wehago-kpi">
              <span className="k">{debitCol}</span>
              <span className="v">{journal ? won(journal.debitSum) : "—"}</span>
            </div>
            <div className="wehago-kpi">
              <span className="k">{creditCol}</span>
              <span className="v">{journal ? won(journal.creditSum) : "—"}</span>
            </div>
            <div className="wehago-kpi">
              <span className="k">{business ? "대차평형" : "맞춰짐 여부"}</span>
              <span className="v">
                {journal == null
                  ? "—"
                  : journal.isAllBalanced
                    ? business
                      ? "일치"
                      : "맞음"
                    : won(journal.difference)}
              </span>
            </div>
          </div>

          {showChartGuide && (
            <div className="erp-panel" style={{ paddingBottom: 0 }}>
              <div className="statements-erp-grids">
                <AccountGuide title="100 자산" items={chartItems(["101", "103", "104", "107", "136"])} />
                <AccountGuide title="200 부채" items={chartItems(["251", "253", "254", "260"])} />
                <AccountGuide title="수익" items={chartItems(["401", "501", "901", "903", "906"])} />
                <AccountGuide title="비용" items={chartItems(["811", "812", "813", "814", "815", "819", "821", "951"])} />
              </div>
            </div>
          )}

          {showExpenseMap && (
            <ExpenseMapPanel business={business} role={mapRole} onRoleChange={setMapRole} />
          )}

          <div className="journal-split">
            <div className="erp-panel journal-list">
              <h3>전표 · {journal?.entries.length ?? 0}건</h3>
              <p className="erp-hint">{detailHint}</p>

              {isLoading && <p className="erp-hint">기록 모으는 중…</p>}
              {!isLoading && (!journal || journal.entries.length === 0) && (
                <p className="erp-hint">이 기간에 생활비·배당·주식·월급 기록이 없습니다.</p>
              )}

              {journal && !journal.isAllBalanced && unbalancedEntries.length > 0 && (
                <div className="journal-find-panel" role="status">
                  <p className="journal-find-title">
                    {business ? "불일치 전표" : "안 맞는 전표"} {unbalancedEntries.length}건 찾음
                    <em>
                      · {business ? "총 차액" : "차이"} {won(Math.abs(journal.difference))}
                      {journal.difference > 0
                        ? business
                          ? ` (${debitLabel} 초과)`
                          : ` (${debitLabel} 큼)`
                        : journal.difference < 0
                          ? business
                            ? ` (${creditLabel} 초과)`
                            : ` (${creditLabel} 큼)`
                          : ""}
                    </em>
                  </p>
                  <ul className="journal-find-list">
                    {unbalancedEntries.map((e) => {
                      const on = selectedEntry?.voucherNo === e.voucherNo;
                      const gapLabel =
                        e.gap === 0
                          ? business
                            ? "차·대변 불명"
                            : "차이 불명"
                          : e.gap > 0
                            ? `${debitLabel} +${won(e.gap)}`
                            : `${creditLabel} +${won(-e.gap)}`;
                      return (
                        <li key={e.voucherNo}>
                          <button
                            type="button"
                            className={on ? "on" : ""}
                            onClick={() => setSelectedVoucher(e.voucherNo)}
                          >
                            <span>#{e.voucherNo}</span>
                            <span>{e.date}</span>
                            <span>{sourceLabel(e.sourceType)}</span>
                            <span className="memo">{slipTitle(e)}</span>
                            <span className="gap bad">{gapLabel}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {journal && journal.entries.length > 0 && (
                <div className="table-wrap">
                  <table className="erp-grid">
                    <thead>
                      <tr>
                        <th>날짜</th>
                        <th>번호</th>
                        <th>종류</th>
                        <th>적요</th>
                        <th className="num">{debitCol}</th>
                        <th className="num">{creditCol}</th>
                        <th>{business ? "평형" : "맞춤"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {journal.entries.map((group) => {
                        const on = selectedEntry?.voucherNo === group.voucherNo;
                        return (
                          <tr
                            key={group.voucherNo}
                            id={`journal-voucher-${group.voucherNo}`}
                            className={[
                              on ? "sel on" : "",
                              !group.isBalanced ? "row-unbalanced" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            onClick={() => setSelectedVoucher(group.voucherNo)}
                          >
                            <td className="ro">{group.date}</td>
                            <td className="ro">#{group.voucherNo}</td>
                            <td className="ro">{sourceLabel(group.sourceType)}</td>
                            <td className="ro">{slipTitle(group)}</td>
                            <td className="ro num">{won(group.debitTotal)}</td>
                            <td className="ro num">{won(group.creditTotal)}</td>
                            <td className={`ro ${group.isBalanced ? "flat" : "warn"}`}>
                              {group.isBalanced
                                ? business
                                  ? "일치"
                                  : "맞음"
                                : business
                                  ? "불일치"
                                  : "안 맞음"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr
                        className={`journal-total-row ${journal.isAllBalanced ? "is-balanced" : "is-unbalanced"}`}
                      >
                        <td className="ro" colSpan={4}>
                          총액합계
                          <em className={journal.isAllBalanced ? "ok" : "bad"}>
                            {journal.isAllBalanced
                              ? business
                                ? " · 일치"
                                : " · 맞음"
                              : business
                                ? ` · 불일치 (차액 ${won(journal.difference)})`
                                : ` · 안 맞음 (차액 ${won(journal.difference)})`}
                          </em>
                        </td>
                        <td className="ro num debit">{won(journal.debitSum)}</td>
                        <td className="ro num credit">{won(journal.creditSum)}</td>
                        <td className="ro">
                          {journal.isAllBalanced ? (
                            <span className="journal-balance-chip ok">
                              {business ? "일치" : "맞음"}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="journal-balance-chip bad"
                              onClick={() => {
                                const first = unbalancedEntries[0];
                                if (!first) return;
                                setSelectedVoucher(first.voucherNo);
                                document
                                  .getElementById(`journal-voucher-${first.voucherNo}`)
                                  ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                              }}
                            >
                              {business ? "불일치 · 찾기" : "안 맞음 · 찾기"}
                            </button>
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            <aside className="journal-detail" aria-label="고른 전표">
              <h3>{selectedEntry ? `#${selectedEntry.voucherNo} ${selectedEntry.date}` : "고른 전표"}</h3>
              {selectedEntry ? (
                <>
                  <p className={`erp-hint ${selectedEntry.isBalanced ? "" : "journal-detail-unbalanced"}`.trim()}>
                    {sourceLabel(selectedEntry.sourceType)} ·{" "}
                    {selectedEntry.isBalanced
                      ? balancedMsg
                      : `${unbalancedMsg} · ${debitLabel} ${won(selectedEntry.debitTotal)} / ${creditLabel} ${won(selectedEntry.creditTotal)} (차액 ${won(Math.abs(selectedEntry.debitTotal - selectedEntry.creditTotal))})`}
                  </p>
                  <table className="erp-grid">
                    <thead>
                      <tr>
                        <th>{business ? "구분" : "쪽"}</th>
                        <th>{business ? "계정과목" : "항목"}</th>
                        <th className="num">금액</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedEntry.lines.map((line) => (
                        <tr key={line.lineNo}>
                          <td className="ro">{line.side === "debit" ? debitLabel : creditLabel}</td>
                          <td className="ro">
                            {line.accountCode} {line.accountName}
                            {(line.memo || line.counterparty) && (
                              <em>{[line.counterparty, line.memo].filter(Boolean).join(" · ")}</em>
                            )}
                          </td>
                          <td className="ro num">{won(line.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <p className="erp-hint">전표가 없습니다.</p>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function sourceLabel(sourceType: string) {
  if (sourceType in SOURCE_LABELS && sourceType !== "all") return SOURCE_LABELS[sourceType as SourceFilter];
  return sourceType;
}

function slipTitle(group: { lines: Array<{ memo: string; counterparty: string }> }) {
  const line = group.lines.find((l) => l.memo.trim()) ?? group.lines[0];
  const text = (line?.memo || line?.counterparty || "").trim();
  return text || "내용 없음";
}

function AccountGuide({ title, items }: { title: string; items: Array<[string, string]> }) {
  return (
    <section className="wehago-widget">
      <h3>{title}</h3>
      <table className="erp-props">
        <tbody>
          {items.map(([code, name]) => (
            <tr key={code}>
              <th>{code}</th>
              <td className="ro">{name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
