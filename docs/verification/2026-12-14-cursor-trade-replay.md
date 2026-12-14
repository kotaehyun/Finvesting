# 2026-12-14 — Cursor (`feat/trade-replay`)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, Next dev, localhost:3000
- 범위: 트레이드 훈련(차트 복기). 주봉·월봉·지표·설정·프리셋. 브랜치 `feat/trade-replay` (`origin/dev` `5ce8d1e`). ADR 0087.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core 테스트 | `pnpm --filter @finvesting/core test` | 111파일 616 통과. `candles.test.ts` 4, `indicators.test.ts` 5, `practice-settings.test.ts` 2, `trade-replay.test.ts` 11, `ui-mode.test.ts` 12 |
| typecheck | `pnpm typecheck` | 8/8 |
| 마이그레이션 | 적용 뒤 SELECT | `practice_presets` 있음. 화면 프리셋 저장 뒤 `기본`, `is_default` true, 저장 당시 봉 종류 `1M`(월 버튼을 누른 뒤 저장) |
| 주봉 손계산 | BTC-USD `market_quotes` 2026-09-07..13. 시가=첫날 시가 80349.1953, 고가=최댓값 80432.3125, 저가=최솟값 76162.9141, 종가=마지막 종가 76838.1563, 거래량 합 181090760668. `toWeekly(..., "2026-09-14")` | 같은 시가·고가·저가·종가·거래량. `periodStart` `2026-09-07`, `inProgress` false |
| 비즈니스 다크 `/practice` 1440 | `prefers-color-scheme: dark`, 배경 `rgb(15, 17, 21)`, `innerWidth` 1440 | 「투자·기업」에 「차트 복기」. 설정 전체, 지난 세션, 프리셋 「기본 · 기본」. `scrollWidth` 1440. 금지 문구 없음. 이모지 없음 |
| 비즈니스 라이트 `/practice` 1440 | 배경 `rgb(246, 247, 249)`, `innerWidth` 1440 | 설정 전체, 지난 세션. `scrollWidth` 1440. 종목 선택지 96(고르기 포함). 일봉 기본값에서 「시세 부족」 문구가 있음 |
| 비즈니스 세션 | 이전 확인 | 시작 `60개 봉`. 60번 기다린 뒤 `120개 봉`. 결과 「이번 훈련 수익률은 0.0%입니다. 같은 기간 들고 있었으면 -29.8%입니다. 거래 0번, 승률 데이터 없음, 최대 손실 0.0%입니다. 세금 미반영.」 행동 기록 CSV 버튼 2 |
| 블라인드 | 이전 확인 | 진행 중 「종목 숨김 · 시작일 날짜 숨김」, 차트 축 「날짜 숨김」. 끝난 뒤 종목·날짜 공개 |
| 주봉·월봉 | 비즈니스 화면에서 「주」「월」 | 둘 다 고를 수 있는 종목 0. 「시세 부족」 95. `BTC-USD · 비트코인 · 시세 부족` |
| 일반 라이트 `/practice` 1440 | 배경 `rgb(246, 247, 249)` | 「더 보기」에 「차트 복기」. 처음 보이는 설정은 봉 종류·이동평균·시작 금액·블라인드. 「자세히 보기」를 열면 나머지. 「지난 세션」 없음. 차트 1개. 시작 `60개 봉`, 「산다」 뒤 `61개 봉`. 결과 「이번 훈련 수익률은 +0.9%입니다. 같은 기간 들고 있었으면 +0.9%입니다. 거래 1번, 승률 데이터 없음, 최대 손실 0.0%입니다. 세금 미반영.」 `scrollWidth` 1440. 금지 문구 없음 |
| 일반 다크 `/practice` 1440 | 배경 `rgb(15, 17, 21)` | 일반, 봉 종류 일·주·월. 「지난 세션」 없음. `scrollWidth` 1440 |
| 일반 390 | 라이트·다크 | 라이트 `innerWidth` 390, `scrollWidth` 390. 다크 `clientWidth` 390, `scrollWidth` 390. `.pshell-sub` 내부 `scrollWidth` 662 |
| 비즈니스 390 | 라이트·다크, CSS 너비 390 | 라이트·다크 모두 `innerWidth` 390, `scrollWidth` 433. `.bshell-tree` 너비 433. 배경 라이트 `rgb(246, 247, 249)`, 다크 `rgb(15, 17, 21)` |
| 프리셋 저장 | 「프리셋 저장」 | 화면에 「기본 · 기본」·「삭제」 |

## 정적 검토 (실행 없이 코드 읽기)
| 항목 | 판단 |
|---|---|
| 비용 파일 | `commissionRate`·`sellTaxRate` 값 null. 출처 「데이터 없음」, `verifiedBy` 「미검증」 |
| 백필 옵션 | Yahoo·업비트 `DAYS_CAP`은 `DAYS_MAX`가 있으면 최대 3650. 스크립트는 실행하지 않음 |
| 분리 | 세션 테이블은 holdings·trades·transactions와 FK가 없음. 무작위 고르기는 관심·체결·테마 픽 id만 읽음 |
| zod | `packages/core/package.json`에 `zod`. DB·네트워크 의존은 없음 |

## 검증 못 함 / 다음 AI에게
- Yahoo·업비트 백필 스크립트 실행. 기본 설정 주봉·월봉은 저장된 일봉이 짧아 「시세 부족」
- 수수료·세금이 들어간 결과. 원문 대조 전이라 값이 없음
- 비교 기준을 코스피·나스닥으로 바꾼 화면 결과
- 무작위 종목 고르기
- 프리셋 삭제
- 시가가 없는 봉의 종가 체결을 화면에서 따로 확인. core 테스트만
- 이번 확장 뒤 interop·e2e. 1단계 때 interop 18, e2e 4는 통과했음
- 비즈니스 390에서 페이지 `scrollWidth`가 390인지. 이번 측정은 433
- 커밋·push·`dev` 머지. 사용자 지시 전
- 머지 뒤 화면 재확인
- 차트 배우기 2단계. 이번 범위 밖

## 교차 검증
- 1단계 화면 기록(`docs/verification/2026-12-14-cursor-trade-replay.md` 이전 내용)은 이번 확장 화면으로 다시 확인했다. 1단계의 봉 80·20봉 종료는 이번 설정(처음 60 + 끝나는 봉 60)으로 바뀌었다
