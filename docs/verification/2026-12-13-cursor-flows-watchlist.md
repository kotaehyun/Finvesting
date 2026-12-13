# 2026-12-13 — Cursor (`fix/flows-surging-quality`, 관심 링크)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, Next 15 dev, localhost:3000
- 범위: `/flows` 없는 종목 오류 코드 `NOT_IN_DB`, 링크 `/invest?add={symbol}#watchlist`, 검색창 미리 채움, 링크 클릭 뒤 자세히 보기 펼침·`#watchlist` 스크롤. 일반·비즈니스 × 라이트·다크.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| typecheck | `pnpm typecheck` | 8/8 |
| 일반 라이트 오류→링크 | `/flows` 반도체 「내가 고른 대표」에 PLTR. 당시 `instruments`에 PLTR 없음 | 오류 옆 「관심 종목에 먼저 추가」, href `/invest?add=PLTR#watchlist` |
| 일반 라이트 링크 클릭 | 주소 입력 없이 위 링크를 클릭 | `/invest?add=PLTR#watchlist`. 「자세히 보기」 `aria-expanded=true`. 기업 검색 값 `PLTR`. `#watchlist` 화면 안(top 154, bottom 496, viewport 높이 1084, `scrollY` 3517). 배경 `rgb(246, 247, 249)` |
| 일반 라이트 추가 | 검색 결과 「관심 추가」 클릭 | 「PLTR을 관심에 넣었습니다. 시세는 다음 수집 때 붙습니다.」 DB `instruments` PLTR US Palantir Technologies Inc., `watchlist`에 PLTR 1행 |
| 일반 라이트 다시 넣기 | 내비 「돈의 흐름」으로 `/flows` 복귀 후 반도체에 PLTR | 카드 「Palantir Technologies Inc. PLTR」「시세 부족」. `user_flow_theme_picks` `semiconductor` / PLTR. 오류 문구 없음 |
| 일반 다크 `/flows` | 배경 `rgb(15, 17, 21)`, `prefers-color-scheme: dark`, 모드 일반 | 반도체 카드에 Palantir PLTR 「시세 부족」. 같은 칸에 PLTR을 다시 넣으면 「이미 고른 종목입니다.」 링크 없음 |
| 일반 다크 `/invest` | 내비 「투자 대시보드」 | 「투자 대시보드」, 자세히 보기 펼침, 관심 종목 터미널에 PLTR. 기업 검색은 비어 있음(주소에 `add` 없음). 배경 `rgb(15, 17, 21)` |
| 비즈니스 라이트·다크 `/flows` | 모드 전환 뒤 `/flows` | 모드 비즈니스. 「내가 고른 대표 추가」 칸 0. 라이트 배경 `rgb(246, 247, 249)`, 다크 배경 `rgb(15, 17, 21)`. 다크 열 「등락(급등 기간 1개월)」 |
| 비즈니스 라이트·다크 `/invest` | 다크는 내비 「투자 대시보드」, 라이트는 같은 `/invest`를 연 뒤 라이트로 다시 그림 | 「자세히 보기」 버튼 없음. 기업 검색 칸 있음, 값 비어 있음. 다크 관심 칸에 PLTR. 라이트 배경 `rgb(246, 247, 249)`, 다크 `rgb(15, 17, 21)` |
| 일반 다크 NFLX 오류 | `/flows` 반도체에 NFLX. 당시 `instruments`·`watchlist`·`user_flow_theme_picks`에 NFLX 없음. 배경 `rgb(15, 17, 21)` | 「DB에 없는 종목입니다. 관심·수집 대상에 먼저 넣으세요.」 옆 「관심 종목에 먼저 추가」, href `/invest?add=NFLX#watchlist` |
| 일반 다크 링크 클릭 | 투자 화면 「자세히 보기」를 접은 뒤, 주소 입력 없이 위 링크를 클릭 | `/invest?add=NFLX#watchlist`. 「자세히 보기」 `aria-expanded=true`. 기업 검색 값 `NFLX`. `#watchlist` 화면 안(top 3, bottom 496, viewport 높이 1084, `scrollY` 3668). 관심 칸에 NFLX 없음. 클릭 뒤에도 `instruments`·`watchlist`·`user_flow_theme_picks`에 NFLX 없음 |
| 비즈니스 라이트·다크 고른 대표 | `/flows` 다시 열람 | 「내가 고른 대표」 문구 없음. 「내가 고른 대표 추가」 칸 0. 「관심 종목에 먼저 추가」 링크 없음. 라이트 배경 `rgb(246, 247, 249)`, 다크 `rgb(15, 17, 21)` |
| Y1 일반 라이트 해시 | `/invest?add=PLTR#watchlist` 연 뒤 약 2.2초. 모드 일반, 배경 `rgb(246, 247, 249)` | 「자세히 보기」 펼침. `#watchlist` 화면 안(`scrollY` 3668, `watchTop` 3, viewport 높이 1084) |
| Y1 일반 라이트 위로 스크롤 | 위 화면에서 위로 올린 뒤 기업 검색을 `PLTR`에서 `NFLX`로 바꿈 | 올린 직후 `scrollY` 0, `watchTop` 3670. NFLX 결과(Netflix)가 뜬 뒤 `scrollY` 34, `watchTop` 3637. `#watchlist`로 다시 내려가지 않음 |
| Y1 일반 다크 해시 | 같은 주소를 다크로 다시 연 뒤 약 2.2초. `prefers-color-scheme: dark`, 배경 `rgb(15, 17, 21)` | 「자세히 보기」 펼침. `#watchlist` 화면 안(`scrollY` 3668, `watchTop` 3) |
| Y1 일반 다크 위로 스크롤 | 맨 위로 올린 뒤 기업 검색을 `AAPL`로 바꿈 | 올린 직후 `scrollY` 0, `watchTop` 3670. AAPL 결과(Apple)가 뜬 뒤 `scrollY` 34, `watchTop` 3637. `#watchlist`로 다시 내려가지 않음 |
| Y1 비즈니스 라이트·다크 `/invest` | `/invest?add=PLTR#watchlist` | 모드 비즈니스. 「자세히 보기」 버튼 0. 기업 검색 값 `PLTR`. `#watchlist` 있음. 라이트 배경 `rgb(246, 247, 249)`, 다크 `rgb(15, 17, 21)`. Application error 없음 |
| typecheck (Y1 뒤) | `pnpm typecheck` | 8/8 |

## 정적 검토
| 항목 | 판단 |
|---|---|
| `addThemePick` | `instruments`에 없으면 `code: "NOT_IN_DB"`와 `symbol`을 같이 돌려준다. 다른 오류에는 `code`가 없다 |
| 화면 링크 | `missCode === "NOT_IN_DB"`일 때만 링크. `msg.includes`는 쓰지 않는다 |
| 검색 미리 채움 | `SymbolSearch`는 `add` 쿼리가 있으면 `q`만 채운다. 마운트 시 `watchAdd`를 호출하지 않는다 |
| 스크롤 | `DetailsMore`는 `open`이 바뀐 뒤 `useEffect`에서 `#watchlist`로 `scrollIntoView`. 패널이 커지면 다시 맞추되, 사용자 스크롤·휠·터치 또는 1.5초 뒤 `ResizeObserver`를 끊는다 |

## 검증 못 함
- 일반 다크에서 PLTR로 `NOT_IN_DB`를 다시 만들지 않음. `instruments`에 PLTR이 남아 있어, 다크 경로는 NFLX로 확인
- 일반 다크에서 NFLX 관심 추가와 `/flows` 다시 넣기. 클릭 뒤 검색창만 채운 상태까지 봄
- 비즈니스에는 「내가 고른 대표」 칸이 없어 오류 링크 클릭 경로를 만들 수 없음. 라이트·다크에서 칸과 링크가 없는 것까지 확인
- 주소로 `/invest?add=…#watchlist`를 직접 열지 않음. 일반 라이트 PLTR, 일반 다크 NFLX 모두 링크 클릭. Y1 확인은 같은 해시 주소를 직접 열어 봄
- Y1 뒤 `/flows` 링크 클릭 경로는 다시 하지 않음. 링크 클릭은 Y1 전 기록에 있음
- 휠·터치로 관찰을 끊는 동작은 따로 조작하지 않음. 위로 스크롤한 뒤 검색 결과가 바뀌어도 튀지 않는 것까지 봄

## 교차 검증
- 이전 S2·S4 기록(`2026-12-13-cursor-flows-s2s4.md`)의 「링크 클릭 ❌」를 일반 라이트에서 다시 확인. 클릭 뒤 자세히 보기 펼침과 `#watchlist` 화면 안까지 봄
