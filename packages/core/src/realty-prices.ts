// KB(전국·서울) + 한국부동산원 유형별 지수(광역·월세). 시·구는 ECOS에 없음.
import dataFile from "../data/realty/prices.json";
import { assertDefaults } from "./load-data";
import { loanGrowth, type LoanPoint } from "./realty-loans";

assertDefaults(dataFile, "realty/prices.json");

export type RealtyPriceKind = "sale" | "jeonse" | "rent";
export type RealtyPriceRegionGroup = "summary" | "metro";

export type EcosKbPriceSpec = {
  id: string;
  code: string;
  stat: string;
  item: string;
  itemName: string;
  kind: "sale" | "jeonse";
  region: string;
  label: string;
};

export type EcosRebRegion = {
  id: string;
  item: string;
  /** 표마다 항목코드가 다를 때만(901Y151 8개도 d2_2). */
  itemByKind?: Partial<Record<RealtyPriceKind, string>>;
  label: string;
  group: RealtyPriceRegionGroup;
  suffix: string;
};

export type EcosRebPriceSpec = {
  id: string;
  code: string;
  stat: string;
  typeItem: string;
  typeName: string;
  regionItem: string;
  regionId: string;
  regionLabel: string;
  regionGroup: RealtyPriceRegionGroup;
  kind: RealtyPriceKind;
  label: string;
};

export const ECOS_KB_SALE_STAT = dataFile.ECOS_KB_SALE_STAT as string;
export const ECOS_KB_JEONSE_STAT = dataFile.ECOS_KB_JEONSE_STAT as string;
export const ECOS_KB_PRICE_SPECS = dataFile.ECOS_KB_PRICE_SPECS as readonly EcosKbPriceSpec[];

export const ECOS_REB_SALE_STAT = dataFile.ECOS_REB_SALE_STAT as string;
export const ECOS_REB_JEONSE_STAT = dataFile.ECOS_REB_JEONSE_STAT as string;
export const ECOS_REB_RENT_STAT = dataFile.ECOS_REB_RENT_STAT as string;
export const ECOS_REB_TYPE_APT = dataFile.ECOS_REB_TYPE_APT as { item: string; name: string };
export const ECOS_REB_REGIONS = dataFile.ECOS_REB_REGIONS as readonly EcosRebRegion[];
/** 부동산원 지수 기준월(=100). 표가 바뀌면 코드 접두어도 같이 바꿔 옛 기준 값과 섞지 않는다. */
export const ECOS_REB_BASE_PERIOD = dataFile.ECOS_REB_BASE_PERIOD as string;
export const ECOS_REB_CODE_PREFIX = dataFile.ECOS_REB_CODE_PREFIX as string;
export const ECOS_REB_TABLE_NOTE = dataFile.ECOS_REB_TABLE_NOTE as string;
export const REALTY_MONTHLY_RENT_NOTE = dataFile.MONTHLY_RENT_NOTE as string;
/** KB 지수 기준시점(=100). 확인 전이면 null(데이터 없음). */
export const REALTY_KB_BASE_PERIOD = dataFile.KB_BASE_PERIOD as string | null;
export const REALTY_KB_BASE_PERIOD_NOTE = dataFile.KB_BASE_PERIOD_NOTE as string;
export const REALTY_PRICES_VERIFIED_NOTE = (dataFile.defaults as { verifiedNote?: string }).verifiedNote ?? null;

const REB_KIND_STATS: readonly { kind: RealtyPriceKind; stat: string; prefix: string; kindLabel: string }[] = [
  { kind: "sale", stat: ECOS_REB_SALE_STAT, prefix: `${ECOS_REB_CODE_PREFIX}_SALE_APT`, kindLabel: "매매" },
  { kind: "jeonse", stat: ECOS_REB_JEONSE_STAT, prefix: `${ECOS_REB_CODE_PREFIX}_JEONSE_APT`, kindLabel: "전세" },
  { kind: "rent", stat: ECOS_REB_RENT_STAT, prefix: `${ECOS_REB_CODE_PREFIX}_RENT_APT`, kindLabel: "월세" },
];

export const ECOS_REB_PRICE_SPECS: readonly EcosRebPriceSpec[] = REB_KIND_STATS.flatMap((k) =>
  ECOS_REB_REGIONS.map((r) => ({
    id: `${k.kind}Apt_${r.id}`,
    code: `${k.prefix}_${r.suffix}`,
    stat: k.stat,
    typeItem: ECOS_REB_TYPE_APT.item,
    typeName: ECOS_REB_TYPE_APT.name,
    regionItem: r.itemByKind?.[k.kind] ?? r.item,
    regionId: r.id,
    regionLabel: r.label,
    regionGroup: r.group,
    kind: k.kind,
    label: `아파트 ${k.kindLabel} · ${r.label}`,
  })),
);

export function ecosKbPriceMacroCodes(): string[] {
  return ECOS_KB_PRICE_SPECS.map((s) => s.code);
}

export function ecosRebPriceMacroCodes(): string[] {
  return ECOS_REB_PRICE_SPECS.map((s) => s.code);
}

export function ecosAllPriceMacroCodes(): string[] {
  return [...ecosKbPriceMacroCodes(), ...ecosRebPriceMacroCodes()];
}

export function realtyPriceKindLabel(kind: RealtyPriceKind): string {
  if (kind === "sale") return "매매";
  if (kind === "jeonse") return "전세";
  return "월세";
}

/** 전월 대비 부호. 0·결측은 flat. */
export function priceTrendTone(change: number | null | undefined): "up" | "down" | "flat" {
  if (change == null || !Number.isFinite(change) || change === 0) return "flat";
  return change > 0 ? "up" : "down";
}

export function priceTrendLabel(change: number | null | undefined): string {
  const tone = priceTrendTone(change);
  if (tone === "up") return "상승";
  if (tone === "down") return "하락";
  return "보합·데이터 없음";
}

function ymIndex(date: string): number {
  return Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
}

/** 연속 월 전월비(%p가 아니라 비율). 바로 앞 점과 연월 차이가 1이 아니면 건너뛴다. 점이 부족하면 빈 배열. */
export function priceMomSeries(points: readonly LoanPoint[]): LoanPoint[] {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const out: LoanPoint[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!;
    const cur = sorted[i]!;
    if (!prev.value) continue;
    if (ymIndex(cur.date) - ymIndex(prev.date) !== 1) continue;
    out.push({ date: cur.date, value: (cur.value - prev.value) / prev.value });
  }
  return out;
}

export type RealtyPriceSeriesPack = {
  id: string;
  code: string;
  kind: RealtyPriceKind | "sale" | "jeonse";
  region: string;
  regionLabel?: string;
  regionGroup?: RealtyPriceRegionGroup;
  label: string;
  source: "kb" | "reb";
  unit: string;
  asOf: string | null;
  latest: number | null;
  mom: number | null;
  yoy: number | null;
  tone: "up" | "down" | "flat";
  series: LoanPoint[];
  momSeries: LoanPoint[];
};

export function packRealtyPriceSeries(
  spec: EcosKbPriceSpec | EcosRebPriceSpec,
  points: readonly LoanPoint[],
  source: "kb" | "reb",
  unit = "index",
): RealtyPriceSeriesPack {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted[sorted.length - 1] ?? null;
  const mom = loanGrowth(sorted, 1);
  const yoy = loanGrowth(sorted, 12);
  const region = "regionId" in spec ? spec.regionId : spec.region;
  return {
    id: spec.id,
    code: spec.code,
    kind: spec.kind,
    region,
    regionLabel: "regionLabel" in spec ? spec.regionLabel : undefined,
    regionGroup: "regionGroup" in spec ? spec.regionGroup : undefined,
    label: spec.label,
    source,
    unit,
    asOf: last?.date ?? null,
    latest: last?.value ?? null,
    mom,
    yoy,
    tone: priceTrendTone(mom),
    series: sorted,
    momSeries: priceMomSeries(sorted),
  };
}

/** 같은 종류·그룹 안에서 전월비 큰 순. mom 없는 행은 맨 아래. */
export function rankRealtyPricesByMom(rows: readonly RealtyPriceSeriesPack[]): RealtyPriceSeriesPack[] {
  return [...rows].sort((a, b) => {
    if (a.mom == null && b.mom == null) return a.label.localeCompare(b.label, "ko");
    if (a.mom == null) return 1;
    if (b.mom == null) return -1;
    return b.mom - a.mom;
  });
}
