# 2026-12-03 — Cursor (업무 책상 메뉴 → 본문 칩)

- 환경: 맥, 브랜치 `feat/erp-desk-menu-chips`, Next `127.0.0.1:3210`. Cursor IDE 브라우저 + CDP `Emulation.setEmulatedMedia`(라이트/다크). 모드 토글 비즈니스/일반.
- 범위: `/erp` 왼쪽 `.erp-menu` 제거·`.erp-desk-chips`·「나가기」 미사용. 슬롯 칩 이동.

## 검증됨 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| 비즈×라이트 `/erp?role=business` | DOM | `.erp-menu` 0. `.erp-desk-chips` 1개·앵커 14(이 업무홈+슬롯). 「나가기」 없음. 초기 `.on`=이 업무홈 |
| 칩 부가세 | 클릭 | `/erp?role=business&view=vat`, `.on`=부가세 |
| 칩 용역수입 | 클릭 | `/erp?role=business&view=service`, `.on`=용역수입 |
| 비즈×다크 동일 URL | prefers-color-scheme dark | 칩 유지·`.erp-menu` 0. 활성 칩 글자 `rgb(255,255,255)` / 배경 `rgb(27,51,84)` |
| 일반 모드 동일 책상 | 일반 pressed + `role=business` | `.erp-menu` 0·칩 1행. 이중 세로 메뉴 아님 |
| SSR HTML | curl | `erp-desk-chips`·「이 업무홈」 있음. `erp-menu` 문자열 없음. `view=vat`에서 부가세 `class="on"` |
| web tsc | `pnpm --filter @finvesting/web exec tsc --noEmit` | EXIT 0 |

## 정적 검토

| 항목 | 판단 |
|---|---|
| `ErpShell` | 왼쪽 nav 제거·본문 칩만. 타이틀바 「다른 인격」 유지 |
| `work-role.ts` | 미변경(슬롯·인격 정의 유지) |

## 검증 못 함

- 좁은 화면(390px)·실제 OS 다크(에뮬만)·법인 인격 전 슬롯 순회·Windows

## 교차 검증

- 없음
