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
 * DB txn_category(영문 enum) → 화면·시드용 한글.
 * 분개 매칭 시 enum 뒤 이 한글 키로도 찾는다.
 */
export const TXN_CATEGORY_KO: Record<string, string> = {
  salary: "급여",
  bonus: "상여",
  interest: "이자",
  dividend: "배당",
  other_income: "기타수입",
  housing: "주거",
  utilities: "공과금",
  phone: "휴대폰",
  insurance: "보험",
  health_insurance: "건보료",
  income_tax: "근로소득세",
  subscription: "구독",
  food: "식비",
  transport: "교통",
  shopping: "쇼핑",
  leisure: "여가",
  health: "건강",
  education: "교육",
  misc: "기타",
  saving: "저축",
  investment: "투자",
  loan_repayment: "대출상환",
  transfer: "이체",
  uncategorized: "미분류",
};

export const EXPENSE_MAP_SOURCE_KO: Record<ExpenseMapSource, string> = {
  seed: "기본값",
  user: "직접",
  ai: "AI",
};

/**
 * 인격별 기본 비용 매핑(한글 키). 계정 이름은 코드표(JSON).
 *
 * - personal: 비움. 가계 지출은 `accounting-journal` 하드코드 기본값으로 분개한다.
 * - 「기타」 키는 두지 않는다. 분류 안 된 지출을 특정 비용으로 숨기지 않는다.
 * - 1인 사업자 식비·외식은 넣지 않는다.
 * - 접대: business/corporation=기업업무추진비(813, 구 접대비)
 * - 구독: business/corporation=지급수수료(831)
 */
export const EXPENSE_MAP_SEEDS: Record<ExpenseMapRole, ExpenseMapSeedRow[]> = {
  personal: [],
  business: [
    seedRow("출장", "812", 20),
    seedRow("교통", "812", 21),
    seedRow("통신", "814", 30),
    seedRow("휴대폰", "814", 31),
    seedRow("접대", "813", 33),
    seedRow("구독", "831", 35),
    seedRow("수수료", "831", 36),
    seedRow("클라우드", "831", 37),
    seedRow("공과금", "815", 40),
    seedRow("주거", "819", 50),
    seedRow("월세", "819", 51),
    seedRow("사무실", "819", 52),
    seedRow("보험", "821", 60),
    seedRow("쇼핑", "830", 70),
    seedRow("소모품", "830", 71),
    seedRow("교육", "826", 80),
    seedRow("도서", "826", 81),
    seedRow("세금", "817", 85),
    seedRow("여가", "811", 90),
  ],
  corporation: [
    seedRow("급여", "801", 10),
    seedRow("복리후생", "811", 20),
    seedRow("식비", "811", 21),
    seedRow("여가", "811", 23),
    seedRow("여비", "812", 30),
    seedRow("출장", "812", 31),
    seedRow("교통", "812", 32),
    seedRow("통신", "814", 40),
    seedRow("휴대폰", "814", 41),
    seedRow("접대", "813", 42),
    seedRow("구독", "831", 45),
    seedRow("지급수수료", "831", 46),
    seedRow("수수료", "831", 47),
    seedRow("클라우드", "831", 48),
    seedRow("공과금", "815", 50),
    seedRow("주거", "819", 55),
    seedRow("임차", "819", 56),
    seedRow("월세", "819", 57),
    seedRow("보험", "821", 60),
    seedRow("쇼핑", "830", 70),
    seedRow("소모품", "830", 71),
    seedRow("교육", "826", 80),
    seedRow("세금", "817", 85),
  ],
};

export function parseExpenseMapRole(raw: string | null | undefined): ExpenseMapRole | undefined {
  if (raw === "personal" || raw === "business" || raw === "corporation") return raw;
  return undefined;
}

export function expenseMapSourceLabel(source: string): string {
  if (source === "seed" || source === "user" || source === "ai") {
    return EXPENSE_MAP_SOURCE_KO[source];
  }
  return source;
}

export function txnCategoryKo(category: string | undefined): string | undefined {
  if (!category) return undefined;
  return TXN_CATEGORY_KO[category] ?? TXN_CATEGORY_KO[category.toLowerCase()];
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

  const label = (code: string, storedName: string) => ({
    code,
    name: STANDARD_CHART_OF_ACCOUNTS[code]?.name ?? storedName,
  });

  const exact = normalized.find((m) => m.key === cat);
  if (exact) return label(exact.accountCode, exact.accountName);

  const partial = normalized
    .filter((m) => cat.includes(m.key))
    .sort((a, b) => {
      const len = b.key.length - a.key.length;
      if (len !== 0) return len;
      return (a.sort ?? 0) - (b.sort ?? 0);
    });
  const hit = partial[0];
  return hit ? label(hit.accountCode, hit.accountName) : null;
}

/** 시드·테스트용: 코드표에 비용 계정이 있는지 */
export function isExpenseAccountCode(code: string): boolean {
  return STANDARD_CHART_OF_ACCOUNTS[code]?.category === "expense";
}

/**
 * 저장된 계정 이름이 코드표와 다르면 경고 문구.
 * 코드표에 없는 코드는 null(「코드표에 없는 코드」는 UI에서 따로).
 */
export function expenseAccountNameMismatch(
  accountCode: string,
  storedName: string,
): string | null {
  const chart = STANDARD_CHART_OF_ACCOUNTS[accountCode];
  if (!chart) return null;
  const stored = storedName.trim();
  const chartName = chart.name.trim();
  if (!stored || stored === chartName) return null;
  return `이름 다름 · 저장 ${stored} / 코드표 ${chartName}`;
}
