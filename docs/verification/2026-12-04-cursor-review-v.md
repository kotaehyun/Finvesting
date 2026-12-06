# 2026-12-04 — Cursor (리뷰 V1~V5)

- 환경: 맥, 브랜치 `fix/review-1204` (`origin/dev` 기준)
- 범위: docs/review/2026-12-04-claude.md V항

## 확인함

| 항목 | 방법 | 결과 |
|---|---|---|
| V1 data-table CSV | vitest `data-table.test.ts` | 1.5→`1.5`, 1.25→`1.25`, int 1632870.4→`1632870` |
| web·db tsc | 로컬 `tsc --noEmit` | 통과 |
| V5 migrate | `drizzle-kit migrate` | `0011_fetched_at_indexes` 적용 성공 |

## 못 함

- 브라우저에서 홈 적자 문장·타임라인 빈 화면 버튼 클릭
- 보유/결산 CSV 파일 다운로드 육안
