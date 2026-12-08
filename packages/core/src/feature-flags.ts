/** 기능 플래그. off/0/false면 끔. 기본 on. */

export function moneyFlowsEnabled(
  env: Record<string, string | undefined> = typeof process !== "undefined" ? process.env : {},
): boolean {
  const raw = (env.FEATURE_MONEY_FLOWS ?? env.NEXT_PUBLIC_FEATURE_MONEY_FLOWS ?? "on").trim().toLowerCase();
  return raw !== "off" && raw !== "0" && raw !== "false";
}
