# 2026-12-03 — Cursor (Claude-2 머지분 4모드 실측)

- 환경: 맥, `dev`(`b76c8de`대), Next `127.0.0.1:3210`, Colima·`finvesting-db`. Cursor IDE 브라우저 + CDP `Emulation.setEmulatedMedia`(라이트/다크). 쿠키 `finvesting_ui_mode`.
- 범위: P10·Claude-2 반영 후 `/`·`/timeline`·`/settle`·`/holdings` × 일반·비즈니스 × 라이트·다크. TV `UPBIT:BTCKRW`. 비즈 상태줄·DataTable 필터.

## 검증됨 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| 일반×라이트 홈 | 열어 DOM·스크린샷 | `.pshell`·bg `rgb(246,247,249)`·「홈」·가진 돈 전부 약 372만 원. 전월 대비 안내 문구 없음 |
| 일반×라이트 `/timeline` | 동일 | 기본 월 2026-12(이번 달). KPI 「들어온 돈·나간 돈·차이」. 머리말 쉬운 말. 12월 거래 없음(빈 상태) |
| 일반×라이트 `/settle` | 동일 | `.settle-formula` 타일 4·남은 돈 exact `0원`·힌트 「약」반올림 안내 |
| 일반×라이트 `/holdings` | 동일 | 종가 선(`.hold-candle-close-line`)·평단. 업비트 실시간·「홈은 수집 종가」. 접기 「외부 실시간」iframe `UPBIT:BTCKRW` 위젯 표시(봉·호가 확인) |
| 일반×다크 홈·timeline·settle·holdings | prefers-color-scheme dark | body `rgb(15,17,21)`·pshell 유지. timeline KPI·settle 타일·holdings 선차트 유지 |
| 비즈×라이트 홈 | 모드 전환 | `.bshell`·상태줄 `원장 기준 2026-12-03` + `마지막 수집 시세·뉴스·거시·재무제표` 시각(「정상 N」판정 아님) |
| 비즈×라이트 `/settle` | 동일 | DataTable 열 분류·당월·전월·전년동월·증감·증감률·건수. `.settle-formula` 없음 |
| 비즈×라이트 `/holdings` | 동일 | DataTable 10열·체결 폼·수집 봉/외부 실시간/일봉/주봉. iframe `UPBIT:BTCKRW` |
| 비즈×라이트 `/timeline` | 동일 | 피드형(장부 보기 문구)·기본 2026-12 |
| 비즈×다크 holdings·settle | dark 에뮬 | bg `rgb(15,17,21)`·bshell·DataTable·상태줄·candle 유지 |
| DataTable 필터 `jnj` | 비즈 settle 필터 input | 값 `jnj` 유지(단축키에 먹히지 않음) |

## 검증 못 함

- 좁은 화면(390px)·실제 OS 다크(에뮬만)·Windows
- 일반 timeline 12월에 데모 행이 없어 cashbook 표 행·「N월 예정」표시는 이번 실측에서 못 봄(코드·KPI·머리말만 확인)
- Cmd+K 포커스 트랩은 이번 세션에서 키 합성 미실행

## 교차 검증

- 없음
