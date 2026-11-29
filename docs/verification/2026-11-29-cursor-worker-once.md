# 2026-11-29 — Cursor (worker run:once)
- 환경: 맥, `dev` 기준. Colima·`finvesting-db` 기동. 루트 `.env`에 ECOS·FRED·DART·NAVER·SEC_USER_AGENT 설정됨.
- 명령: `pnpm --filter @finvesting/worker run:once` (~38분, exit 0)

## 검증됨 (실제 실행)
| 소스 | 결과 |
|---|---|
| rss | inserted 584, embedded 16 |
| naver-news | inserted 39, queries 4, errors [] |
| upbit | upserted 1, bars 90 |
| ecos | upserted 2294 (loans 2028, rates 168) |
| fred | upserted 162 |
| yahoo | upserted 99/99, usdkrw true, fx 5 |
| dart | targets 40, upserted 2275, years 2026–2022, unmatched [] |
| edgar | upserted 2530, catalog ok (일부 net_income duration mismatch skip) |
| dart-profile | upserted 326, years 2025–2023 |
| edgar-profile | upserted 127, years 2026–2024 (다수 2026 no10k·일부 htm segment empty) |
| worldbank | upserted 16/16 |
| bis | upserted 14, skippedStale 3 |
| kofia | skipped: `kofia parse empty` |

## 검증 못 함
- 웹 화면에서 수집분 표시 재확인
- kofia 파싱 실패 원인 조사
