"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { assetClassLabel, formatEasyWon, formatExactWon, pnlTone, signedWon } from "@finvesting/core";
import { useUiMode } from "@/lib/ui-mode";
import { EASY } from "@/lib/easy-terms";
import { DetailsMore } from "@/components/details-more";
import { DataTable, type DataTableCol } from "@/components/data-table";
import { InvestTrail } from "../invest-trail";
import { Pnl } from "../pnl";
import { HoldingsCandleChart } from "./candle-chart";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const qty = (n: number) => {
  const s = n.toFixed(8).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};
const money = (n: number, currency: string) =>
  currency === "KRW" ? won(n) : `${n.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${currency}`;

const CLASSES = [
  { id: "stock", label: "주식" },
  { id: "etf", label: "ETF" },
  { id: "crypto", label: "코인" },
  { id: "bond", label: "채권" },
  { id: "fund", label: "펀드" },
  { id: "other", label: "기타" },
] as const;

type ClassId = (typeof CLASSES)[number]["id"];

function localNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type HoldRow = {
  id: string;
  instrumentId: string;
  account: string;
  assetClass: string;
  symbol: string;
  name: string;
  quantity: number;
  avgCost: number;
  lastPrice: number | null;
  marketValue: number | null;
  pnl: number | null;
  pnlRate: number | null;
  weight: number | null;
  currency: string;
};

const HOLD_COLS: DataTableCol<HoldRow>[] = [
  { key: "account", title: "계좌", sortable: true },
  { key: "assetClass", title: "자산군", sortable: true },
  { key: "symbol", title: "종목", sortable: true },
  { key: "quantity", title: "수량", sortable: true, numeric: true, format: (v) => qty(Number(v)) },
  {
    key: "avgCost",
    title: "평단",
    sortable: true,
    numeric: true,
    format: (v, row) => money(Number(v), row.currency),
  },
  {
    key: "lastPrice",
    title: "현재가",
    sortable: true,
    numeric: true,
    format: (v, row) => (v == null ? "—" : money(Number(v), row.currency)),
  },
  {
    key: "marketValue",
    title: "평가",
    sortable: true,
    numeric: true,
    format: (v) => (v == null ? "—" : won(Number(v))),
  },
  {
    key: "pnl",
    title: "손익",
    sortable: true,
    numeric: true,
    format: (v) => (v == null ? "—" : signedWon(Number(v))),
    cellClass: (v) => (v == null ? undefined : pnlTone(Number(v))),
  },
  {
    key: "pnlRate",
    title: "수익률",
    sortable: true,
    numeric: true,
    format: (v) =>
      v == null ? "—" : `${Number(v) >= 0 ? "+" : ""}${(Number(v) * 100).toFixed(1)}%`,
    cellClass: (v) => (v == null ? undefined : pnlTone(Number(v))),
  },
  {
    key: "weight",
    title: "비중",
    sortable: true,
    numeric: true,
    format: (v) => (v == null ? "—" : `${(Number(v) * 100).toFixed(1)}%`),
  },
];

export default function HoldingsPage() {
  const mode = useUiMode();
  const personal = mode === "personal";
  const router = useRouter();
  const accounts = trpc.accounts.list.useQuery();
  const instruments = trpc.market.instruments.useQuery();
  const holdings = trpc.trades.holdings.useQuery();
  const hasUpbit = useMemo(
    () => (holdings.data?.positions ?? []).some((p) => p.market.toUpperCase() === "UPBIT"),
    [holdings.data?.positions],
  );
  const liveMarks = trpc.trades.liveMarks.useQuery(undefined, {
    enabled: hasUpbit,
    refetchInterval: hasUpbit ? 5_000 : false,
    refetchOnWindowFocus: true,
  });
  const trades = trpc.trades.list.useQuery({ limit: 50 });
  const ensure = trpc.trades.ensureInstrument.useMutation();
  const create = trpc.trades.create.useMutation();
  const remove = trpc.trades.remove.useMutation();
  const utils = trpc.useUtils();

  const investAccounts = useMemo(
    () => (accounts.data ?? []).filter((a) => a.type === "brokerage" || a.type === "crypto" || a.type === "pension"),
    [accounts.data],
  );
  const accountChoices = investAccounts.length ? investAccounts : (accounts.data ?? []);

  const [accountId, setAccountId] = useState("");

  useEffect(() => {
    if (accountId || !accountChoices.length) return;
    setAccountId(accountChoices[0]!.id);
  }, [accountId, accountChoices]);
  const [instrumentId, setInstrumentId] = useState("");
  const [newSymbol, setNewSymbol] = useState("");
  const [newMarket, setNewMarket] = useState("UPBIT");
  const [newName, setNewName] = useState("");
  const [newClass, setNewClass] = useState<ClassId>("crypto");
  const [newCurrency, setNewCurrency] = useState("KRW");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [fee, setFee] = useState("0");
  const [tax, setTax] = useState("0");
  const [fxRate, setFxRate] = useState("");
  const [tradedAt, setTradedAt] = useState(localNow);
  const [memo, setMemo] = useState("");
  const [msg, setMsg] = useState("");
  const [chartInstrumentId, setChartInstrumentId] = useState("");

  const selected = instruments.data?.find((i) => i.id === instrumentId);
  const needFx = selected != null && selected.currency !== "KRW";

  async function refresh() {
    await Promise.all([
      holdings.refetch(),
      liveMarks.refetch(),
      trades.refetch(),
      instruments.refetch(),
      utils.dashboard.overview.invalidate(),
    ]);
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      let instId = instrumentId;
      if (!instId) {
        if (!newSymbol.trim() || !newName.trim()) {
          setMsg("기존 종목을 고르거나 새 종목 심볼·이름을 입력하세요");
          return;
        }
        const inst = await ensure.mutateAsync({
          symbol: newSymbol, market: newMarket, name: newName, assetClass: newClass, currency: newCurrency,
        });
        instId = inst.id;
        setInstrumentId(inst.id);
      }
      if (!accountId) {
        setMsg("계좌를 선택하세요");
        return;
      }
      await create.mutateAsync({
        accountId,
        instrumentId: instId,
        side,
        quantity: Number(quantity),
        price: Number(price),
        fee: Number(fee) || 0,
        tax: Number(tax) || 0,
        fxRate: fxRate ? Number(fxRate) : undefined,
        tradedAt: new Date(tradedAt).toISOString(),
        memo: memo.trim() || undefined,
      });
      setQuantity(""); setPrice(""); setMemo("");
      setMsg("체결을 저장했습니다");
      await refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err));
    }
  }

  async function onRemove(id: string) {
    setMsg("");
    try {
      await remove.mutateAsync({ id });
      await refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err));
    }
  }

  const busy = create.isPending || ensure.isPending;

  const h = useMemo(() => {
    const base = holdings.data;
    if (!base) return null;
    if (liveMarks.data?.status === "ok" && (liveMarks.data.totals.liveCount ?? 0) > 0) {
      return {
        ...base,
        positions: liveMarks.data.positions,
        totals: {
          ...base.totals,
          marketValueKrw: liveMarks.data.totals.marketValueKrw,
          costKrw: liveMarks.data.totals.costKrw,
          pnlKrw: liveMarks.data.totals.pnlKrw,
          missingQuote: liveMarks.data.totals.missingQuote,
        },
        liveAsOf: liveMarks.data.asOf,
        liveCount: liveMarks.data.totals.liveCount,
        liveStatus: liveMarks.data.status as "ok" | "empty" | "unavailable",
      };
    }
    return {
      ...base,
      liveAsOf: null as string | null,
      liveCount: 0,
      liveStatus: (liveMarks.data?.status ?? (hasUpbit ? "unavailable" : "empty")) as
        | "ok"
        | "empty"
        | "unavailable",
    };
  }, [holdings.data, liveMarks.data, hasUpbit]);

  useEffect(() => {
    if (chartInstrumentId) return;
    const first = h?.positions?.[0]?.instrumentId;
    if (first) setChartInstrumentId(first);
  }, [chartInstrumentId, h?.positions]);

  const chartPos = useMemo(
    () => h?.positions?.find((p) => p.instrumentId === chartInstrumentId) ?? null,
    [h?.positions, chartInstrumentId],
  );
  const chartQuotes = trpc.market.quotes.useQuery(
    { instrumentId: chartInstrumentId, limit: 180 },
    { enabled: !!chartInstrumentId },
  );

  const holdRows: HoldRow[] = useMemo(() => {
    const positions = h?.positions ?? [];
    const totalMv = positions.reduce((s, p) => s + (p.marketValueKrw ?? 0), 0);
    return positions.map((p) => ({
      id: `${p.accountId}:${p.instrumentId}`,
      instrumentId: p.instrumentId,
      account: `${p.institution ? `${p.institution} · ` : ""}${p.accountName}`,
      assetClass: assetClassLabel(p.assetClass),
      symbol: p.symbol,
      name: `${p.market} ${p.name}`,
      quantity: p.quantity,
      avgCost: p.avgCost,
      lastPrice: p.lastPrice,
      marketValue: p.marketValueKrw,
      pnl: p.pnlKrw,
      pnlRate: p.pnlRate,
      weight: p.marketValueKrw != null && totalMv > 0 ? p.marketValueKrw / totalMv : null,
      currency: p.currency,
    }));
  }, [h?.positions]);

  return (
    <div className={personal ? "card-page" : "erp wehago holdings-page"}>
      {personal ? (
        <div className="card-page-head">
          <div>
            <h1>내 보유</h1>
            <p className="lead">
              {h && h.totals.openCount > 0 && h.totals.pnlKrw != null
                ? <>{EASY.holdingsPnl}{" "}
                    <strong title={formatExactWon(h.totals.pnlKrw)} className={h.totals.pnlKrw >= 0 ? "up" : "down"}>
                      {formatEasyWon(h.totals.pnlKrw)}
                    </strong>
                    {" "}입니다. 시세가 있는 종목만 합치며, 수수료·세금은 빼지 않은 평가액입니다.
                    {h.liveCount > 0 && h.liveAsOf
                      ? ` 업비트 호가 연동 ${new Date(h.liveAsOf).toLocaleTimeString("ko-KR")} 기준.`
                      : hasUpbit && h.liveStatus === "unavailable"
                        ? " 업비트 호가를 잠시 못 불러 수집 종가로 봅니다."
                        : ""}
                  </>
                : "산 주식·코인을 적으면 평단과 이익·손실을 보여 줍니다. 시세가 있으면 평가손익도 나옵니다."}
            </p>
          </div>
        </div>
      ) : (
        <div className="erp-titlebar">
          <h1>
            <span className="wehago-mark" aria-hidden>보유</span>
            보유 · 체결
          </h1>
          <div className="wehago-title-meta">
            <a href="/accounts">계좌·거래</a>
            <a href="/fundamentals">기업 숫자</a>
          </div>
        </div>
      )}
      {!personal && (
        <div className="erp-toolbar">
          <InvestTrail current="holdings" variant="erp" />
        </div>
      )}

      <div className={personal ? undefined : "erp-body holdings-erp-body"}>
      {personal ? (
        <DetailsMore storageKey="holdings-add" label={EASY.add}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3>사고팔기 기록 추가</h3>
            {!accounts.data?.length && <p className="muted">먼저 <a href="/accounts">계좌</a>를 등록하세요.</p>}
            <form onSubmit={onCreate}>
              <div className="field-grid" style={{ marginBottom: 8 }}>
                <label>
                  계좌
                  <select value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
                    <option value="">계좌 선택</option>
                    {accountChoices.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  종목
                  <select value={instrumentId} onChange={(e) => setInstrumentId(e.target.value)}>
                    <option value="">종목 선택 또는 아래 신규</option>
                    {instruments.data?.map((i) => (
                      <option key={i.id} value={i.id}>{i.symbol} · {i.market} · {i.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  매수/매도
                  <select value={side} onChange={(e) => setSide(e.target.value as "buy" | "sell")}>
                    <option value="buy">매수</option>
                    <option value="sell">매도</option>
                  </select>
                </label>
              </div>
              {!instrumentId && (
                <div className="field-grid" style={{ marginBottom: 8 }}>
                  <label>심볼<input value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)} placeholder="예: BTC, 005930" /></label>
                  <label>시장<input value={newMarket} onChange={(e) => setNewMarket(e.target.value)} placeholder="UPBIT, KRX, US" /></label>
                  <label>이름<input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="종목 이름" /></label>
                  <label>
                    자산군
                    <select value={newClass} onChange={(e) => setNewClass(e.target.value as ClassId)}>
                      {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </label>
                  <label>통화<input value={newCurrency} onChange={(e) => setNewCurrency(e.target.value)} placeholder="KRW" /></label>
                </div>
              )}
              <div className="field-grid">
                <label>수량<input value={quantity} onChange={(e) => setQuantity(e.target.value)} type="number" step="any" min="0" required /></label>
                <label>단가<input value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="any" min="0" required /></label>
                <label>수수료<input value={fee} onChange={(e) => setFee(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" /></label>
                <label>세금<input value={tax} onChange={(e) => setTax(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" /></label>
                {needFx && <label>환율<input value={fxRate} onChange={(e) => setFxRate(e.target.value)} type="number" step="any" min="0" placeholder="비우면 USDKRW" /></label>}
                <label>체결 시각<input value={tradedAt} onChange={(e) => setTradedAt(e.target.value)} type="datetime-local" required /></label>
                <label>메모<input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="선택" /></label>
              </div>
              <div className="row" style={{ marginTop: 10 }}>
                <button type="submit" disabled={busy || !accountChoices.length}>저장</button>
              </div>
            </form>
            {msg && <p className="muted" style={{ marginTop: 8 }}>{msg}</p>}
          </div>
        </DetailsMore>
      ) : (
      <div className="erp-panel" style={{ marginBottom: 16 }}>
        <h3>체결 추가</h3>
        {!accounts.data?.length && <p className="muted">먼저 <a href="/accounts">계좌</a>를 등록하세요.</p>}
        <form onSubmit={onCreate}>
          <div className="field-grid" style={{ marginBottom: 8 }}>
            <label>
              계좌
              <select value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
                <option value="">계좌 선택</option>
                {accountChoices.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </label>
            <label>
              종목
              <select value={instrumentId} onChange={(e) => setInstrumentId(e.target.value)}>
                <option value="">종목 선택 또는 아래 신규</option>
                {instruments.data?.map((i) => (
                  <option key={i.id} value={i.id}>{i.symbol} · {i.market} · {i.name}</option>
                ))}
              </select>
            </label>
            <label>
              매수/매도
              <select value={side} onChange={(e) => setSide(e.target.value as "buy" | "sell")}>
                <option value="buy">매수</option>
                <option value="sell">매도</option>
              </select>
            </label>
          </div>
          {!instrumentId && (
            <div className="field-grid" style={{ marginBottom: 8 }}>
              <label>심볼<input value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)} placeholder="예: BTC, 005930" /></label>
              <label>시장<input value={newMarket} onChange={(e) => setNewMarket(e.target.value)} placeholder="UPBIT, KRX, US" /></label>
              <label>이름<input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="종목 이름" /></label>
              <label>
                자산군
                <select value={newClass} onChange={(e) => setNewClass(e.target.value as ClassId)}>
                  {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </label>
              <label>통화<input value={newCurrency} onChange={(e) => setNewCurrency(e.target.value)} placeholder="KRW" /></label>
            </div>
          )}
          <div className="field-grid">
            <label>수량<input value={quantity} onChange={(e) => setQuantity(e.target.value)} type="number" step="any" min="0" required /></label>
            <label>단가<input value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="any" min="0" required /></label>
            <label>수수료<input value={fee} onChange={(e) => setFee(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" /></label>
            <label>세금<input value={tax} onChange={(e) => setTax(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" /></label>
            {needFx && <label>환율<input value={fxRate} onChange={(e) => setFxRate(e.target.value)} type="number" step="any" min="0" placeholder="비우면 USDKRW" /></label>}
            <label>체결 시각<input value={tradedAt} onChange={(e) => setTradedAt(e.target.value)} type="datetime-local" required /></label>
            <label>메모<input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="선택" /></label>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button type="submit" disabled={busy || !accountChoices.length}>저장</button>
          </div>
        </form>
        {msg && <p className="muted" style={{ marginTop: 8 }}>{msg}</p>}
      </div>
      )}

      {chartPos && (
        <div className={personal ? "card" : "erp-panel"} style={{ marginBottom: 16 }}>
          <HoldingsCandleChart
            symbol={chartPos.symbol}
            name={`${chartPos.market} ${chartPos.name}`}
            market={chartPos.market}
            currency={chartPos.currency}
            quotes={chartQuotes.data}
            isLoading={chartQuotes.isLoading}
            avgCost={chartPos.avgCost}
            sourceHint={chartQuotes.data?.[0]?.source ?? null}
          />
          {!personal && (
            <p className="muted" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="link"
                onClick={() => router.push(`/statements?q=${encodeURIComponent(chartPos.symbol)}`)}
              >
                재무제표에서 {chartPos.symbol} 찾기
              </button>
            </p>
          )}
        </div>
      )}

      <div className={personal ? "card" : "erp-panel"} style={{ marginBottom: 16 }}>
        <h3>보유</h3>
        {!h?.positions.length && <p className="muted">아직 열린 포지션이 없습니다.</p>}
        {h && h.totals.openCount > 0 && (
          <p className="muted">
            평가 {personal ? formatEasyWon(h.totals.marketValueKrw) : won(h.totals.marketValueKrw)} · 원가{" "}
            {personal ? formatEasyWon(h.totals.costKrw) : won(h.totals.costKrw)} · 평가손익 <Pnl n={h.totals.pnlKrw} />
            {h.totals.missingQuote ? ` · 시세 없는 종목 ${h.totals.missingQuote}` : ""}
            {h.liveCount > 0
              ? ` · 업비트 실시간 ${h.liveCount}종목${h.liveAsOf ? ` (${new Date(h.liveAsOf).toLocaleTimeString("ko-KR")})` : ""}`
              : " · 미장·국내는 수집 종가(실시간 연동 없음)"}
            {h.positions.length > 0 ? " · 행을 누르면 위 봉차트가 바뀝니다." : ""}
          </p>
        )}
        {!!h?.positions.length && personal && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>계좌</th><th>자산군</th><th>종목</th><th>수량</th><th>평단</th><th>현재가</th><th>평가</th><th>손익</th></tr></thead>
              <tbody>
                {h.positions.map((p) => (
                  <tr
                    key={`${p.accountId}:${p.instrumentId}`}
                    className={p.instrumentId === chartInstrumentId ? "hold-row-on" : undefined}
                    tabIndex={0}
                    role="button"
                    aria-pressed={p.instrumentId === chartInstrumentId}
                    onClick={() => setChartInstrumentId(p.instrumentId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setChartInstrumentId(p.instrumentId);
                      }
                    }}
                  >
                    <td>{p.institution ? `${p.institution} · ` : ""}{p.accountName}</td>
                    <td>{assetClassLabel(p.assetClass)}</td>
                    <td>{p.symbol} <span className="muted">{p.market} {p.name}</span></td>
                    <td>{qty(p.quantity)}</td>
                    <td>{money(p.avgCost, p.currency)}</td>
                    <td>{p.lastPrice != null ? `${money(p.lastPrice, p.currency)}` : "없음"}{p.lastDate ? <span className="muted"> {p.lastDate}</span> : null}</td>
                    <td>{p.marketValueKrw != null ? won(p.marketValueKrw) : "—"}</td>
                    <td>{p.pnlKrw != null ? <Pnl n={p.pnlKrw} rate={p.pnlRate ?? 0} /> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!!holdRows.length && !personal && (
          <DataTable
            storageKey="holdings-pos"
            columns={HOLD_COLS}
            rows={holdRows}
            footer={{
              account: "합계",
              marketValue: h?.totals.marketValueKrw ?? null,
              pnl: h?.totals.pnlKrw ?? null,
              weight: holdRows.some((r) => r.weight != null) ? 1 : null,
            }}
            onRowOpen={(row) => {
              setChartInstrumentId(row.instrumentId);
            }}
          />
        )}
      </div>

      <div className={personal ? "card" : "erp-panel"}>
        <h3>최근 체결</h3>
        {!trades.data?.length && <p className="muted">체결이 없습니다.</p>}
        {!!trades.data?.length && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>시각</th><th>계좌</th><th>종목</th><th>구분</th><th>수량</th><th>단가</th><th></th></tr></thead>
              <tbody>
                {trades.data.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.tradedAt).toLocaleString("ko-KR")}</td>
                    <td>{t.institution ? `${t.institution} · ` : ""}{t.accountName}</td>
                    <td>{t.symbol} <span className="muted">{t.market}</span></td>
                    <td>{t.side === "buy" ? "매수" : "매도"}</td>
                    <td>{qty(Number(t.quantity))}</td>
                    <td>{money(Number(t.price), t.currency)}</td>
                    <td><button type="button" className="link" onClick={() => onRemove(t.id)} disabled={remove.isPending}>삭제</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
