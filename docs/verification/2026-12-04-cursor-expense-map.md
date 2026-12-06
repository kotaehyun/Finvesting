# 2026-12-04 — Cursor (비용계정 매핑 ADR 0077)

- 환경: 맥, 브랜치 `feat/expense-account-map`, Next `127.0.0.1:3000`, Colima·DB.
- 범위: 리뷰 M1~M9. ADR 0050 비용매핑만 재개(사용자 지시 2026-12-04).

## 확인함

| 항목 | 방법 | 결과 |
|---|---|---|
| core vitest | expense-account-map·ui-mode·accounting-journal | 21 passed |
| api·web tsc | 로컬 `tsc --noEmit` | 통과 |
| db migrate | `drizzle-kit migrate` (0010 태그 변경 후) | 성공(이미 적용·재적용 없음 오류 없음) |
| 일반 `/accounting` | 브라우저 | 「비용 맞추기」칩 `released`(패널 기본 닫힘) |
| 일반 「더 보기」 | `/invest` 하위 메뉴 | 「비용·전표」 없음 |

## 못 함

- 더존 Smart A 「계정과목및적요등록」 대조·`verifiedBy` 기입(사용자)
- 법인 「접대」→접대비 코드 교체(코드표 확인 후)
- AI 예시 성공→「추가」완주
- 비즈×라이트·다크·일반×다크 전 조합 스크린샷 (12-06 계산 색으로 4조합 확인, 이미지는 없음: [2026-12-06](./2026-12-06-cursor.md))
- 좁은 화면·파일 다운로드

## 정적 검토

| 항목 | 판단 |
|---|---|
| M1 | `chart-douzone.json` 이전. 판관비 코드 미변경 |
| M5 | 정확→긴 키→sort |
| M8 | 20초 시간 제한 |
