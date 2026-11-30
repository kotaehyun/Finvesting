# 2026-11-30 — Cursor 다가오는 돈 달력 (N3)
- 환경: 맥, Chrome headless CDP, `http://127.0.0.1:3210`
- 범위: `feat/money-calendar` — `/calendar`, 세금 일정 날짜 매핑
- 브랜치: `feat/money-calendar`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core 테스트 | `money-calendar.test.ts` + `ui-mode.test.ts` | 14 passed |
| 일반×다크 11월 | CDP `/calendar` | 고정비 10·15·20일, 세금 0, 메뉴「달력」 |
| 일반×다크 5월 | month input 2026-05 | 종소세·양도 확정 1일·31일 + 고정비, tax 배지 4 |
| 비즈×라이트 5월 | 동일 | 제목「일정 달력」, 동일 일정, bg light |

## 검증 못 함 / 다음
- 비즈×다크·일반×라이트 전 조합 스크린샷
- 8월·2월 예정신고 화면 클릭
- 반복 지출 후보
- push(요청 시)
