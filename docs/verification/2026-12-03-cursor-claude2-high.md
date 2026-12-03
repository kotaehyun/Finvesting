# 2026-12-03 — Cursor (Claude-2 높음 C1·D1·D2·B1)

- 환경: 맥, `chore/p10-dedupe-forms`
- 범위: `docs/review/2026-12-03-claude-2.md` 1단계

## 확인함

| 항목 | 방법 | 결과 |
|---|---|---|
| C1 api tsc | `packages/api` `pnpm exec tsc --noEmit` | 통과. `cache` 제거·`AbortSignal.timeout(3000)` |
| D1·D2·D4·B1 web tsc | `apps/web` `pnpm exec tsc --noEmit` | 통과 |
| D1 코드 | grep `2026-09` in timeline | 없음. `kstMonth()` |
| D2·D4 코드 | timeline personal KPI·열·lead | moneyIn/Out/diff, 쉬운 머리말 |
| B1 코드 | data-table `onKeyDown` | INPUT/TEXTAREA/SELECT/contentEditable early return. roving tabindex·`role="grid"` |

## 못 함

| 항목 | 이유 |
|---|---|
| 일반·비즈 × 라이트·다크 브라우저 | 개발 서버·브라우저 미실행 |
| 필터에 `jnj` 입력 실측 | 코드 근거만 |
| turbo `pnpm typecheck` 전체 | 패키지별 tsc만 |
| vitest | 이번 범위 미실행 |
