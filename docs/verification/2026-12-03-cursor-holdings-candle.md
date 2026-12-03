# 2026-12-03 — Cursor (내 보유 봉차트)
- 환경: 맥, `feat/holdings-candle-chart`, Next `127.0.0.1:3210`
- 범위: ADR 0075 `/holdings` 일봉·주봉

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core `candle-bars` | vitest 5건 | 통과 |
| web tsc | `pnpm exec tsc --noEmit` | 통과 |
| 일반×다크 `/holdings` | 브라우저 | BTC 일봉 SVG·평단 점선·출처 upbit. 주봉 전환 OK. 행 선택 안내 |
| `market.quotes` | 네트워크 | instrumentId BTC, limit 180 → 200 |
| 외부 실시간 | 브라우저 | 「외부 실시간」→ TradingView `BITSTAMP:BTCUSD` 15분봉 표시. UPBIT:KRW-BTC는 Invalid |
| 업비트 금액 연동 | `trades.liveMarks`+브라우저 | status ok, 현재가·평가·손익이 ticker로 갱신(예: 76,677,000원). 5초 폴링 |

## 검증 못 함
- 일반×라이트 스크린샷·비즈 모드(이 환경 비즈 보유 0건)·주식 종목 일봉 행·미장 TV·미장 실시간 평가

## 교차 검증
- 없음
