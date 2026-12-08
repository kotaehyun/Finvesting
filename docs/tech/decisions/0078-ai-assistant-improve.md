# 0078. AI 비서: gemma4:31b · 생각 끄기 · 뉴스 키워드 사전 필터

- 상태: 채택
- 날짜: 2026-12-08
- 브랜치: `feat/ai-assistant-improve`

## 배경
2026-12-06 벤치에서 (1) gemma4 생각 토큰이 응답을 늘리고 (2) `nomic-embed-text` 코사인 검색이 「삼성전자」 질문을 무관 기사로 채웠다. DB에는 제목 「삼성전자」 기사가 있었다. 모델 비교에서는 M4 Max 48GB에서 `gemma4:31b` + `think:false`가 짧은 판단 답을 유지했다.

## 결정
1. 기본 채팅 모델은 `gemma4:31b` (`OLLAMA_MODEL`, 코드 폴백 동일).
2. Ollama `/api/chat`에 `think: false`를 기본으로 보낸다. `OLLAMA_THINK=true`일 때만 켠다.
3. 챗 뉴스 검색은 질문 키워드(제목·요약 ILIKE)를 임베딩보다 먼저 쓴다. 키워드가 없거나 매칭 0건이면 기존 임베딩 8건으로 돌아간다. 키워드 추출은 `packages/core` `newsQuestionKeywords`(불용어·조사 제거).
4. 뉴스 본문은 저장·검색하지 않는다(기존 규칙).

## 결과
- `packages/ai` Ollama 프로바이더, `packages/api` `relatedNews`, `packages/core` `news-search`.
- `.env.example`·`docs/tech/ai.md`·`setup.md` 갱신.
