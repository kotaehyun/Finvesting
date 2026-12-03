# 2026-12-03 — Cursor (Claude-2 2단계 중간)

- 환경: 맥, `chore/p10-dedupe-forms`
- 범위: B3·B4·C2·C3·C5·C6·C7·D3·E1

## 확인함

| 항목 | 방법 | 결과 |
|---|---|---|
| core 단위 | vitest data-table·candle-bars·tv-holdings·live-holdings | 20 통과 |
| api·web tsc | `tsc --noEmit` | 통과 |

## 못 함

| 항목 | 이유 |
|---|---|
| 브라우저 4모드 | 미실행 |
| TV `UPBIT:BTCKRW` 위젯 표시 | 미실행 |
| B2 상태줄·C4 상장 필터 | 이번 커밋 범위 밖 |
