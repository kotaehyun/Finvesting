/**
 * 질문 내용에 따라 챗 컨텍스트 블록을 고른다.
 * 전부 넣으면 31b 입력 처리만으로 수십 초가 걸린다(2026-12-08 벤치).
 */

export type ChatContextNeeds = {
  assets: boolean;
  cashflow: boolean;
  spend: boolean;
  risk: boolean;
  repeat: boolean;
  alerts: boolean;
  guide: boolean;
  profileDeduction: boolean;
  holdings: boolean;
  insurance: boolean;
  investStyle: boolean;
  statements: boolean;
  fundamentals: boolean;
  news: boolean;
  opinions: boolean;
  worldIndex: boolean;
  macro: boolean;
  /** ADR 0081 「돈의 흐름」테마 요약 */
  flows: boolean;
};

const ALL: ChatContextNeeds = {
  assets: true,
  cashflow: true,
  spend: true,
  risk: true,
  repeat: true,
  alerts: true,
  guide: true,
  profileDeduction: true,
  holdings: true,
  insurance: true,
  investStyle: true,
  statements: true,
  fundamentals: true,
  news: true,
  opinions: true,
  worldIndex: true,
  macro: true,
  flows: true,
};

function has(q: string, re: RegExp): boolean {
  return re.test(q);
}

/**
 * 질문 문자열로 넣을 컨텍스트 블록을 정한다.
 * 판단·추천류는 자산·보유·리스크·성향을 기본으로 두고, 뉴스·재무·거시는 말에 있을 때만.
 */
export function chatContextNeeds(question: string): ChatContextNeeds {
  const q = question.normalize("NFC").trim();
  if (!q) return { ...ALL };

  const newsQ = has(q, /뉴스|기사|소식|헤드라인|\bheadline\b|\bnews\b/i);
  const opinionQ = has(q, /오피니언|칼럼|애널리스트|증권사\s*리포트/);
  const stmtQ = has(q, /재무제표|감사의견|손익계산|재무상태|현금흐름표|공시/);
  const fundQ = has(q, /펀더멘털|\bper\b|\bpbr\b|\broe\b|시총|배당성향|실적/i);
  const macroQ = has(q, /금리|환율|물가|\bcpi\b|기준금리|국채|거시/i);
  const indexQ = has(q, /지수|코스피|코스닥|나스닥|\bs&p\b|다우|세계\s*지수/i);
  const insureQ = has(q, /보험|보장|보장공백/);
  const spendQ = has(q, /지출|소비|이상\s*지출|카드값/);
  const cashQ = has(q, /현금흐름|수입|저축|배분|고정비|변동비/);
  const taxQ = has(q, /연말정산|환급|세금|양도세|배당소득/);
  const portQ = has(q, /순자산|자산|보유|포트폴리오|비중|비트코인|\bbtc\b|매수|매도|투자/i);
  const riskQ = has(q, /리스크|위험|집중|비상금/);
  const styleQ = has(q, /성향|투자성향|적합성/);
  const flowsQ = has(
    q,
    /반도체|2차전지|이차전지|배터리|바이오|제약|자동차|모빌리티|방산|조선|금융|플랫폼|소프트웨어|전력|원전|인프라|건설|테마|자금\s*흐름|돈의\s*흐름/,
  );

  // 짧은 사실 질문: 자산·보유만
  if (has(q, /순자산|투자\s*비중/) && !newsQ && !stmtQ && !fundQ && !macroQ && !flowsQ) {
    return {
      ...Object.fromEntries(Object.keys(ALL).map((k) => [k, false])) as ChatContextNeeds,
      assets: true,
      holdings: true,
      guide: has(q, /배분|가이드/),
    };
  }

  // 테마·자금 흐름만
  if (flowsQ && !portQ && !stmtQ && !fundQ && !taxQ) {
    return {
      ...Object.fromEntries(Object.keys(ALL).map((k) => [k, false])) as ChatContextNeeds,
      flows: true,
      holdings: true,
      news: newsQ,
    };
  }

  // 연말정산·세금: 자산 요약만(세액은 컨텍스트에 없음 — 지어내지 않게 최소)
  if (taxQ && !portQ && !newsQ) {
    return {
      ...Object.fromEntries(Object.keys(ALL).map((k) => [k, false])) as ChatContextNeeds,
      assets: true,
      profileDeduction: true,
    };
  }

  // 뉴스만
  if (newsQ && !portQ && !stmtQ && !fundQ) {
    return {
      ...Object.fromEntries(Object.keys(ALL).map((k) => [k, false])) as ChatContextNeeds,
      news: true,
      holdings: true, // 보유 종목 언급과 맞는지 볼 때
    };
  }

  const needs: ChatContextNeeds = {
    assets: true,
    cashflow: cashQ || portQ,
    spend: spendQ,
    risk: riskQ || portQ,
    repeat: has(q, /반복|패턴|실수/),
    alerts: true,
    guide: cashQ || has(q, /배분|가이드/),
    profileDeduction: cashQ || taxQ,
    holdings: true,
    insurance: insureQ,
    investStyle: styleQ || portQ,
    statements: stmtQ,
    fundamentals: fundQ,
    news: newsQ,
    opinions: opinionQ,
    worldIndex: indexQ,
    macro: macroQ,
    flows: flowsQ,
  };

  return needs;
}
