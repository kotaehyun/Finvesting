# 2026-12-13 — Cursor (`fix/flows-surging-quality`, dev 머지)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, Next 15 dev, localhost:3000
- 범위: 세 브랜치 dev 머지 전 타입체크·테스트. S2 열 제목. S4 없는 종목 오류 링크와 `/invest#watchlist`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| 머지 전 검사 | `pnpm typecheck`, core·interop test | typecheck 8/8. core 582. interop 18 |
| dev 머지 | `git fetch`, `--no-ff` 세 브랜치, `git push origin dev` | `origin/dev` `c604724`. 기능 브랜치 로컬·원격 삭제 |
| S2 비즈니스 라이트 | `/flows` 배경 `rgb(246, 247, 249)` | 열 「등락(급등 기간 1개월)」. 「급등 1주」 뒤 「등락(급등 기간 1주)」. 스크린샷에서 열 제목 확인 |
| S2 비즈니스 다크 | 배경 `rgb(15, 17, 21)` | 열 「등락(급등 기간 1개월)」 |
| S4 일반 다크 | `/flows`에서 PLTR 검색 후 첫 결과 클릭. DB `instruments`에 PLTR 없음 | 오류 「DB에 없는 종목입니다. 관심·수집 대상에 먼저 넣으세요.」 옆 링크 「관심 종목에 먼저 추가」, href `/invest#watchlist`. `user_flow_theme_picks`에 PLTR 없음 |
| 관심 칸 도착 | `/invest#watchlist` | 일반 라이트·다크: 자세히 보기 펼침, `#watchlist` 「관심 종목 터미널」 보임. 비즈니스 라이트·다크: 같은 id 보임 |

## 정적 검토
| 항목 | 판단 |
|---|---|
| S1 | `flows.ts`가 `hasPeriodQuoteCoverage`와 기간별 가장자리를 쓴다. 이번 세션에서 급등 순위를 다시 대조하지 않음 |

## 검증 못 함
- 머지 후 `/flows`·`/realty`·`/calendar` 화면을 다시 열지 않음
- 일반 라이트에서 PLTR 오류 링크를 다시 만들지 않음
- 오류 옆 링크를 클릭하지 않음. 같은 href를 주소로 열어 관심 칸만 확인
- 비즈니스 다크에서 「급등 1주」 열 제목은 보지 않음

## 교차 검증
- 없음
