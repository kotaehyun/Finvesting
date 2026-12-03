"use client";

import type { FormEvent, Dispatch, SetStateAction } from "react";

export const TRADE_ASSET_CLASSES = [
  { id: "stock", label: "주식" },
  { id: "etf", label: "ETF" },
  { id: "crypto", label: "코인" },
  { id: "bond", label: "채권" },
  { id: "fund", label: "펀드" },
  { id: "other", label: "기타" },
] as const;

export type TradeAssetClassId = (typeof TRADE_ASSET_CLASSES)[number]["id"];

type AccountOpt = { id: string; name: string };
type InstrumentOpt = { id: string; symbol: string; market: string; name: string };

type Props = {
  onSubmit: (e: FormEvent) => void;
  accountChoices: AccountOpt[];
  hasAccounts: boolean;
  instruments: InstrumentOpt[] | undefined;
  accountId: string;
  setAccountId: Dispatch<SetStateAction<string>>;
  instrumentId: string;
  setInstrumentId: Dispatch<SetStateAction<string>>;
  side: "buy" | "sell";
  setSide: Dispatch<SetStateAction<"buy" | "sell">>;
  newSymbol: string;
  setNewSymbol: Dispatch<SetStateAction<string>>;
  newMarket: string;
  setNewMarket: Dispatch<SetStateAction<string>>;
  newName: string;
  setNewName: Dispatch<SetStateAction<string>>;
  newClass: TradeAssetClassId;
  setNewClass: Dispatch<SetStateAction<TradeAssetClassId>>;
  newCurrency: string;
  setNewCurrency: Dispatch<SetStateAction<string>>;
  quantity: string;
  setQuantity: Dispatch<SetStateAction<string>>;
  price: string;
  setPrice: Dispatch<SetStateAction<string>>;
  fee: string;
  setFee: Dispatch<SetStateAction<string>>;
  tax: string;
  setTax: Dispatch<SetStateAction<string>>;
  needFx: boolean;
  fxRate: string;
  setFxRate: Dispatch<SetStateAction<string>>;
  tradedAt: string;
  setTradedAt: Dispatch<SetStateAction<string>>;
  memo: string;
  setMemo: Dispatch<SetStateAction<string>>;
  busy: boolean;
  msg: string;
};

/** 일반·비즈 공통 체결 입력 필드. 래퍼·제목은 페이지가 둔다. Claude P10. */
export function TradeCreateForm(p: Props) {
  return (
    <>
      {!p.hasAccounts && (
        <p className="muted">
          먼저 <a href="/accounts">계좌</a>를 등록하세요.
        </p>
      )}
      <form onSubmit={p.onSubmit}>
        <div className="field-grid" style={{ marginBottom: 8 }}>
          <label>
            계좌
            <select value={p.accountId} onChange={(e) => p.setAccountId(e.target.value)} required>
              <option value="">계좌 선택</option>
              {p.accountChoices.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            종목
            <select value={p.instrumentId} onChange={(e) => p.setInstrumentId(e.target.value)}>
              <option value="">종목 선택 또는 아래 신규</option>
              {(p.instruments ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {i.symbol} · {i.market} · {i.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            매수/매도
            <select value={p.side} onChange={(e) => p.setSide(e.target.value as "buy" | "sell")}>
              <option value="buy">매수</option>
              <option value="sell">매도</option>
            </select>
          </label>
        </div>
        {!p.instrumentId && (
          <div className="field-grid" style={{ marginBottom: 8 }}>
            <label>
              심볼
              <input value={p.newSymbol} onChange={(e) => p.setNewSymbol(e.target.value)} placeholder="예: BTC, 005930" />
            </label>
            <label>
              시장
              <input value={p.newMarket} onChange={(e) => p.setNewMarket(e.target.value)} placeholder="UPBIT, KRX, US" />
            </label>
            <label>
              이름
              <input value={p.newName} onChange={(e) => p.setNewName(e.target.value)} placeholder="종목 이름" />
            </label>
            <label>
              자산군
              <select value={p.newClass} onChange={(e) => p.setNewClass(e.target.value as TradeAssetClassId)}>
                {TRADE_ASSET_CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              통화
              <input value={p.newCurrency} onChange={(e) => p.setNewCurrency(e.target.value)} placeholder="KRW" />
            </label>
          </div>
        )}
        <div className="field-grid">
          <label>
            수량
            <input value={p.quantity} onChange={(e) => p.setQuantity(e.target.value)} type="number" step="any" min="0" required />
          </label>
          <label>
            단가
            <input value={p.price} onChange={(e) => p.setPrice(e.target.value)} type="number" step="any" min="0" required />
          </label>
          <label>
            수수료
            <input value={p.fee} onChange={(e) => p.setFee(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" />
          </label>
          <label>
            세금
            <input value={p.tax} onChange={(e) => p.setTax(e.target.value)} type="number" step="any" min="0" placeholder="없으면 0" />
          </label>
          {p.needFx && (
            <label>
              환율
              <input value={p.fxRate} onChange={(e) => p.setFxRate(e.target.value)} type="number" step="any" min="0" placeholder="비우면 USDKRW" />
            </label>
          )}
          <label>
            체결 시각
            <input value={p.tradedAt} onChange={(e) => p.setTradedAt(e.target.value)} type="datetime-local" required />
          </label>
          <label>
            메모
            <input value={p.memo} onChange={(e) => p.setMemo(e.target.value)} placeholder="선택" />
          </label>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <button type="submit" disabled={p.busy || !p.accountChoices.length}>
            저장
          </button>
        </div>
      </form>
      {p.msg && (
        <p className="muted" style={{ marginTop: 8 }}>
          {p.msg}
        </p>
      )}
    </>
  );
}
