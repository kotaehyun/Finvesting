# 2026-12-14 — Cursor (`chore/e2e-smoke`)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, Next 15 dev, localhost:3000
- 범위: 리뷰 12-13-3 프롬프트 3번 Playwright 스모크, `pnpm check`, 비즈니스 `/flows` 구성 기업 밖 고른 종목 한 줄(Z3). 비즈니스 고른 대표 추가·삭제(Z2).

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| `pnpm check` | typecheck + core test + interop test + e2e | typecheck 8/8. core 107파일 592 통과. interop 5파일 18 통과. e2e 4개 통과 |
| e2e 관심 링크 | `/flows`에서 DB에 없는 검색 결과를 누르고 「관심 종목에 먼저 추가」 클릭 | `/invest` 기업 검색창 값이 그 종목과 같음 |
| e2e 모드 전환 | 일반↔비즈니스 뒤 `/`·`/flows`·`/realty` | `오류:`·Application error 없음 |
| e2e 일반 이모지 | 일반 `/`·`/flows`·`/realty`. `/realty`는 「더 보기」를 연 뒤 | 본문 `Extended_Pictographic` 없음 |
| e2e 비즈니스 고른 대표 | 반도체 칸에 `AAPL` 검색, `AAPL · Apple Inc.` 클릭, 칩·바깥 줄 확인, 삭제 | 칩에 AAPL. 줄에 AAPL. 삭제 뒤 칩에서 사라짐 |
| 비즈니스 라이트 `/flows` 1440 | `prefers-color-scheme: light`, 배경 `rgb(246, 247, 249)` | 칩 9. 표 아래 「구성 기업 밖에서 고른 종목 1개: Palantir Technologies Inc. PLTR」. 「내가 고름」 열 있음. `오류:` 없음 |
| 비즈니스 라이트 추가·삭제 | 반도체 검색 `AAPL`, `AAPL · Apple Inc.` 클릭, 두 번째 「삭제」 | 칩 PLTR·AAPL. 줄 「구성 기업 밖에서 고른 종목 2개: Palantir Technologies Inc. PLTR, Apple Inc. AAPL」. 삼성전자 `005930` 행 「내가 고름」 칸은 「—」. 삭제 뒤 칩 PLTR, 줄 1개 PLTR |
| 비즈니스 다크 `/flows` 1440 | 다크 다시 그림. 배경 `rgb(15, 17, 21)`, 칩 배경 `rgb(23, 26, 32)` | 칩 9. 줄 1개 PLTR. 같은 AAPL 추가·삭제. 추가 뒤 줄 2개. 삭제 뒤 줄 1개 PLTR |
| 일반 다크 `/flows` | 모드 일반 뒤 `/flows`. 배경 `rgb(15, 17, 21)` | 카드 9. 비즈니스 칩 0. 바깥 종목 줄 없음. PLTR은 일반 카드에 있음 |
| 일반 라이트 `/flows` | 라이트 다시 그림. 배경 `rgb(246, 247, 249)` | 카드 9. 칩 0. 바깥 종목 줄 없음. PLTR 있음 |
| 일반 라이트·다크 390 | `clientWidth` 390 | `scrollWidth` 390. 카드 9. 칩 0. 바깥 종목 줄 없음 |
| 비즈니스 라이트·다크 390 | `clientWidth` 390. 줄 표시 | 줄 1개 PLTR. `scrollWidth` 531. 넓은 요소는 `.bshell-tree` |

## 정적 검토
| 항목 | 판단 |
|---|---|
| 바깥 종목 | 구성 기업 심볼에 없는 고른 종목만 모은다. 같은 심볼은 한 번. 없으면 줄을 그리지 않음 |
| Yahoo 국내 코드 | 검색 `005930`은 `005930.KS`를 준다. DB 심볼은 `005930`이라 그 클릭은 `NOT_IN_DB`가 된다. 스모크 추가는 DB 심볼과 같은 `AAPL`을 쓴다 |

## 검증 못 함
- 구성 기업 표 「내가 고름」이 찍히는 행. 이번 데이터에서 삼성전자 행은 「—」
- Yahoo `005930.KS`를 DB 심볼 `005930`으로 맞추는 추가
- 머지
- 머지 뒤 화면 재확인

## 교차 검증
- 리뷰 Z2가 못 본 비즈니스 추가·삭제를 라이트·다크에서 눌렀다. Z3 줄은 현재 고른 PLTR로 확인했다.
