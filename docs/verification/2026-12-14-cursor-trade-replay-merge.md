# 2026-12-14 — Cursor (`feat/trade-replay` → `dev` 머지)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0
- 범위: 사용자 지시로 `feat/trade-replay`를 `dev`에 `--no-ff` 머지하고 push. 화면은 다시 열지 않음.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| typecheck | `pnpm check` 안의 `pnpm typecheck` | 8/8 |
| core 테스트 | `pnpm --filter @finvesting/core test` | 111 파일, 616 통과 |
| interop 테스트 | `pnpm --filter @finvesting/interop test` | 18 통과 |
| e2e | `pnpm e2e` | 4 통과 |
| 커밋 | `feat/trade-replay` | `b200021` |
| 머지 | `git merge --no-ff feat/trade-replay` 후 `git push` | `origin/dev` `cd59093`. 로컬·원격 `feat/trade-replay` 삭제 |

## 검증 못 함
- 머지 뒤 `/practice` 화면 재확인
- `main` 머지
- Yahoo·업비트 백필
