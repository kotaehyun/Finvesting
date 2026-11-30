# 2026-11-30 — Cursor 연말정산 바꿔 보면 (N4)
- 환경: 맥, Node 26
- 범위: `feat/year-end-what-if` — whatIf·한도 JSON·/tax 연말정산 탭
- 브랜치: `feat/year-end-what-if` ← `d6e497a`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core vitest | `year-end-what-if.test.ts` + `data-tables.test.ts` | 9 tests 통과 |
| core/web tsc | `--noEmit` | 통과(아래 stale .next 정리 후) |

## 정적 검토
| 항목 | 판단 |
|---|---|
| ADR 0040 | 권유 문구 없음. JSON 한도만 |
| 저장 안 함 | 화면 state만, mutation 없음 |

## 검증 못 함 / 다음
- 브라우저에서 일반·비즈 × 라이트·다크, 입력 변경·되돌리기 클릭
- `git push`

## 교차 검증
- 리뷰 `docs/review/2026-11-30-benchmark-claude.md` N4 ✅
