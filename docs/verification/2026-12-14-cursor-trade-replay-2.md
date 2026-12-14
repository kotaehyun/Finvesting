# 2026-12-14 — Cursor (`feat/trade-replay`, 화면 정리)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Next dev, localhost:3000
- 범위: `/practice` 레이아웃. 브랜치 `feat/trade-replay`.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| web typecheck | `pnpm --filter @finvesting/web typecheck` | 통과 |
| 비즈니스 다크 1440 | 배경 `rgb(15, 17, 21)`, `innerWidth` 1440 | 제목줄 아래 안내 문장 전체. 설정 칸과 시작 칸이 나란히. `scrollWidth` 1440. 거래량 버튼 높이 31, 너비 58. 블라인드 체크박스 너비 13 |
| 비즈니스 세션 | BTC-USD 시작 | 차트 `60개 봉`. 가격 눈금 글자 5개, 잘림 없음. 거래량 막대 있음. 산다·판다·기다린다. 보조 지표 칸. `BTC-USD · 비트코인`, 시작일 `2026-08-22` |
| 비즈니스 라이트 1440 | 배경 `rgb(246, 247, 249)`, 카드 `rgb(255, 255, 255)` | 안내 문장 전체. `scrollWidth` 1440 |
| 일반 라이트 1440 | 배경 `rgb(246, 247, 249)` | 「자세히 보기」 접힘. 「지난 세션」 없음. 설정 칸과 시작 칸. `scrollWidth` 1440 |
| 일반 다크 1440 | 배경 `rgb(15, 17, 21)` | 「자세히 보기」 접힘. 「지난 세션」 없음. `scrollWidth` 1440 |
| 일반 390 | 라이트·다크 | 라이트·다크 모두 `innerWidth` 390, `scrollWidth` 390. 한 칸 배치 |
| 비즈니스 390 | 라이트·다크 | 라이트·다크 모두 `innerWidth` 390, `scrollWidth` 390. 지난 세션 표는 칸 안에서 가로로 넘침 |

## 정적 검토 (실행 없이 코드 읽기)
| 항목 | 판단 |
|---|---|
| 색 | 차트 오름·내림은 `--tone-up`·`--tone-down`. 비즈니스 칸·버튼은 `--erp-*` |

## 검증 못 함 / 다음 AI에게
- 이번 화면 정리 뒤 전체 `pnpm typecheck`·core 테스트. web typecheck만 다시 돌림
- 일반 모드에서 세션을 시작해 차트까지 다시 보기
- 블라인드 세션 화면
- 커밋·push·머지. 사용자 지시 전

## 교차 검증
- 이전 `/practice` 기록은 `docs/verification/2026-12-14-cursor-trade-replay.md`
