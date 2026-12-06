# 2026-11-30 — Cursor (맥 origin/dev 윈도우 확인)
- 환경: Windows, `feat/windows-work`(맥 `origin/dev` 머지 후). `pnpm db:up`·`pnpm db:migrate`·`pnpm dev:web` http://127.0.0.1:3000. Cursor 브라우저.

## 검증됨
| 항목 | 방법 | 결과 |
|---|---|---|
| B5 비즈 `/accounts` | DOM | `.erp.wehago.ledger-page`, 제목 「계좌 · 거래」, 링크 회계전표·세금, 계좌 카드·거래 목록 |
| B5 비즈 `/holdings` | DOM | `.erp.wehago.holdings-page`, `erp-pills`(투자내역·투자성향·Fundamentals 등) |
| B5 `/tax` 연도 | 스냅샷 | 툴바 `2026년`·`2025년` (로컬 데이터에 2025 있음) |
| 재무제표 일반 내비 | 계산 스타일 | 국내 on=`--user` 배경·accent 글자, 해외=`--bg`. 폴더 투명. 전부 파란 채움 아님 |
| setup 키 문서 | 파일 | `docs/tech/setup.md`에 FRED·ECOS·DART·NAVER·SEC 절차 있음 |
| `company_overviews` | migrate 후 새로고침 | 마이그레이션 적용 전 오류 → 적용 후 손익 표 로드 |

## 검증 못 함
- 비즈니스 × 다크, 일반 × 다크 전체 매트릭스
- worker `run:once` 재실행(맥에서 이미 돌린 수집)
