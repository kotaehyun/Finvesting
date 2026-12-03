# 2026-12-03 — Cursor (일반·비즈 × 라이트·다크 UI)
- 환경: 맥, `dev`(`6df1592`대), Next `127.0.0.1:3210`, Colima·`finvesting-db`. 브라우저 Cursor IDE + CDP `Emulation.setEmulatedMedia`(라이트/다크). 쿠키 `finvesting_ui_mode`.
- 범위: ADR 0073/0074 후 `/settle`·`/holdings`·`/statements`·`/tax` 네 화면 × 일반·비즈니스 × 라이트·다크. Cmd+K·상태줄은 비즈만.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| 비즈×라이트 `/settle` | 열어 스크린샷·DOM | `.bshell`·DataTable(분류·당월·전월·전년동월·증감·증감률·건수)·상태줄 `원장 기준 2026-12-03 · 수집 정상 2…`·흐름 SVG |
| 비즈×라이트 `/holdings` | 동일 | DataTable 열 계좌·자산군·종목·수량·평단·현재가·평가·손익·수익률·비중. BTC 행·합계 |
| 비즈×라이트 `/tax` 연말정산 | 탭 클릭 | DataTable 열 항목·금액·한도·잔여·근거 조문. 조문 `소득세법`/`조특법` JSON 값 |
| 비즈×라이트 Cmd+K | meta+K 합성 | `.cmd-palette` 열림, 메뉴 항목 표시 |
| 비즈×다크 `/settle` | prefers-color-scheme dark | 사이드 `rgb(21,27,36)`·탑 `rgb(27,51,84)`·DataTable·상태줄 유지 |
| 비즈×다크 `/holdings` | 동일 | DataTable 10열 유지 |
| 비즈×다크 `/tax` 연말정산 | 동일 | DataTable 한도 5열 유지 |
| 일반×라이트 `/settle` | personal 쿠키 | `.pshell`·제목「이번 달 결산」·쉬운 문구. DataTable·상태줄·Cmd 없음 |
| 일반×라이트 `/holdings` | 동일 | 「내 보유」·`DetailsMore` 추가·일반 `table`(DataTable 없음) |
| 일반×라이트 `/statements` | 동일 | `.statements-personal`·DataTable 없음 |
| 일반×라이트 `/tax` 연말정산 | 「자세히 보기」펼침 | 한도 목록+조문. DataTable 없음. 「약 146만 원」 |
| 일반×다크 `/settle`·`/holdings`·`/statements`·`/tax` | dark 에뮬 | body `rgb(15,17,21)`·pshell·DataTable 없음 |

스크린샷(로컬만): `verify-biz-light-settle/holdings/tax.png`, `verify-biz-dark-settle/tax.png`, `verify-personal-light/dark-settle.png`.

## 검증 못 함
- 좁은 화면(390px)·실제 OS 다크(에뮬만)·Windows
- 미국 EDGAR 수집분 없음(해외 종목 표 숫자)

## 후속 (같은 날)
- 비즈 `/statements` toast: `company_year_facts.raw` 통계(`pg_statistic`/`pg_toast_2619`) 손상. API에서 `raw` 미조회로 해결 후 삼성전자 당기·전기·증감률 DataTable 3개 확인 → `docs/logs/2026-12-03-statements-pg-statistic-toast.md`

## 교차 검증
- 없음
