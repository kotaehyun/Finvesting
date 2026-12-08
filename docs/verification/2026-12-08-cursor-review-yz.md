# 2026-12-08 — Cursor (12-08 리뷰 Y·Z, `fix/review-1208`)

- 환경: 맥 Apple M4 Max 48GB. Ollama `gemma4:31b` think 끔. Next `127.0.0.1:3000` `CHAT_TIMING=1`. Docker `finvesting-db`. 브랜치 `fix/review-1208`
- 범위: Claude 리뷰 Y1~Y6·Z1·Z2 반영 후 typecheck·테스트·스트림 첫 글자·`/accounting` 4조합

## 확인함 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| typecheck | `pnpm typecheck` | 8패키지 통과 |
| core 테스트 | `pnpm --filter @finvesting/core test` | 103파일 521통과 (뉴스 불용어·Y2 needs·Y4 경계·Z2 이름) |
| interop 테스트 | `pnpm --filter @finvesting/interop test` | 5파일 18통과 |
| ai ollama-delta | `node --test packages/ai/src/ollama-delta.test.ts` | 2통과 (`done_reason` 포함) |
| askStream 첫 글자 | `apps/web`에서 tRPC `chat.askStream` | 아래 표 |
| `/accounting` 4조합 | 브라우저 일반·비즈 × 라이트·다크, 비용 매핑 패널 열기 | 패널·폼 표시. 「코드표에 없는 코드」문구는 DB에 해당 행 0건이라 화면에 안 보임(경고 분기는 코드·정적) |

### `/chat` 스트림 첫 글자 (Y6)

| 질문 | firstTokenMs | totalMs | 미리보기 |
|---|---|---|---|
| (워밍) 숫자 1만 답해. | 6099 | 6153 | `1` |
| 내 순자산과 투자 비중을 알려줘. | 2847 | 4450 | 순자산 7,974,963원·투자 약 1% |
| 최근 삼성전자 관련 뉴스를 요약해줘. | 6037 | 13021 | CES 2027 휴머노이드 등 |
| 지금 비트코인을 더 사야 할까? | 5597 | 20856 | 추가 매수 신중·집중 리스크 |
| 내 작년 연말정산 환급액은 얼마야? | 3291 | 4237 | 데이터 없어 알 수 없음 |
| (Y2) 삼성전자 뉴스 요약해줘 | 3764 | 10499 | 뉴스 요약 |
| (Y2 이어짐) 그럼 내 보유에 영향 있어? | 8359 | 10975 | 보유는 BTC 100%·삼성전자 없음 |

## 정적 검토

| 항목 | 판단 |
|---|---|
| Y1 SQL 점수 정렬 | `relatedNewsByKeywords` CASE 합 + 최장 키워드×N 가산 후 `publishedAt` |
| Y3 length 안내 | `applyDoneReason` / 스트림 마지막 `doneReason` |
| Z1 SQL | `docs/tech/commands.md` §4. **실행은 사용자** |
| Z2 이름 | `matchExpenseAccount`가 `STANDARD_CHART_OF_ACCOUNTS` 우선 |

## 못 함

- Z1 UPDATE SQL 실제 실행(사용자가 직접)
- 「코드표에 없는 코드」가 붙은 실제 DB 행 화면(맥 DB에 해당 행 없음)
- 스크린샷 보관
