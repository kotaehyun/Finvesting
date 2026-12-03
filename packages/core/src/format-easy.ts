/**
 * 일반 모드용 쉬운 금액 표기. ADR 0074.
 * 정확한 원은 formatExactWon·title에 둔다. null은 "—"(0으로 바꾸지 않음).
 * 1만 이상은 만 단위 반올림. 반올림이 있으면 「약」을 붙인다(등식 오해 완화).
 */

/** 정확한 원 단위. null·비유한이면 "—". */
export function formatExactWon(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(Number(n))) return "—";
  const v = Math.round(Number(n));
  if (v === 0) return "0원";
  const sign = v < 0 ? "-" : "";
  return `${sign}${Math.abs(v).toLocaleString("ko-KR")}원`;
}

/**
 * 1만 미만: "8,500원"
 * 1만 이상: "약 163만 원" (만 단위 반올림, 딱 떨어지면 「약」 없음)
 * 1억 이상: "약 1억 2,300만 원"
 */
export function formatEasyWon(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(Number(n))) return "—";
  const v = Math.round(Number(n));
  if (v === 0) return "0원";
  const neg = v < 0;
  const abs = Math.abs(v);
  if (abs < 10_000) {
    const s = `${abs.toLocaleString("ko-KR")}원`;
    return neg ? `-${s}` : s;
  }

  // 만 단위로 반올림한 뒤 억·만으로 나눈다.
  const manTotal = Math.round(abs / 10_000);
  const approx = abs % 10_000 !== 0;
  const eok = Math.floor(manTotal / 10_000);
  const man = manTotal % 10_000;
  let body: string;
  if (eok > 0) {
    body =
      man > 0
        ? `${eok.toLocaleString("ko-KR")}억 ${man.toLocaleString("ko-KR")}만 원`
        : `${eok.toLocaleString("ko-KR")}억 원`;
  } else {
    body = `${man.toLocaleString("ko-KR")}만 원`;
  }
  if (approx) return neg ? `-약 ${body}` : `약 ${body}`;
  return neg ? `-${body}` : body;
}
