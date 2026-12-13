# 시세 수집이 2026-11-27에서 멈춤 (Yahoo·업비트)
- 날짜: 2026-12-11
- 환경: 맥북, Docker `finvesting-db`, worker `tsx`
- 어디서: `/flows` 「급등 기준 2026-11-27」, 홈 「보유 시세 2026-11-29」 (리뷰 `docs/review/2026-12-11-claude.md` U1)
- 증상: `market_quotes` 출처별 마지막 `fetched_at`이 Yahoo 2026-11-29 08:56 UTC, 업비트 2026-11-29 08:49 UTC. 오류 메시지 없음
- 확인한 것:
  - worker에는 실행 기록 테이블이 없고 로그는 콘솔뿐. `ps`에 worker 프로세스 없음, 터미널에도 worker 출력 없음
  - 같은 cron 작업인 FRED·BIS·세계은행·Yahoo 환율도 마지막 수집이 모두 2026-11-29. ECOS·뉴스의 12-10 값은 세션 중 1회 수동 실행분
  - Yahoo 응답 자체는 정상(2026-12-11 `005930.KS` quote·chart 응답 확인)
- 원인:
  1. **worker(cron) 프로세스가 2026-11-29 이후 떠 있지 않았다.** 키 만료·응답 형식 변경이 아니다
  2. Yahoo 주식 수집은 `quote()` 당일 1건만 넣어서, worker가 다시 떠도 멈춘 기간이 비어 남는다(지수만 40일 미만일 때 차트 보충)
  3. 당일 시세 날짜를 모든 종목에 뉴욕 시간으로 잡았다. 한국·일본·홍콩 장중(뉴욕 전날 밤)에 모으면 **오늘 장중 가격이 전날 날짜로 저장되어 전날 종가를 덮었다**(예: 12-11 13:35 KST 삼성전자 177,400원이 12-10으로, 실제 12-10 종가 186,900원)
- 해결:
  - `yahoo.ts` `backfillGap`: 마지막 저장일과 거래일 사이에 평일이 비면 `chart` 일봉으로 채움(core `quoteBackfillStart`, 최대 90일, 거래소 시간대 날짜, 있는 날짜는 안 건드림)
  - 거래일을 `quote.exchangeTimezoneName` 기준으로 계산(없으면 뉴욕)
  - 1회 수집: 업비트 90봉, Yahoo `{"upserted":99,"of":99,"backfilled":778}`. Yahoo 최신 2026-12-10, 업비트 2026-12-11
  - 잘못 저장된 아시아 종목 행(UTC 7시 전 수집·서울 날짜 전날로 저장) 53건을 Yahoo 일봉 값으로 갱신 52건(일회성 스크립트, 삭제 없음). 1건은 `035720.KQ` 식별자가 Yahoo에 없음
  - 화면: 시세 기준일이 7영업일 넘게 지나면 `/flows` 「시세 기준」·홈 머리말에 「시세가 {날짜}에서 멈춰 있어요」(core `quoteFreshness`, status stale)
- 추가(같은 날 17:20 KST 무렵): Docker Desktop이 스스로 꺼져 떠 있던 worker의 수집이 DB 연결 실패로 실패(같은 때 네트워크 ECONNRESET도 섞임). `open -a Docker` → `docker start finvesting-db` 뒤 worker는 재시작 없이 다음 cron부터 정상. worker를 상시 띄워도 DB가 꺼지면 같은 일이 생기니 Docker Desktop 로그인 시 시작도 켜 둔다(`docs/tech/commands.md` launchd 절)
- 재발 방지: worker 상시 실행은 사용자 결정 대기(맥 `pnpm --filter @finvesting/worker start`). 멈춰도 다음 수집에서 공백을 채우고, 화면에 멈춤이 보인다
