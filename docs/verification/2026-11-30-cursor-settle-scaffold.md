# 2026-11-30 — Cursor 결산 `/settle` (N1+N2)
- 환경: 맥, Node, Chrome headless CDP, `http://127.0.0.1:3210`
- 범위: `feat/settle-report` — core 결산·세전 흐름·`/settle` 화면
- 브랜치: `feat/settle-report`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core settle 테스트 | `vitest run src/settle-report.test.ts` | 8 passed |
| ui-mode `/settle` 메뉴 | `ui-mode.test.ts` | 통과 |
| api tsc | `packages/api --noEmit` | 통과 |
| 일반×다크 | CDP `/settle`, bg `rgb(15,17,21)`, 일반 on | 제목「이번 달 결산」·한줄·분류·흐름 SVG(노드3·링크2)·이상지출·다가오는 것. 에러 없음 |
| 일반×라이트 | bg `rgb(246,247,249)` | 동일 |
| 비즈×다크 | 비즈 on, 제목「결산」, 장부 메뉴 결산 | 동일 + 흐름 SVG |
| 비즈×라이트 | bg light | 동일 |
| 연간 토글 | 월간→연간 클릭 | `연간` on, 연도 select, 에러 없음 |

## 참고 (데이터)
- 검증 시점 원장 11월 거래 0 → 한 줄·분류 empty에 가깝고, 흐름은 프로필 급여(세전 420만)만 그려짐(원천·실수령 2링크).
- 흐름 박스의 실수령은 `gross − 원천`, 하단 프로필 줄의 실수령은 입력 net이라 숫자가 다를 수 있음(의도: 원천 분해 vs 대장 net).

## 검증 못 함 / 다음
- 원장에 소비가 있는 달에서 분류·고정/변동 노드까지 링크 확인
- 좁은 화면
- remote push(요청 시)
