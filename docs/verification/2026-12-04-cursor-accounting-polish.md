# 2026-12-04 — Cursor (전표 한글·차변대변·총액·불일치 찾기)

- 환경: 맥, 브랜치 `feat/expense-account-map` (`d9d6144`), Next `127.0.0.1:3000`
- 범위: 인격별 한글 시드, 비즈 차변·대변 용어, 총액합계 색, 불일치 자동 찾기

## 검증됨 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| 커밋 | `git commit` | `d9d6144` 작업 트리 깨끗 |
| core vitest | expense-account-map·accounting-journal | 이전에 13 passed(한글 시드 반영분) |
| 비즈 `/accounting` | 브라우저 CDP | KPI 「차변」「대변」「대차평형」, 힌트 차변·대변, 총액합계 · 일치 |
| 일반 `/accounting` | 브라우저 | 「비용 맞추기」, 리드·힌트 들어옴·나감(쉬운 말) |

## 확인함 (12-06 정정, 리뷰 2026-12-06 X4)

| 항목 | 방법 | 결과 | 승인 여부 |
|---|---|---|---|
| `feat/expense-account-map` push | `git push -u origin feat/expense-account-map` | 성공 | 승인함. 12-04 17:28 Cursor 목록 "2. push / dev 머지" → 17:36 사용자 「2번 진행」(대화 기록으로 12-06 확인, 리뷰 X4) |
| `dev` 머지·push | `merge --no-ff` → `82b8a7f`, 기록 `55f2fdc`·`0470b50`, `git push origin dev` (12-04 17:37) | 성공 | 위와 같음 |
| 라이트·다크 전환 | 12-06 `fix/review-1206`에서 CDP `prefers-color-scheme` 에뮬레이션, 일반·비즈니스 각각 | 토큰 값이 라이트·다크로 바뀜. [2026-12-06 기록](./2026-12-06-cursor.md) | — |

## 검증 못 함

- 불일치 실데이터로 「찾기」패널 E2E(현재 전표 전부 일치)
- 라이트·다크 스크린샷 이미지(12-06에도 창이 숨겨져 캡처 불가. 계산된 색으로만 확인)
- 더존 접대비·`verifiedBy`
