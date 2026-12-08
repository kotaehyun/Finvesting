/**
 * 챗 뉴스 검색용 질문 키워드.
 * 임베딩만으로 회사명을 못 잡을 때 제목·요약 ILIKE 사전 필터에 쓴다.
 */

/** 질문에서 빼고 볼 말. 검색어가 아니다. */
const NEWS_QUESTION_STOPWORDS = new Set([
  "최근",
  "관련",
  "뉴스",
  "기사",
  "소식",
  "요약",
  "요약해",
  "요약해줘",
  "설명해",
  "설명해줘",
  "정리해",
  "정리해줘",
  "알려줘",
  "말해줘",
  "보여줘",
  "찾아줘",
  "해줘",
  "대해",
  "대한",
  "있는",
  "없는",
  "하는",
  "뭐야",
  "어때",
  "어떤",
  "오늘",
  "어제",
  "내일",
  "이번",
  "저번",
  "지금",
  "현재",
  "주가",
  "전망",
  "영향",
  "시장",
  "어떻게",
  "얼마",
  "이유",
  "요약해주세요",
  "알려주세요",
  "please",
  "news",
  "about",
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "what",
  "how",
  "summarize",
  "summary",
]);

const PARTICLE_TAIL = /(을|를|이|가|은|는|의|에|로|와|과|도|만|부터|까지|에서|으로)$/u;

function stripParticle(token: string): string {
  const next = token.replace(PARTICLE_TAIL, "");
  return next.length >= 2 ? next : token;
}

/**
 * 질문에서 뉴스 제목 매칭용 키워드를 뽑는다.
 * 한글 2글자 이상·영문/숫자 토큰만. 조사·불용어 제거. 긴 것 우선.
 */
export function newsQuestionKeywords(question: string, limit = 5): string[] {
  const raw = question.normalize("NFC").trim();
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of raw.matchAll(/[A-Za-z][A-Za-z0-9.\-]{1,31}|[가-힣]{2,20}/g)) {
    const token = stripParticle(m[0]);
    const key = token.toLowerCase();
    if (NEWS_QUESTION_STOPWORDS.has(token) || NEWS_QUESTION_STOPWORDS.has(key)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(token);
  }
  return out
    .sort((a, b) => b.length - a.length || a.localeCompare(b, "ko"))
    .slice(0, Math.max(0, limit));
}
