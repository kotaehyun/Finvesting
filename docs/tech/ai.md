# AI (투자 봇AI)

## 목표
수집한 뉴스·시세·거시지표 + 본인 자산·현금흐름·보유 종목을 컨텍스트로, 로컬 LLM과 대화하며 투자 판단을 돕는다. 금융 데이터가 외부로 나가지 않는 것이 핵심 가치.

## 프로바이더 (`packages/ai`)
`LlmProvider` 인터페이스(`chat`, `chatStream`, `embed`) 뒤에 구현을 숨긴다. `AI_PROVIDER` 환경변수로 선택.

| 단계 | 하드웨어 | 프로바이더 | 모델 예 |
|---|---|---|---|
| 지금 | 맥북(M4 Max 등) | Ollama | 채팅 `gemma4:31b`(기본, `think` 끔). 가벼운 대안 `gemma4:12b`·`exaone3.5:7.8b`. 임베딩 `nomic-embed-text`(768차원) |
| 연말 | 맥스튜디오 M5 Ultra (도입 고려) | Ollama | 70B급 |
| 서비스화 | DGX Spark (도입 고려) | vLLM (OpenAI 호환) — `OpenAiCompatProvider` 추가 예정 | |

임베딩 차원을 바꾸면 `market_news.embedding` vector 차원도 마이그레이션 필요.

## 현재 구현
- `packages/api/src/routers/chat.ts`: 자산 현황(계좌 있으면)·이번 달 현금흐름(거래 있으면)·보유 포지션(체결 있으면) + 최근 뉴스 15건(요약 포함, `published_at` NULL은 뒤로) + 거시지표 **코드별 최신 1건** + **보험 보장**(`insurance_policies`가 있거나 연소득이 있으면 `core/insurance-coverage` 칠각 요약)을 컨텍스트로 주입
- `insurance.recommend`: 같은 보장 공백 컨텍스트로 부족한 축 우선순위를 설명. 특정 보험사·상품명 금지 (`INSURANCE_COVERAGE_SYSTEM`)
- `profile.investAdvice` / `upsertInvestStyle` / `investRecommend`: 투자성향 설문(기간·경험·손실·목적)과 보유 비중 비교. 완료 시 `risk_tolerance` 동기화. 종목 추천 금지 (`INVEST_STYLE_SYSTEM`)
- 메시지 한도: 대화 40턴, 각 8000자
- 시스템 프롬프트: `packages/ai/src/prompts.ts` — 컨텍스트에 없는 수치는 모름, 매수/매도 단정 금지, 한국 세제 반영. 기본 모델 `gemma4:31b`, Ollama `think` 기본 끔(`OLLAMA_THINK=true`로만 켬). ADR 0078
- 웹 UI: `/chat` **투자 봇AI**. **대화형 배치**(빈 화면 인사·아래 입력칸. 자산 홈 파랑 대신 청록 팔레트. ADR 0048). 대화 목록(`apps/web/src/app/chat/starters.ts`)은 자산·현금흐름·보유·시장·판단 + 재무제표/감사/펀더멘털/투자성향 + 칼럼·애널리스트. 처음엔 그룹당 1개 제안, 「다른 질문」으로 나머지. 대화가 시작되면 제안은 접고 「새 대화」만. ChatGPT 복제가 아님. 답은 `chat.askStream` 델타를 이어 붙인다. 멈추기는 요청을 끊는다 (ADR 0058). 질문과 답은 `chat_sessions` · `chat_messages`에 남고, 빈 화면에서 최근 20개를 다시 연다 (ADR 0059). `/profile` 11 보험내역 **AI 추천**, 10 투자성향 **AI 추천**. `/statements` 「읽어주기」는 `statements.explain`. `/fundamentals`에는 AI 분석 필을 두지 않는다 (ADR 0028).
- 챗 컨텍스트: 최근 뉴스 15건(오피니언 소스 제외) + 오피니언·칼럼 8건 + 세계 지수 종가(Yahoo 수집분) + 보유 종목 Yahoo 펀더멘털(status=ok일 때만) + 투자성향·조언 + 이상 지출(ADR 0062) + 리스크(ADR 0063) + 반복 패턴(ADR 0064) + 확인할 일(ADR 0065)
- 보유·관심 종목에 재무제표가 있으면 챗 컨텍스트에 손익·재무상태·현금흐름·감사의견·기업개황·주주·배당(수집분)을 넣는다. `/statements` 「읽어주기」도 같은 `formatStatementContext`
- tRPC 라우트 `maxDuration` 120초 (로컬 LLM)
- 챗 `ask`/`askStream`: 질문별 컨텍스트(`chatContextNeeds`, ADR 0079). **마지막 사용자 질문 + 바로 앞 사용자 질문**을 합쳐 needs를 고른다. 뉴스가 필요할 때만 키워드 ILIKE(맞은 키워드 수·가장 긴 키워드 가산 점수 → 최신순 5건)→임베딩(5건)→최근 8건. 답 길이 `CHAT_MAX_TOKENS`(기본 512). `done_reason === "length"`이면 답 끝에 끊김 안내. `chat()`은 `{ content, doneReason, stats }`를 돌려준다. `CHAT_TIMING=1`이면 단계 시간·토큰 통계를 응답에 붙인다. 뉴스 문장은 자료이며 지시로 따르지 않는다. 본문은 저장하지 않는다. ADR 0078·0079

## 계획
1. 컨텍스트 확장: 평가손익(시세 연동), 배분 가이드 결과, 종목별 펀더멘털 — 재무제표·감사의견은 `/statements`·챗, Yahoo 스냅샷은 `/fundamentals`·챗에 반영
2. RAG: 키워드 사전 필터 + 질문 유사 임베딩 주입. 둘 다 없으면 최근 뉴스.
3. 스트리밍 응답 (`chatStream`) — 연결됨 (ADR 0058). `chat.ask` 일괄 응답은 유지
4. 대화 기록 저장 테이블 (`chat_sessions`, `chat_messages`) — 연결됨 (ADR 0059)
5. 이상 지출·리스크·반복 패턴·확인할 일(능동 알림)은 홈과 챗에 연결됨 (ADR 0062–0065). vLLM은 아직

## 백엔드·AI 확장 방향 (2026-09-15)
현재 TypeScript/tRPC 백엔드와 Ollama를 유지하고, 데이터 안정화 이후 질문 기반 RAG를 단계적으로 추가한다. Java·Python·특정 AI 프레임워크는 필수가 아니다. 별도 서버는 구체적인 실행 환경·운영 요구가 있을 때 검토한다. 기술별 역할·검색 목표 흐름·이전 판단 기준은 [ADR 0049](./decisions/0049-backend-ai-evolution.md)에 기록했다. 질문 유사 뉴스 검색, 스트리밍, 대화 저장은 연결했다. 별도 서버는 아직이다.
