/**
 * 비즈니스 `/flows` 구성 기업 표 아래 한 줄.
 * 고른 종목이 구성 기업 심볼에 없으면 표에 행이 없다. 그 종목만 모은다.
 */

export type OutsideCompanyPick = {
  symbol: string;
  name: string;
};

export function outsideCompanyPicks(
  companySymbols: Iterable<string>,
  picks: OutsideCompanyPick[],
): OutsideCompanyPick[] {
  const companies = new Set(companySymbols);
  const seen = new Set<string>();
  const out: OutsideCompanyPick[] = [];
  for (const pick of picks) {
    const symbol = pick.symbol.trim();
    if (!symbol || companies.has(symbol) || seen.has(symbol)) continue;
    seen.add(symbol);
    out.push({ symbol, name: pick.name.trim() || symbol });
  }
  return out;
}

export function outsideCompanyPicksLine(picks: OutsideCompanyPick[]): string | null {
  if (picks.length === 0) return null;
  const parts = picks.map((p) => (p.name && p.name !== p.symbol ? `${p.name} ${p.symbol}` : p.symbol));
  return `구성 기업 밖에서 고른 종목 ${picks.length}개: ${parts.join(", ")}`;
}
