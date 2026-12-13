# 2026-12-13 — Cursor (`fix/realty-personal-v2`)
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, Next 15 dev, localhost:3000
- 범위: 리뷰 12-13-2 프롬프트 2번 X1·X5·X6. 일반 `/realty` MutationObserver 삭제, 요약 문장, 자세히 4묶음. 비즈니스 화면 대조. 사용자 지시로 커밋·push·`dev` 머지

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core 테스트 | `pnpm --filter @finvesting/core test` | 106파일 588 통과. `easy-sentences.test.ts` 8개 |
| typecheck | `pnpm typecheck` | 8/8 통과 |
| MutationObserver | `realty/page.tsx` 검색 | 없음 |
| 일반·라이트 `/realty` 1440 | 모드 전환 후 `/realty`. 라이트 배경 `rgb(246, 247, 249)`. 뷰포트 1440 | 제목 「집」. 요약 「서울 아파트값은 지난달보다 0.5% 올랐어요, 전세는 0.7% 올랐어요」. 카드 103.6 / 103.8 / 1,031조. 차트. KPI·탭 없음. 묶음 대출·연체 / 집 관련 세금 / 월세·전세 / 빈집·상가 공실. 「더 보기」 4개 |
| 일반 요약 | 화면 문장과 `realtySummarySentence` | 지수 값·「예금은행」 없음. 기준금리 구절은 라이브 `delta`가 null이라 생략됨. 화면 금리 3.25%는 요약에 넣지 않음 |
| 일반 이모지 | 네 「더 보기」를 연 뒤 `.realty-personal` 글자 `\p{Extended_Pictographic}` | 0개. 3D 지도·공직자·팩트체크 문구 없음 |
| 일반 「숫자를 만들지 않습니다」 | 일반 본문 검색 | 없음 |
| 일반·다크 `/realty` 1440 | `prefers-color-scheme: dark`, 배경 `rgb(15, 17, 21)` | 같은 요약·묶음. 다크 |
| 일반·라이트·다크 390 | `clientWidth` 390. 카드 한 줄. 표는 `.table-wrap` 안 가로 스크롤. 페이지 `scrollWidth` 390 | 라이트·다크 모두 열림 |
| 비즈니스·라이트 `/realty` 1440 | 모드 전환 후 `/realty`. 스크린샷 | 제목 「🏢 부동산 시장 & 가계부채 인텔리전스」. KPI·탭·이모지·「매매」 유지. 「전체 보기」에서 3D 지도·공직자·팩트체크 유지 |
| 비즈니스·다크 `/realty` 1440 | 다크 배경 확인 후 스크린샷 | KPI·탭·이모지 제목 유지 |
| 비즈니스·라이트·다크 390 | `clientWidth` 390. KPI·탭·제목 확인 | 비즈니스 셸 유지 |

화면 숫자는 그 시각 저장 응답이다. 요약의 0.5%·0.7%는 서울 매매·전세 전월비다.

## 정적 검토 (실행 없이 코드 읽기)
| 항목 | 판단 |
|---|---|
| 기준금리 구절 | 라이브 행 `delta`가 없으면 방향을 만들지 않고 구절을 뺀다 |
| 묶음 문장 | `REALTY_HH_NPL`, `REALTY_NTS_CGT.housingPeople`, 전세 전월비, `REALTY_LEASE_TRADE.aptYtd`, `REALTY_EMPTY.kr2025`, `REALTY_KR_VACANCY.midShop` |

## 검증 못 함 / 다음 AI에게
- DB 끊김에서 「저장된 값을 불러오지 못했어요」 화면은 이번 실데이터에서 보지 못함
- 전월비 0·하락 요약은 테스트만. 화면 실데이터는 상승
- 머지 뒤 `/realty` 화면 재확인은 이 기록 작성 시점에 하지 않음

## 교차 검증
- 없음
