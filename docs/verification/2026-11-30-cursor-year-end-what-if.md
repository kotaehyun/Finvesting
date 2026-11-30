# 2026-11-30 — Cursor 연말정산 바꿔 보면 (N4)
- 환경: 맥, Node 26, Chrome headless CDP, `http://127.0.0.1:3210`
- 범위: `feat/year-end-what-if` — whatIf·한도 JSON·/tax 연말정산 탭
- 브랜치: `feat/year-end-what-if`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core vitest | `year-end-what-if.test.ts` + `data-tables.test.ts` | 9 tests 통과 |
| core/web tsc | `--noEmit` | 통과 |
| 일반×다크 | CDP `/tax`→연말정산, `body` bg `rgb(15,17,21)`, 일반 on | 한도 5·비교표·조항 5·tipBan false·D-31 |
| 일반×라이트 | 동일, bg `rgb(246,247,249)` | 동일. 라벨「돌려받을(더 낼) 돈」·「최종 세금」 |
| 비즈×다크 | 비즈 on, bg dark | 동일. 라벨「차감징수세액」·「결정세액」 |
| 비즈×라이트 | 비즈 on, bg light | 동일 |
| 입력 변경 | 일반 다크, 연금저축 3M→6M | 환급 +1,458,527→+1,953,527(+495,000), 최종세금 감소 |
| 되돌리기 | 위 변경 후「되돌리기」 | 차이 전부 0원, 기준값 복귀 |

## 버그 수정 (검증 중)
- 첫 입력 시 `yeInputs` 초기값(총급여 6천만 등)이 남아 기준과 섞이던 문제 → `handleYeInputChange`가 커스텀 전이면 `baseYeInput`에서 seed

## 정적 검토
| 항목 | 판단 |
|---|---|
| ADR 0040 | 권유 문구 없음. JSON 한도·법령 조항만 |
| 저장 안 함 | 화면 state만, mutation 없음 |

## 검증 못 함 / 다음
- 좁은 화면(모바일 폭)
- remote push(요청 시)

## 교차 검증
- 리뷰 `docs/review/2026-11-30-benchmark-claude.md` N4 ✅
