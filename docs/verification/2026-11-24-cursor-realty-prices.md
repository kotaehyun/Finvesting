# 2026-11-24 — Cursor (`/realty` KB 집값·전세 추이)
- 환경: Windows, Docker `finvesting-db`, `pnpm dev:web`, ECOS_API_KEY 설정됨
- 범위: KB 매매·전세 지수 수집·API·그래프

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core `realty-prices.test.ts` | vitest | 3건 통과 |
| core/api/web/worker `tsc --noEmit` | pnpm filter | 통과 |
| ECOS KB 수집 | `tsx src/run-ecos-once.ts` | prices upserted=216, 코드 6개 |
| `market.realtyPrices` | HTTP | status=ok, asOf=2026-10-01, 아파트 매매 전국 103.42 |
| `/realty` 탭 UI | 브라우저 | KPI·선·전월비 막대 렌더. 월세 칸은 안내문 |

## 검증됨 (광역 보강)
| 항목 | 방법 | 결과 |
|---|---|---|
| 부동산원 수집 | worker ECOS | rebPrices upserted=1944, 코드 72개 |
| `realtyPrices` 광역 | HTTP | reb=72, 서울 매매 전월 +1.11% up, 대구 down |
| UI | 브라우저 | 매매/전세/월세·광역시도 순위표·선택 차트 |

## 검증 못 함
- 시·구 세분(ECOS에 없음) · 국토부 실거래 API
- 커밋·push 안 함
