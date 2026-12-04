"use client";

import { useMemo, useState } from "react";
import {
  STANDARD_CHART_OF_ACCOUNTS,
  type ExpenseMapRole,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";

const EXPENSE_OPTIONS = Object.values(STANDARD_CHART_OF_ACCOUNTS).filter((a) => a.category === "expense");

const ROLE_LABEL: Record<ExpenseMapRole, { biz: string; easy: string }> = {
  personal: { biz: "개인(가계)", easy: "개인" },
  business: { biz: "개인사업·프리랜서", easy: "사업(개인)" },
  corporation: { biz: "법인", easy: "회사" },
};

type Props = {
  business: boolean;
  role: ExpenseMapRole;
  onRoleChange: (role: ExpenseMapRole) => void;
};

export function ExpenseMapPanel({ business, role, onRoleChange }: Props) {
  const utils = trpc.useUtils();
  const list = trpc.expenseMap.list.useQuery({ businessRole: role });
  const seed = trpc.expenseMap.seed.useMutation({
    onSuccess: () => void utils.expenseMap.list.invalidate({ businessRole: role }),
  });
  const create = trpc.expenseMap.create.useMutation({
    onSuccess: () => void utils.expenseMap.list.invalidate({ businessRole: role }),
  });
  const update = trpc.expenseMap.update.useMutation({
    onSuccess: () => void utils.expenseMap.list.invalidate({ businessRole: role }),
  });
  const remove = trpc.expenseMap.delete.useMutation({
    onSuccess: () => void utils.expenseMap.list.invalidate({ businessRole: role }),
  });
  const aiSuggest = trpc.expenseMap.aiSuggest.useMutation();

  const [matchKey, setMatchKey] = useState("");
  const [accountCode, setAccountCode] = useState("811");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKey, setEditKey] = useState("");
  const [editCode, setEditCode] = useState("811");

  const accountName = useMemo(
    () => EXPENSE_OPTIONS.find((a) => a.code === accountCode)?.name ?? "",
    [accountCode],
  );

  const title = business ? "비용계정 매핑" : "비용 항목 맞추기";
  const lead = business
    ? "거래 분류·적요 키워드를 판관비·영업외비용 계정에 매핑합니다. 시드는 사업장 인격 기준이며, AI는 예시만 제안합니다."
    : "쓴 돈 종류를 회계 항목 이름에 맞춥니다. 기본값을 넣고, AI 예시를 고른 뒤 고치거나 지울 수 있습니다.";

  return (
    <div className="erp-panel expense-map-panel">
      <div className="expense-map-toolbar">
        <h3 style={{ margin: 0 }}>{title}</h3>
        <div className="expense-map-roles" role="group" aria-label="사업장 인격">
          {(["personal", "business", "corporation"] as ExpenseMapRole[]).map((r) => (
            <button
              key={r}
              type="button"
              className={role === r ? "on" : ""}
              aria-pressed={role === r}
              onClick={() => onRoleChange(r)}
            >
              {business ? ROLE_LABEL[r].biz : ROLE_LABEL[r].easy}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={seed.isPending}
          onClick={() => seed.mutate({ businessRole: role })}
        >
          {seed.isPending ? "채우는 중…" : business ? "시드 채우기" : "기본값 넣기"}
        </button>
        <button
          type="button"
          className="primary"
          disabled={aiSuggest.isPending}
          onClick={() => aiSuggest.mutate({ businessRole: role })}
        >
          {aiSuggest.isPending ? "분석 중…" : business ? "AI 비용항목 예시" : "AI로 예시 보기"}
        </button>
      </div>
      <p className="erp-hint">{lead}</p>
      {seed.data != null && (
        <p className="erp-hint">{seed.data.inserted}건 추가됨(이미 있는 키는 건너뜀).</p>
      )}

      {aiSuggest.data?.status === "unavailable" && (
        <p className="erp-hint warn">{aiSuggest.data.reason}</p>
      )}
      {aiSuggest.data?.status === "ok" && (
        <div className="expense-map-suggest">
          <p className="erp-hint">
            AI 예시({aiSuggest.data.provider}) — 「추가」만 DB에 넣습니다.
          </p>
          {aiSuggest.data.suggestions.length === 0 ? (
            <p className="erp-hint">파싱된 예시가 없습니다. 다시 시도하세요.</p>
          ) : (
            <table className="erp-grid">
              <thead>
                <tr>
                  <th>{business ? "매칭키" : "찾을 말"}</th>
                  <th>{business ? "계정" : "항목"}</th>
                  <th>설명</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {aiSuggest.data.suggestions.map((s) => (
                  <tr key={`${s.matchKey}-${s.accountCode}`}>
                    <td className="ro">{s.matchKey}</td>
                    <td className="ro">
                      {s.accountCode} {s.accountName}
                    </td>
                    <td className="ro">{s.note ?? "—"}</td>
                    <td>
                      <button
                        type="button"
                        disabled={create.isPending}
                        onClick={() =>
                          create.mutate({
                            businessRole: role,
                            matchKey: s.matchKey,
                            accountCode: s.accountCode,
                            accountName: s.accountName,
                            source: "ai",
                          })
                        }
                      >
                        추가
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <form
        className="expense-map-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!matchKey.trim() || !accountName) return;
          create.mutate({
            businessRole: role,
            matchKey: matchKey.trim(),
            accountCode,
            accountName,
            source: "user",
          });
          setMatchKey("");
        }}
      >
        <input
          value={matchKey}
          onChange={(e) => setMatchKey(e.target.value)}
          placeholder={business ? "매칭키 (예: 클라우드)" : "찾을 말 (예: 커피)"}
          aria-label="매칭키"
        />
        <select
          value={accountCode}
          onChange={(e) => setAccountCode(e.target.value)}
          aria-label="비용계정"
        >
          {EXPENSE_OPTIONS.map((a) => (
            <option key={a.code} value={a.code}>
              {a.code} {a.name}
            </option>
          ))}
        </select>
        <button type="submit" className="primary" disabled={create.isPending || !matchKey.trim()}>
          {business ? "행 추가" : "추가"}
        </button>
      </form>
      {create.error && <p className="erp-hint warn">{create.error.message}</p>}

      {list.isLoading && <p className="erp-hint">불러오는 중…</p>}
      {list.data && list.data.items.length === 0 && (
        <p className="erp-hint">매핑이 없습니다. 시드 또는 AI 예시를 쓰세요.</p>
      )}
      {list.data && list.data.items.length > 0 && (
        <div className="table-wrap">
          <table className="erp-grid">
            <thead>
              <tr>
                <th>{business ? "매칭키" : "찾을 말"}</th>
                <th>{business ? "계정코드·과목" : "항목"}</th>
                <th>출처</th>
                <th>정렬</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.data.items.map((row) => {
                const editing = editingId === row.id;
                return (
                  <tr key={row.id}>
                    <td className="ro">
                      {editing ? (
                        <input value={editKey} onChange={(e) => setEditKey(e.target.value)} aria-label="매칭키 수정" />
                      ) : (
                        row.matchKey
                      )}
                    </td>
                    <td className="ro">
                      {editing ? (
                        <select value={editCode} onChange={(e) => setEditCode(e.target.value)} aria-label="계정 수정">
                          {EXPENSE_OPTIONS.map((a) => (
                            <option key={a.code} value={a.code}>
                              {a.code} {a.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        `${row.accountCode} ${row.accountName}`
                      )}
                    </td>
                    <td className="ro">{row.source}</td>
                    <td className="ro num">{row.sort}</td>
                    <td className="expense-map-actions">
                      {editing ? (
                        <>
                          <button
                            type="button"
                            className="primary"
                            disabled={update.isPending}
                            onClick={() => {
                              const name = EXPENSE_OPTIONS.find((a) => a.code === editCode)?.name ?? row.accountName;
                              update.mutate({
                                id: row.id,
                                matchKey: editKey.trim() || row.matchKey,
                                accountCode: editCode,
                                accountName: name,
                              });
                              setEditingId(null);
                            }}
                          >
                            저장
                          </button>
                          <button type="button" onClick={() => setEditingId(null)}>
                            취소
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(row.id);
                              setEditKey(row.matchKey);
                              setEditCode(row.accountCode);
                            }}
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            disabled={remove.isPending}
                            onClick={() => {
                              if (confirm("이 매핑을 삭제할까요?")) remove.mutate({ id: row.id });
                            }}
                          >
                            삭제
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
