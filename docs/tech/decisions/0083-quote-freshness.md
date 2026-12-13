# 0083. 시세 기준일 신선도 표시와 Yahoo 일봉 공백 채우기

- 상태: 채택
- 날짜: 2026-12-11
- 브랜치: `fix/quotes-stale`

## 배경
맥 worker가 2026-11-29 이후 떠 있지 않아 시세가 2주 가까이 멈췄는데, 화면은 기준일만 작게 보여 줘 멈춘 줄 알기 어려웠다. Yahoo 주식은 당일 1건만 저장해 다시 수집해도 공백이 남았고, 당일 날짜를 뉴욕 시간으로 잡아 아시아 장중 가격이 전날로 저장됐다(`docs/logs/2026-12-11-quotes-stale.md`).

## 결정
- core `quoteFreshness(asOf, today)`: 기준일에서 오늘까지 평일(월~금)이 **7일을 넘으면** `status: "stale"`, 기준일이 없으면 `empty`. 공휴일 달력은 쓰지 않는다(연휴엔 늦게 판정될 수 있음).
- 화면: `/flows` 요약 「시세 기준」(없으면 「데이터 없음」)과 홈 머리말(일반·비즈니스)에 stale이면 `.warn` 「시세가 {날짜}에서 멈춰 있어요」. 홈은 보유 종목 최신 시세일, `/flows`는 구성 기업 최신 시세일.
- worker Yahoo: 마지막 저장일과 이번 거래일 사이에 평일이 비면 `chart` 일봉으로 채운다(`quoteBackfillStart`, 최대 90일, 이미 있는 날짜는 건드리지 않음). 일봉·당일 날짜는 거래소 시간대(`exchangeTimezoneName`, 없으면 뉴욕).

## 보완 (리뷰 12-11-2, `fix/quotes-stale-v1`)
- 최신일(max) 하나로 판정하면 업비트만 들어오고 Yahoo가 멈춘 경우를 못 잡는다. 화면 경고는 종목별로 판정한다: core `quoteFreshnessByItem(items, today)` → `{staleCount, oldest, staleIds}`(lastDate 없는 종목은 세지 않음). 문구 「시세가 멈춘 종목 N개(가장 오래된 {날짜})」. 홈은 보유 종목, `/flows`는 구성 기업.
- `/flows` 급등: 기간 시작 뒤 첫 시세와 마지막 시세가 각각 시작일·오늘에서 허용 평일 안에 있을 때만 수익률을 계산한다(`hasPeriodQuoteCoverage`, 12-09-2 S1). 허용은 급등 기간에 맞춘다: **1주 1평일, 1개월 3평일**(core `PERIOD_RETURN_EDGE_BUSINESS_DAYS`, 리뷰 12-13 W1). 아니면 순위에서 빼고 칸 아래 「시세 부족 N곳」.
- `/flows` 대표: 시가총액 기준일이 stale이면 순위에서 뺀다. 칸 아래 문구는 「시가총액 기준일 지남 N곳」(시세가 아니라 시총 기준일이라서, 리뷰 12-13 W2).
- 정비 스크립트(`apps/worker/src/scripts/`, 기본 dry-run): `fix-asia-quote-dates.ts`(예전 뉴욕 날짜로 저장된 아시아 행 UPDATE), `backfill-yahoo-history.ts`(지난 일봉 빈 날짜 INSERT). 같은 종목에 `.KS`·`.KQ`가 둘 다 있으면 `.KS`만 쓴다(`.KQ` 일봉은 종가가 비어 옴). 사용법 `docs/tech/commands.md` 2.3.
- 상시 실행 방법(맥 launchd)은 `docs/tech/commands.md`에 적었고, 설치는 사용자 결정.

## 결과
- worker가 멈췄다 다시 떠도 다음 수집에서 공백이 채워진다. 공휴일에는 평일 공백으로 보여 `chart`를 한 번 더 부를 수 있다(값은 그대로).
- worker 상시 실행 여부는 운영 결정으로 남긴다.
