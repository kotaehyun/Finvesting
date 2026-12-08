# 2026-11-30 — Cursor 목표 모으기·갚기 (N5)
- 환경: 맥, Chrome headless CDP, `http://127.0.0.1:3210`
- 범위: `feat/goals-progress → 이후 `feat/goals-n5`·ADR 0080` — `/goals`, 비상금·대출 ETA
- 브랜치: `feat/goals-progress → 이후 `feat/goals-n5`·ADR 0080`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core 테스트 | `goals.test.ts` + `ui-mode.test.ts` | 15 passed |
| api tsc | `--noEmit` | 통과 |
| 일반×다크 | CDP `/goals` | 제목「모으기·갚기 목표」, 비상금·갚기 카드·막대, 에러 없음 |
| 일반×라이트 | 동일 | bg light |
| 비즈×다크 | 동일 | 제목「목표」 |
| 비즈×라이트 | 동일 | bg light |

## 검증 못 함 / 다음
- 대출 계좌가 있는 데이터셋에서 목록 행
- 임의 금액 목표 CRUD
- push(요청 시)


> 2026-12-08에 최신 검증은 [2026-12-08-cursor-goals.md](./2026-12-08-cursor-goals.md).
