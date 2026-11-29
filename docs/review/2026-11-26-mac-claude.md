# 2026-11-26 — 맥북 작업 점검 반영
- 원 리뷰: Claude, 2026-11-26 13:20, 읽기 전용. 당시 웹 서버가 꺼져 화면은 열지 않음.
- 반영: Grok, 같은 날. `feat/globals-css-split`.

## 반영 표
| # | 심각도 | 내용 | 반영 |
|---|---|---|---|
| B1 | 높음 | 비즈니스 모드에서 `.erp-menu`를 `display:none`으로 숨김 | CSS 가로 탭 반영됨. 2026-11-29 Cursor headless로 profile·erp·tax·fund·statements·accounting 클릭 확인(`docs/verification/2026-11-29-cursor-b1.md`) |
| B2 | 높음 | `fix/data-cleanup-rate-period`가 `dev`에 없음 | `dev`에 머지·push (`588630e`). typecheck·core 테스트 통과 |
| B3 | 중간 | 화면 확인 없이 머지 | `docs/tech/ui.md`, `AGENTS.md`, `CLAUDE.md`, `ChatGPT.md`에 한 줄 |
| B4 | — | CSS 분리 | `feat/globals-css-split`을 `dev`에 머지·push (`b6d11a9`). 분리만의 단독 커밋은 아님 |
| B5 | 낮음 | 계좌 제목 삼항, 장부 ERP화, 연도 목록 | 제목 완료. 2026-11-29 Cursor: 비즈 accounts/holdings ERP 껍데기 + tax/accounting `availableYears` (`docs/verification/2026-11-29-cursor-b5.md`) |
