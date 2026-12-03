# 2026-12-03 — Cursor (비즈니스 고밀도 ADR 0073)
- 환경: macOS, 로컬 workspace `Finvesting`, pnpm
- 범위: `feat/business-pro-density` — DataTable·settle/holdings/statements/tax·상태줄·Cmd+K

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core/api/web typecheck | `pnpm --filter … exec tsc --noEmit` | 통과 |
| data-table 단위 테스트 | `pnpm --filter @finvesting/core test -- data-table` | 10 tests 통과 |

## 정적 검토 (실행 없이 코드 읽기)
| 항목 | 판단 |
|---|---|
| 일반 모드 분기 미변경 | settle/holdings/statements/tax의 personal 경로 유지, DataTable은 business/dense만 |
| 수집 상태 숫자 | 집계 API 없어 status 재사용·없으면 unavailable (지어내지 않음) |

## 검증 못 함 / 다음 AI에게
- 브라우저에서 일반·비즈니스 × 라이트·다크로 `/settle`·`/holdings`·`/statements`·`/tax` 열어 보기
- Cmd+K·상태줄 실제 조작
- push / `dev` 머지

## 교차 검증
- 없음
