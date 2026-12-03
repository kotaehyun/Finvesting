# 0073. 비즈니스 모드는 고밀도 표·상태줄·명령찾기로 정리한다

- 상태: 채택
- 날짜: 2026-12-03
- 브랜치: `feat/business-pro-density`

## 배경
ADR 0067로 비즈니스 셸은 생겼지만, 표·금액이 일반 모드와 같은 밀도라 전문가 장부 보기에 느슨하다. 계산·ERP 업무(ADR 0050)는 그대로 두고 **표현·탐색만** 조밀하게 만든다.

## 결정
1. **밀도 토큰** — `.bshell`에 `--row-h`·`--font-table`·`--pad-cell`. 숫자 셀은 `tabular-nums`·오른쪽 정렬. 금액은 원 단위(`formatEasyWon` 금지). 증감 부호·`--tone-up/down/flat`.
2. **DataTable** — `packages/core` 순수 정렬·필터·CSV(BOM) + `apps/web` 표 UI. 열 숨김 localStorage, J/K·Enter, `aria-sort`.
3. **화면** — `/settle` 분류 당월·전월·전년동월·증감·건수(건수→`/timeline?month&category`). `/holdings` 수량·평단·평가·손익·비중. `/statements` 당기·전기·증감률·`fiscalPeriod`. `/tax` 한도 표는 `year-end-limits.json` 조문만.
4. **상태줄** — 원장 기준일(`overview.asOf`). 수집 요약은 기존 status 재사용, 없으면 `unavailable`(지어내지 않음).
5. **Cmd/Ctrl+K** — `navFor("business")` + 보유 종목. pending은 「준비 중」·이동 없음. 일반 모드 미등록.
6. **범위** — 일반 모드·새 ERP 기능 추가 금지(ADR 0050·0074와 분리).

## 결과
- core: `data-table.ts`, timeline `category` 필터
- api: settle `categoryCompare`·`ledgerAsOf`, timeline `category`
- web: `data-table.tsx`, settle/holdings/statements/tax 비즈 표, `business-status-bar`, `command-palette`, shell 밀도 CSS

## 비고
- ADR 0072는 윈도우 부동산용으로 비움. 일반 쉬운 표현은 ADR 0074.
- 사용자 프롬프트의 `docs/adr/` 경로는 SSOT인 `docs/tech/decisions/`에 둔다.
