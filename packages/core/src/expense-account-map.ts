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
 * 법인 「접대」→접대비는 더존 코드표 확인 후(지금은 복리후생비 유지).
 *
 * 인격 차이:
 * - 구독: personal=통신비(813), business/corporation=지급수수료(824)
 * - 기타: personal=잡손실(990), business/corporation=지급수수료(824)
 */
export const EXPENSE_MAP_SEEDS: Record<ExpenseMapRole, ExpenseMapSeedRow[]> = {
  personal: [
    seedRow("식비", "811", 10),
    seedRow("커피", "811", 11),
    seedRow("교통", "812", 20),
    seedRow("휴대폰", "813", 30),
    seedRow("구독", "813", 31),
    seedRow("공과금", "814", 40),
    seedRow("주거", "816", 50),
    seedRow("월세", "816", 51),
    seedRow("보험", "819", 60),
    seedRow("쇼핑", "830", 70),
    seedRow("교육", "831", 80),
    seedRow("여가", "811", 90),
    seedRow("건강", "811", 91),
    seedRow("기타", "990", 99),
  ],
  business: [
    seedRow("외식", "811", 10),
    seedRow("식비", "811", 11),
    seedRow("출장", "812", 20),
    seedRow("교통", "812", 21),
    seedRow("통신", "813", 30),
    seedRow("휴대폰", "813", 31),
    seedRow("구독", "824", 35),
    seedRow("수수료", "824", 36),
    seedRow("클라우드", "824", 37),
    seedRow("공과금", "814", 40),
    seedRow("주거", "816", 50),
    seedRow("월세", "816", 51),
    seedRow("사무실", "816", 52),
    seedRow("보험", "819", 60),
    seedRow("쇼핑", "830", 70),
    seedRow("소모품", "830", 71),
    seedRow("교육", "831", 80),
    seedRow("도서", "831", 81),
    seedRow("세금", "815", 85),
    seedRow("여가", "811", 90),
    seedRow("기타", "824", 95),
  ],
  corporation: [
    seedRow("급여", "801", 10),
    seedRow("복리후생", "811", 20),
    seedRow("식비", "811", 21),
    // 접대비(기업업무추진비) 코드는 더존 확인 후 교체. 확인 전 복리후생비.
    seedRow("접대", "811", 22),
    seedRow("여가", "811", 23),
    seedRow("여비", "812", 30),
    seedRow("출장", "812", 31),
    seedRow("교통", "812", 32),
    seedRow("통신", "813", 40),
    seedRow("휴대폰", "813", 41),
    seedRow("구독", "824", 45),
    seedRow("지급수수료", "824", 46),
    seedRow("수수료", "824", 47),
    seedRow("클라우드", "824", 48),
    seedRow("공과금", "814", 50),
    seedRow("주거", "816", 55),
    seedRow("임차", "816", 56),
    seedRow("월세", "816", 57),
    seedRow("보험", "819", 60),
    seedRow("쇼핑", "830", 70),
    seedRow("소모품", "830", 71),
    seedRow("교육", "831", 80),
    seedRow("세금", "815", 85),
    seedRow("기타", "824", 90),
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
