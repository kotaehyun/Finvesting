import { expenseFromChart, STANDARD_CHART_OF_ACCOUNTS } from "./chart-of-accounts";

export type ExpenseMapRole = "personal" | "business" | "corporation";
export type ExpenseMapSource = "seed" | "user" | "ai";

export type ExpenseMapRule = {
  matchKey: string;
  accountCode: string;
  accountName: string;
  sort?: number;
};

export type ExpenseMapSeedRow = ExpenseMapRule & {
  source: "seed";
};

function seedRow(matchKey: string, accountCode: string, sort: number): ExpenseMapSeedRow {
  const acc = expenseFromChart(accountCode);
  return {
    matchKey,
    accountCode: acc.code,
    accountName: acc.name,
    sort,
    source: "seed",
  };
}

/**
 * 인격별 기본 비용 매핑. 계정 이름은 코드표(JSON).
 * personal은 비움 — 일반 모드는 resolveExpenseAccountCode fallback만.
 * 법인 「접대」→접대비는 더존 코드표 확인 후(지금은 복리후생비 유지).
 */
export const EXPENSE_MAP_SEEDS: Record<ExpenseMapRole, ExpenseMapSeedRow[]> = {
  personal: [],
  business: [
    seedRow("외식", "811", 11),
    seedRow("출장", "812", 20),
    seedRow("교통", "812", 21),
    seedRow("통신", "813", 30),
    seedRow("휴대폰", "813", 31),
    seedRow("월세", "816", 40),
    seedRow("사무실", "816", 41),
    seedRow("수수료", "824", 50),
    seedRow("클라우드", "824", 51),
    seedRow("소모품", "830", 60),
    seedRow("도서", "831", 70),
    seedRow("교육", "831", 71),
    seedRow("보험", "819", 80),
    seedRow("세금", "815", 90),
    seedRow("food", "811", 100),
    seedRow("transport", "812", 101),
    seedRow("phone", "813", 102),
  ],
  corporation: [
    seedRow("급여", "801", 10),
    seedRow("salary", "801", 11),
    seedRow("복리후생", "811", 20),
    seedRow("식비", "811", 21),
    // 접대비(기업업무추진비) 코드는 더존 확인 후 교체. 확인 전 복리후생비.
    seedRow("접대", "811", 22),
    seedRow("여비", "812", 30),
    seedRow("출장", "812", 31),
    seedRow("통신", "813", 40),
    seedRow("임차", "816", 50),
    seedRow("월세", "816", 51),
    seedRow("지급수수료", "824", 60),
    seedRow("수수료", "824", 61),
    seedRow("소모품", "830", 70),
    seedRow("보험", "819", 80),
    seedRow("세금", "815", 90),
  ],
};

export function parseExpenseMapRole(raw: string | null | undefined): ExpenseMapRole | undefined {
  if (raw === "personal" || raw === "business" || raw === "corporation") return raw;
  return undefined;
}

/**
 * 유저 맵 매칭: 정확 일치 → 부분 일치(긴 키 우선) → sort 오름차순.
 * 없으면 null.
 */
export function matchExpenseAccount(
  category: string | undefined,
  maps: ExpenseMapRule[],
): { code: string; name: string } | null {
  const cat = (category || "").trim().toLowerCase();
  if (!cat || maps.length === 0) return null;

  const normalized = maps
    .map((m) => ({
      ...m,
      key: m.matchKey.trim().toLowerCase(),
    }))
    .filter((m) => m.key.length > 0);

  const exact = normalized.find((m) => m.key === cat);
  if (exact) return { code: exact.accountCode, name: exact.accountName };

  const partial = normalized
    .filter((m) => cat.includes(m.key))
    .sort((a, b) => {
      const len = b.key.length - a.key.length;
      if (len !== 0) return len;
      return (a.sort ?? 0) - (b.sort ?? 0);
    });
  const hit = partial[0];
  return hit ? { code: hit.accountCode, name: hit.accountName } : null;
}

/** 시드·테스트용: 코드표에 비용 계정이 있는지 */
export function isExpenseAccountCode(code: string): boolean {
  return STANDARD_CHART_OF_ACCOUNTS[code]?.category === "expense";
}
