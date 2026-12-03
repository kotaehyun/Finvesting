# 0074. 일반 모드는 쉬운 표현 계층만 단순화한다

- 상태: 채택
- 날짜: 2026-12-02
- 브랜치: `feat/personal-simple`

## 배경
ADR 0067로 일반·비즈니스 셸을 나눴지만, 일반 모드에도 차트·표·업무 용어가 그대로 남아 첫 화면이 무겁다. 계산·데이터는 그대로 두고 **표현만** 줄이려 한다.

## 결정
1. **메뉴** — 일반 `PERSONAL_NAV`를 홈 / 내 돈 / 세금 / 물어보기 + 「더 보기」(투자·시장·재무제표·기업 숫자·뉴스·오피니언·집). URL은 바꾸지 않는다. `activeNav`는 더 보기 항목도 잡는다.
2. **숫자** — `formatEasyWon`으로 만·억 단위(만 단위 **반올림**, 잔여 있으면 「약」). `null`은 `"—"`(0으로 바꾸지 않음). 정확한 원은 `title`·「자세히 보기」안. 홈 문장·막대는 수입·소비·저축·남은을 모두 쓴다. 결산 도넛은 조각 합이 100%를 넘지 않게 그린다(마이너스 남은 돈은 도넛 밖).
3. **접기** — `DetailsMore`: 일반만 접고, 비즈니스에서 쓰면 항상 펼침. 펼침은 `localStorage`(try/catch).
4. **화면** — 첫 화면 차트 최대 1개, 차트 위 한 문장. 홈·보유·세금·결산·투자·기업 숫자·집. 비즈니스 분기는 건드리지 않는다.
5. **용어** — `apps/web/src/lib/easy-terms.ts` 한곳. 판정·투자 점수·세무 팁 금지(ADR 0040).

## 결과
- core: `format-easy.ts`, `ui-mode.ts` PERSONAL_NAV
- web: `details-more.tsx`, `easy-terms.ts`, 홈·settle·holdings·tax·invest·fundamentals·realty의 `personal` 분기

## 비고
- ADR 0072는 윈도우 부동산 작업용으로 비워 둔다. 비즈니스 고밀도는 ADR 0073.
- 사용자 프롬프트의 `docs/adr/` 경로는 저장소 SSOT인 `docs/tech/decisions/`에 둔다.
