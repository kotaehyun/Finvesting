# 2026-12-11 — Cursor (fix/quotes-stale, 리뷰 12-11 U1)
- 환경: 맥북, Docker `finvesting-db`(세션 중 Docker Desktop 기동), Next 15 dev(webpack), worker `tsx`
- 범위: 시세 멈춤 원인·수정·1회 수집, 7영업일 stale 표시(`/flows`·홈)
- 브랜치: `fix/review-1210-pm`(미머지) 위에서 생성. 머지 지시 전이라 dev가 아니라 이 브랜치를 바탕으로 함

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| 멈춘 시각 | `market_quotes` 출처별 `max(fetched_at)` | Yahoo 2026-11-29 08:56 UTC, 업비트 08:49 UTC. FRED·BIS·세계은행·Yahoo 환율도 11-29. ECOS·뉴스 12-10은 수동 1회분 |
| worker 기동 여부 | `ps`, 터미널 기록 | worker 프로세스·출력 없음. 실행 기록 테이블 없음 → cron 미기동이 원인 |
| Yahoo 응답 | `005930.KS` quote·chart 직접 호출 | 정상. `exchangeTimezoneName` Asia/Seoul |
| 날짜 버그 | quote vs chart 비교 | 12-11 13:35 KST 장중가 177,400이 12-10으로 저장돼 실제 12-10 종가 186,900을 덮음(뉴욕 시간 날짜) |
| core `quote-freshness` | vitest 8개 | 통과 (11-27→12-08 ok 7일, 12-09 stale, 공백 채우기 시작일) |
| typecheck | `pnpm typecheck` | 8/8 성공 |
| test | `pnpm --filter core·interop test` | core 570, interop 18 통과 |
| 1회 수집 ① | `run-quotes-once.ts` | 업비트 90봉, Yahoo `upserted 99/99, backfilled 778`. 005930·AAPL·^KS11 11-30~12-10 평일 모두 채워짐 |
| 잘못된 날짜 행 정정 | 아시아 종목 중 UTC 7시 전 수집·서울 전날 날짜 행 53건을 Yahoo 일봉 값으로 UPDATE(일회성, 삭제 없음) | 52건 갱신, 1건(`035720.KQ` 식별자 Yahoo 없음) 그대로. 카카오 12-10 32,000 = Yahoo `035720.KS` 일봉 |
| 1회 수집 ② (시간대 수정 뒤) | 같은 스크립트 | Yahoo `backfilled 0`(반복 채우기 없음). 005930 12-11 177,400 / 12-10 186,900, ^KS11 12-11 저장 |
| stale 표시 (수집 전) | 브라우저 `/flows`·홈, 일반·비즈니스 × 라이트·다크 | 8화면 모두 「시세가 2026-11-27에서 멈춰 있어요」(`/flows`), 「시세가 2026-11-29에서 멈춰 있어요」(홈, 보유 BTC 업비트) `.warn` 표시 |
| 정상 표시 (수집 뒤) | 같은 8조합 | `/flows` 「시세 기준 2026-12-11」, 홈 「보유 시세 2026-12-11」, 경고 없음 |

## 정적 검토
| 항목 | 판단 |
|---|---|
| 공휴일 | 평일만 세므로 공휴일엔 공백으로 보고 `chart`를 한 번 더 부를 수 있음(값 변화 없음). stale 판정은 연휴에 늦어짐 |
| 지수 차트 `collectIndexCharts` | 기존 `toISOString` 날짜 그대로(40일 미만일 때만 동작). 이번 범위 밖 |

## 검증 못 함 / 다음 AI에게
- worker 상시 실행(맥 `pnpm --filter @finvesting/worker start`)은 사용자 결정. 이번엔 1회 수집만
- 11-27 이전 공백(9~11월 sparse)은 90일 한도 안 날짜만 다음 수집 때 채워짐. 이번 실행은 마지막 저장일 다음 날부터만 채웠으므로 그 이전 구멍은 그대로
- 수집 중 다른 사용자가 같은 브라우저 탭을 쓰고 있어 화면이 두 번 다른 페이지로 바뀜 → 매번 다시 열고 확인
