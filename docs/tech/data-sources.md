# 데이터 수집 소스

수집기: `apps/worker`. 소스별 어댑터는 `src/sources/*.ts`, 스케줄은 `src/index.ts`.
원칙: **정식 API 우선, 크롤링은 API가 없는 것만.** 뉴스 본문은 저장하지 않는다(저작권).
범위: **국내 + 해외.** 해외주식·코인·환율 판단에는 미국 금리·CPI·달러·VIX가 국내 지표만큼 중요하므로 처음부터 함께 수집한다. `macro_indicators.code`는 국가 접두어로 구분(`US_*`, 접두어 없음 = 한국).

## 현재 구현
| 소스 | 어댑터 | 방식 | 스케줄 | 키 | 저장 테이블 |
|---|---|---|---|---|---|
| 국내 뉴스 RSS — 한국경제(금융)·매일경제·연합뉴스(경제)·한경 부동산 | `rss.ts` | RSS. 저장 뒤 임베딩 없는 글 16건을 `nomic-embed-text`로 채움. 모델이 없으면 수집만 하고 건너뜀 | 15분 | Ollama 임베딩 모델(없으면 skip) | `market_news`. 웹 `/news`·`/realty`. 챗은 질문과 코사인 거리 |
| NAVER API HUB 뉴스 검색 | `naver-news.ts` | `GET /search/v1/news`. 보유·관심과 저장된 KRX 종목의 한글 이름, 회당 최대 40·`display=10`·최신순. 제목·원문 링크·요약 500자. 본문 없음. 키 없으면 skip | 08·12·16·20시 | `NAVER_CLIENT_ID`·`NAVER_CLIENT_SECRET` | `market_news` `source=naver:news` (국내 금융). ADR 0057 |
| 해외 뉴스 RSS — CNBC, MarketWatch, Fed·ECB, CoinDesk, Cointelegraph, FXStreet | `rss.ts` | RSS. 2026-09-14 CoinDesk·Cointelegraph·FXStreet·한경 부동산 GET 확인 | 15분 | 불필요 | `market_news`. `/news`·`/markets` |
| 오피니언 RSS — 한경·연합 오피니언, Seeking Alpha, Project Syndicate, FT Opinion | `rss.ts` | RSS. 2026-09-13 GET 확인. 매경 공식 RSS 목록에 오피니언 없음. 증권사 리포트 공개 RSS 없음 | 15분 | 불필요 | `market_news` (raw.board=opinion). 웹 `/opinions`: 국내 칼럼·애널리스트·해외 오피니언. 애널리스트 열은 SA + 국내 뉴스 제목(목표가·투자의견) |
| 업비트 일봉 | `upbit.ts` | 공개 API. 대상 = 보유·관심 `market=UPBIT` ∪ `UPBIT_TARGETS`(있으면). 최근 90일 일봉 | 5분 | 불필요 | `market_quotes`. 웹 `/invest` 비트코인 칸(원화) |
| 한국은행 ECOS — 원/달러, 기준금리, CPI, 국고채5년, **예금은행 지역별 가계대출 말잔**, **예금은행 가중평균 대출금리** | `ecos.ts` | API. 대출 잔액은 `151Y003` 월. 국고채는 `817Y002` 항목 `010200001` (ADR 0060). 금리는 `121Y006`·`121Y015` 항목 이름 매칭. 시·구 없음 | 09·18시 | `ECOS_API_KEY` | `macro_indicators` (USDKRW, BOK_BASE_RATE, CPI, KTB_5Y, `ECOS_HHLOAN_*`, `ECOS_LOAN_*`) |
| 미국 FRED — 연방기금금리, CPI, 국채 2y/10y, 달러지수, 실업률, VIX | `fred.ts` | API | 07·19시 | `FRED_API_KEY` (무료) | `macro_indicators` (US_*, DXY_BROAD, VIX) |
| Yahoo Finance — 보유·관심 종목 시세 + 세계 지수·비트코인·원자재 + 원환율 + `KRW=X`→USDKRW + 주식·ETF 펀더멘털 | `yahoo.ts` | 비공식 `yahoo-finance2` v3. 대상 = trades∪watchlist ∪ `YAHOO_TARGETS` ∪ `DEFAULT_YAHOO_STOCKS`(카카오 `035720.KS`) ∪ `/statements` 섹터 종목(`statementLookupYahooTickers`) ∪ `core/world-indices`. 세계 지수는 `quote` 당일 + 일봉이 40일 미만이면 `chart` 90일. 모든 종목: 마지막 저장일과 거래일 사이에 평일이 비면 `chart`로 채움(core `quoteBackfillStart`, 최대 90일). 거래일은 `exchangeTimezoneName` 기준(ADR 0083). 환율은 `core/fx-pairs`. USDKRW는 같은 날짜 ECOS가 있으면 덮지 않음. KRX는 `.KS` 실패 시 `.KQ`. 주식·ETF는 `quote` + `quoteSummary`. 지수·상품·코인은 시세만. 429 → `YAHOO_GAP_MS` | 30분 | 불필요 | `market_quotes`, `instrument_fundamentals`, `macro_indicators`. 웹 `/invest`(시총 보드·관심)·`/fundamentals`·`/statements` 시가총액 |
| 금투협 FreeSIS — 투자자예탁금·신용융자 | `kofia.ts` | 메인 HTML (`stat/main.do`) 파싱. 단위 백만원. 위탁매매 미수금은 메인에 없어 저장하지 않음 | 평일 08·18시 | 불필요 | `macro_indicators` (`KOFIA_INVESTOR_DEPOSIT`, `KOFIA_CREDIT`, HTML에 있으면 `KOFIA_MARGIN`). 웹 `/invest` 도넛 |
| 금감원 DART — 한국 상장사 연결 재무제표 + 감사의견 | `dart.ts` | 공식 API. 대상 = trades∪watchlist(KRX/KOSDAQ) ∪ `DART_TARGETS` ∪ `/statements` 국내 섹터(`statementLookupHeldRefs`). 보유·관심이 섹터의 시장보다 우선. 타깃은 `종목코드` 또는 `종목코드:corp_code:이름`. corp가 없으면 `corpCode.xml`에서 찾는다. 목록에 없으면 skip. 손익·재무상태=`fnlttSinglAcnt`(CFS), 현금흐름=`fnlttSinglAcntAll` CF만(`cfo`=`ifrs-full_CashFlowsFromUsedInOperatingActivities`·영업활동현금흐름. 창출액·당기순이익 행은 제외). 계정 매핑 `core/dart-accounts`. 반기·3분기 손익은 `thstrm_add_amount`(누적). 없으면 그 행은 저장하지 않음. `thstrm_amount`는 그 보고서의 3개월이라 쓰지 않음. 재무상태·현금흐름·1분기·연간은 `thstrm_amount`. 기간=`statementCollectYears`×사업/1분기/반기/3분기. 감사=`accnutAdtorNmNdAdtOpinion` 사업보고서만(본문 X). 013·형식 불량·금액 실패는 skip | 매주 월 | `DART_API_KEY` 필수, `DART_TARGETS` 보조 | `financial_statements`, `audit_reports`. 웹 `/statements` |
| 금감원 DART — 기업개황·최대주주·배당·부문 | `company-profile.ts` (`collectDartCompanyProfile`) | 대상은 DART 재무와 동일(보유·env·국내 섹터). `company.json`, `hyslrSttus`, `alotMatter`. 부문매출=`list.json` 사업보고서 접수번호 → `fnlttXbrl` ZIP → 연결·OperatingSegments·Revenue (`core/dart-xbrl-segments`). 금융업(KSIC 64~66, 지주회사 64992 제외)은 부문 Revenue가 없어(이자·수수료수익으로 공시) 보고부문 이름만 저장하고 금액은 null(화면 「—」). 지주회사 64992는 공시 보고부문 멤버·라벨에 은행/Bank가 있을 때만 같은 처리(금융지주 판별, `dartSegmentNamesFallback`). 다른 계정으로 금액을 계산하지 않는다. SinglAcntAll에는 부문 없음. 확정 사업연도 최근 3년. XBRL·부문 없으면 skip | 매주 월 | `DART_API_KEY` | `company_overviews`, `company_year_facts`. `/statements` 오른쪽 |
| Yahoo 종목 검색 | (api `market.searchSymbols`) | `query1.finance.yahoo.com/v1/finance/search`, `newsCount=0`. 저장 없음 | 요청 시 | 불필요 | 웹 `/invest`·`/markets` |
| 차트 복기 일봉 | (api `practice.*`) | 새 수집 없음. `market_quotes`에 이미 있는 일봉만. 주봉·월봉은 그 일봉에서 계산. 봉 수가 처음 보여 줄 봉 + 끝나는 조건보다 적으면 「시세 부족」. 과거가 짧으면 Yahoo·업비트 백필의 `DAYS_MAX`(실행은 사용자) | 요청 시 | 불필요 | 웹 `/practice`. ADR 0087 |
| 차트 배우기 예시 | (api `practice.learn`) | 새 수집 없음. 시·고·저·종이 있는 완료 일봉 30개 이상. 기본은 그런 봉이 가장 많은 종목. 최근 60봉. 없으면 「예시로 쓸 시세가 아직 없어요」 | 요청 시 | 불필요 | 웹 `/practice/learn`. ADR 0088 |
| 세계은행 연간 CPI 상승률 | `worldbank.ts` | 공개 API `FP.CPI.TOTL.ZG`. 키 없음. 최신 연도 결측이면 이전 연도 | 매주 월 08시 | 불필요 | `macro_indicators` `WB_INFL_<ISO2>`. 웹 `/markets` |
| BIS 중앙은행 정책금리 | `bis.ts` | 공개 SDMX `WS_CBPOL` 월. 키 없음. 18개월보다 오래된 시계열은 저장 안 함 | 월·목 08시 | 불필요 | `macro_indicators` `BIS_POL_<ISO2>`. 웹 `/markets` |
| SEC EDGAR — 미국 상장사 10-K/10-Q (XBRL companyfacts) | `edgar.ts` | 공식 API. 대상 = trades∪watchlist(US/NYSE/NASDAQ/AMEX) ∪ `EDGAR_TARGETS` ∪ `/statements` 미국 섹터(`statementLookupHeldRefs`). 보유·관심이 섹터의 시장보다 우선. 타깃은 `티커` 또는 `티커:CIK`. CIK가 없으면 `company_tickers.json`에서 매핑. 목록에 없으면 skip. `SEC_USER_AGENT` 없으면 skip. fy는 `edgarMinFiscalYear`(5년). 손익·현금흐름은 `start`~`end`가 누적인 fact만 (FY 약 12개월, Q1 3, Q2 6, Q3 9). 같은 `end`의 3개월 값은 넣지 않음. 기간이 안 맞는 계정만 빼고, 같은 표의 다른 계정은 유지한다. 재무상태는 `end`가 최신인 fact | 매주 월 | `SEC_USER_AGENT` 필수, `EDGAR_TARGETS` 보조 | `financial_statements` |
| SEC EDGAR — 기업개황·부문 | `company-profile.ts` (`collectEdgarCompanyProfile`) | 대상은 EDGAR 재무와 동일(보유·env·미국 섹터). `submissions/CIK….json` 개황. 부문매출=같은 submissions의 10-K → Archives `*_htm.xml` → 제품축(ProductOrService) 우선·없으면 영업/지역 축 (`core/edgar-xbrl-segments`). companyfacts에는 차원 없음. 주주·배당은 단일 API 없어 비움 | 매주 월 | `SEC_USER_AGENT` | `company_overviews`, `company_year_facts`(segment) |

ECOS 통계코드는 `ecos.ts`의 `SERIES`에 있으며 ECOS 사이트에서 검증 필요(코드가 바뀌기도 함).

## 재무제표·스크리너 사이트별 방침
| 사이트 | 정식 API | 방침 |
|---|---|---|
| **DART** (한국) | 있음(무료) | 재무제표 원천. `dart.ts` |
| **SEC EDGAR** (미국) | 있음(무료) | 재무제표 원천. `edgar.ts` |
| **Yahoo Finance** | 없음(비공식 라이브러리) | 개인 사용은 `yahoo-finance2`. `/fundamentals` **해외** 조회 링크(시세·key-statistics). 국내 종목 조회 링크는 아님 |
| **Finviz** | 무료 API 없음(Elite는 CSV export) | 크롤링 안 함. `/invest`에 맵·스크리너 원문 링크만 (ADR 0009) |
| **TradingView** | 없음 | 크롤링 금지. `/invest`에 공식 임베드(`tradingview-widget.com/embed-widget` iframe. 로더 스크립트는 React에서 contentWindow 오류가 나서 안 씀). 데이터 저장 없음 |
| **Investing.com** | 없음 | 크롤링 안 함(Cloudflare 403). `/invest`에 세계 지수·환율·비트코인·캘린더 링크만 |
| **네이버 증권** | 없음 | 크롤링 안 함. `/fundamentals` **국내** 조회 링크(`stock.naver.com/.../price`). `/invest`에 국내증시·코스피·코스닥 원문 링크 (2026-09-14 GET 200) |
| **카카오페이증권** | 없음 | 크롤링 안 함. `/fundamentals` 국내 조회 보조 링크(홈만. 종목별 URL 없음) |
| **금융투자협회 FreeSIS** | 일별 미수금 API 없음 | 메인 HTML만. `/invest` 예탁금·신용 그래프. 위탁매매 미수금은 칸(ADR 0030) |
| **한국투자증권** | 없음 | HTS 크롤링 금지. `/invest`에 홈 링크만. API 시세는 호출하지 않음 (ADR 0053). 키 발급은 하지 않음 |
| **한국거래소** | 공공데이터(키) | `/invest`에 `open.krx.co.kr` 링크만 |
| **재무제표 해설 서비스** (예: 증권사 리포트, 유튜브 요약) | 없음 | 저장하지 않음. DART/EDGAR 숫자 + 감사의견을 로컬 LLM이 `/statements` 「읽어주기」·챗에서 설명 (`docs/tech/ai.md`) |
| **재무제표를 읽는 사람들** (`drcr.co.kr`) | 없음 | 국내 한정. `/statements` 한국 조회에만 링크. `/fundamentals`·해외 종목에는 없음. 본문·크롤링 금지 |
| **DART 기업개황·회사별 공시·감사보고서 검색, OpenDART 재무정보조회** | 조회 UI | 한국 종목만 (`core/disclosure-links` `filingVenueFor`). 감사의견은 의견 한 줄 + 회계법인 홈·DART 원문 |
| **SEC EDGAR 회사검색·browse-edgar** | 조회 UI | 미국 티커만. `/statements`·`/invest` 검색. `/fundamentals`에는 없음 |

## `/statements` 지역 칸 (`packages/core/src/statement-regions.ts`)
- 한 화면에 지역별 칸. `STATEMENT_REGIONS`: **국내·미국 `active`**, 일본·중국·유럽은 id·시장만 예약(`active: false`, `venue: null`). 공식 출처·워커 준비 후 켠다
- 종목 배정: `statementRegionFor` — `instruments.market` 우선, 없으면 `filingVenueFor`(dart→kr, edgar→us)
- 그리드: `auto-fit`이라 칸이 늘어도 같은 레이아웃
- UI: ERP(`erp wehago`) 셸. 왼쪽: **국내/해외** 탭, 그 아래 **보기·섹터·공시** 폴더(클릭하면 하위가 펼침). 섹터는 로컬에서 추가·이름·숨김·종목 넣기. 가운데: 수집 표·3표. 오른쪽: 기업정보 속성 칸
- 첫 화면(국내 클릭): 보유 종목을 평가액 순으로. 보유 없으면 관심목록, 둘 다 없으면 수집 기업. 검색 횟수 기록은 없어서 인기검색을 만들지 않음
- 보기 「시가총액」: 국내/해외(현재 시장) Yahoo `marketCap` 수집분만 큰 순. 미수집은 순위에 없음. 통화 혼합 없음
- 딥링크: `?q=`·`?area=kr|os`·`?browse=mcap|holdings|…` (`/invest` 시총 보드에서 연결)
- 업종: `STATEMENT_LOOKUP_GROUPS` — 국내·미국 섹터마다 상장 티커·이름. 로컬 `finvesting.statement-sector-prefs`로 숨김·이름·종목·커스텀. 일본·중국·유럽은 칸만
- 해외: 미국 활성, 일본·중국·유럽은 「추가」칸
- 오른쪽: `STATEMENT_SIDE_SLOTS` — 종목·비율·감사·기업개황·사업부문·주주·배당. 수집분 없으면 힌트만(가짜 숫자 없음)
- 수집 기간: `core/statement-collect` — 올해 포함 5년. DART는 FY·Q1·H1·Q3, EDGAR는 10-K/10-Q. 분기 손익·현금흐름은 누적 기준(연초부터). 3개월치와 누적을 섞지 않는다. EDGAR는 기간이 안 맞는 계정만 빼고 같은 표의 다른 계정은 유지한다. `/statements` 기본 연도는 FY 행이 있는 최신 연도. 고르면 그 연도. 같은 연도에서는 FY, 없으면 3분기·반기·1분기(`preferStatementRow`). 재무상태·현금흐름은 손익과 같은 기간만. 그 기간 행이 없으면 빈 칸. FY가 아니면 ROE·ROA를 숨긴다
- 숫자는 공시 표준 항목만. Yahoo 전 종목은 `/invest`

## `/invest` 시가총액 보드
- API `market.mcapBoard`·관심 목록·`watchNews`: 종목마다 `matchNewsForSymbol`(제목만, 본문 없음). 영문 티커·영문 회사명은 저장된 대소문자와 단어 경계. 3글자 이하·숫자 종목코드는 제목에 잡지 않는다. 한글 회사명은 앞이 한글·숫자이거나 뒤에 조사가 아닌 한글이 붙으면 제외. 저장된 `symbols`만으로는 통과시키지 않는다. RSS 저장 시 `symbolsMentionedInTitle`로 같은 규칙을 넣는다. 세 조회 모두 그 배열·제목으로 전체 기간에서 종목당 후보 200건을 고른 뒤 같은 함수로 거른다. 시가총액 보드는 오피니언 소스를 제외한다 (ADR 0052)
- UI: 관심 터미널 위. 「해외 · 수집분」= Yahoo 수집분(주로 미국). 전 세계 공식 순위 아님
- 연계: 뉴스 펼침·원문 링크, `/statements?area=&browse=mcap&q=` 재무·개황

## `/statements` 외부 링크 (`packages/core/src/disclosure-links.ts`)
- 창구는 `filingVenueFor`. 칸별 필터는 `lookupServicesForRegion`
- 한국: 기업개황 `dsae001`, 기업정보 팝업 `SearchCompanyIR_M.html?textCrpNM=`, 회사별 공시 `dsab001`, OpenDART 재무조회 `fnltt/singlindx`, 감사보고서 검색 `dsab007`, 뷰어 `dsaf001?rcpNo=`, 「재무제표를 읽는 사람들」
- 미국: EDGAR `browse-edgar?CIK=`·회사검색, Yahoo `/financials`. drcr 없음
- 일본·중국·유럽: 수집기·공식 링크 없음(추측 출처 금지)
- 회계법인: 삼일(PwC)·삼정(KPMG)·안진(Deloitte)·한영(EY) 홈. 미매칭은 한국공인회계사회 (`kicpa.or.kr`)

## 표준 재무 항목 키 (`financial_statements.items`)
`revenue`, `operating_income`, `net_income`, `eps_diluted`, `total_assets`, `total_liabilities`, `total_equity`, `cfo`. 소스별 계정명 매핑은 각 어댑터의 `ACCOUNT_MAP`/`TAGS`. 새 키를 추가하면 여기와 `data-model.md`에 반영.

## 계획
| 소스 | 방식 | 용도 | 상태 |
|---|---|---|---|
| 한국투자증권 KIS Open API | API (키 필요) | 국내·해외 주식 시세 | **안 씀** (ADR 0053). 키 없음. 발급은 하지 않음. 시세는 Yahoo·업비트 |
| 네이버 뉴스 검색 API | API | 종목별 뉴스 | **구현** (ADR 0057). 0051은 대체. 키는 `NAVER_CLIENT_ID`·`NAVER_CLIENT_SECRET` |
| 경제 캘린더 (예: investing.com / 금통위·FOMC 일정) | 크롤링 | `economic_events` | 미구현 |
| DART corpCode.xml / SEC company_tickers.json | 파일 | 종목코드↔corp_code, 티커↔CIK 자동 매핑. `instrument_identifiers`에 저장 | **구현** (`core/statement-targets.ts`, worker `catalogs.ts`) |
| watchlist·trades 테이블 → 수집 대상 자동화 | 내부 | 보유+관심 종목이 본 대상, env는 보조. 시세는 `quote-targets`, 재무제표는 `statement-targets` | **구현** (ADR 0007). KIS 국내 시세는 미구현 |
| Finviz 스크리너 (개인용) | 라이브러리/크롤링 | 스크리너 조건 결과 → 관심 종목 후보 | 미구현 |
| TradingView 위젯 | 임베드 | `/invest` 지수 차트·히트맵. `/markets` 거래량·크립토·외환 히트맵·기술분석 | **구현** (ADR 0009·0011·0012) |
| 한국 부동산 실거래·임대료 | 공공데이터 API (키) | `/realty` 유형별 건수·임대료 | 미구현 (아파트·오피스텔·다가구·연립·상가·빌딩·토지 칸만). 포털 매물 호수 크롤링 없음 (ADR 0017·0018) |
| KB·부동산원 주택가격지수 | ECOS KB `901Y062`·`901Y063` + 부동산원 `901Y149`·`150`·`151`(아파트×광역, 2026.06=100. 옛 `901Y113`~`115`는 2026-01에서 끝남, 2026-12-10 확인) | `/realty` 집값·전세·월세 추이(권역·시도 순위·그래프) | **구현** (ADR 0072). 시·구 없음. 월세는 부동산원 월세통합지수 |
| 수도권 규제지역·대출 위험 | 정책브리핑·금융위 보도 요약 (`core/realty-ref`) | `/realty` 마인드맵 | **구현** (ADR 0014). 스크래핑 없음. 지정은 고시로 바뀜 |
| 전국 시·구 도면 | 통계청 2018 시군구 (`korea-plan.json`, MapLibre 3D 타일 없음) | `/realty` 도면 | **구현** (ADR 0015·0016·0018). 동탄구 면 없음(원). 높이는 시도 대출 비율. 규제 색은 수도권 |
| 예금은행 시도 가계대출 | ECOS `151Y003` 말잔(십억원) | `/realty` 도면에서 고른 광역시도의 연말 말잔이 그 자리에서 빌딩으로 올라옴. 꼭대기는 17개 시도 중 최대 말잔 대비 | **구현** (ADR 0016·0017·0018·0061). 시·구 숫자 없음. 점이 없으면 바닥만. 가계신용/GDP 아님 |
| 예금은행 대출 금리 | 한은 가중평균 보도 + ECOS `121Y006`·`121Y015` 이름 매칭, COFIX 공시. 시장 칸은 국고채 5년 `817Y002`/`010200001` | `/realty` 금리 표 | **구현** (ADR 0025·0060). 은행 상품금리 스크래핑 없음. 8월 가중평균은 9/30 공표 |
| 전월세 점유·거래 비중 | 주거실태조사 2024(통계보고서 표 4, 특성가구 연구보고서 표 Ⅱ-6·Ⅱ-7, 보도자료) + 국토부 2026-07 주택통계 | `/realty` 전월세 칸·도면 아래 | **구현** (ADR 0026). 점유와 거래 건수는 분리. 임차는 전세+월세. 성별·연령은 전국. 직업별 점유와 광역시·도 무상은 없음 |
| 카드 연체·리볼빙 | 금감원 여전사 실적 + 여신금융협회 9개사 잔액 | `/realty` 상환 칸 | **구현** (ADR 0026). 리볼빙=결제성 이월. 스크래핑 없음 |
| 인구·출산·인구감소 | 국가데이터처 출생·국내이동 확정 공표, 행안부 인구감소지역 고시 | `/realty` 표·목록. 도면은 수도권 안 비중(표 5), 지방끼리 3대 전입·전출(표 5), 지방↔수도권 천 명(표 12). 아래 막대는 연령·성별·사유 | **구현** (ADR 0019). 3대 밖에 있는 지방 이동은 없음 |
| 고위공직자 재산·주택 방향 | 인사혁신처 보도 + 관보. 공직윤리시스템 링크 | `/realty` 집계·광역단체장 소재 표 | **구현** (ADR 0019). 스크래핑 없음. 사적 자산가 명단 없음 |
| 종부세·양도세 지역 집계 | 기재부 고지(KDI) + TASIS·data.go.kr 링크 | `/realty` 고가주택 세금 방향 | **구현** (ADR 0020). 개인 조회·스크래핑 없음. 수도권 3곳만 인원. 양도세는 칸 |
| 공실·빈집·PIR·지니 | 부동산원 임대동향, 주택총조사, 주거실태조사, 가계금융복지조사 | `/realty` 시도 표 | **구현** (ADR 0021·0023). 공실은 자가·무상 제외. 급매·유찰은 칸 |
| 상환·경매·임대업·상권 | 한은 금안보, 대법원 경매신청, 금융위 RTI, 부동산원 수익률 | `/realty` 상환·빌딩 섹션 | **구현** (ADR 0023·0027). 영끌=고위험 청년 비중. 상권 매출·유찰 월별은 칸. 스크래핑 없음 |
| 개인회생·파산 원인 | 법원통계월보 신청 + 서울회생법원 파탄원인(중복응답) | `/realty` 상환 칸 | **구현** (ADR 0027). 주담대 전용 비중·면책률은 칸 |
| 금투협 증시자금 | FreeSIS 메인 HTML (백만원) | `/invest` 도넛·막대 | **구현** (ADR 0030). 예탁금·신용은 메인. 위탁매매 미수금 일별은 칸 |
| 법인 명의 주택 | 종부세 법인 집계 + 부동산원 거래주체별 링크 | `/realty` 창구 표 | **구현** (ADR 0021). 4급 등록·연예인 실명 없음 |
| 고액 자산 비중·이동 채널 | 가계금융복지조사, 상속·증여세(e-나라지표), 금감원 신탁업, 종부세 유형 | `/realty` 비중·채널 표 | **구현** (ADR 0024). 실명·등기 조회 없음. 거래원인·DART는 칸. 부동산신탁≠명의신탁 |
| 부동산 주장 vs 공식 | `core/realty-claims` + 한경 부동산 제목 키워드 | `/realty` 카드·숫자 칩 | **구현** (ADR 0019·0022). 유튜브 본문 저장 금지 |
| 혼인·출산 연령 코호트 | 총조사 연령대, 혼인·출생 공표, 주거실태조사 청년·신혼 | `/realty` 떠도는 말 칸 위 막대 | **구현** (ADR 0022). 매입 연령·연령별 소비는 칸. 등기광장 스크래핑 없음 |
| KRX 투자자별 거래실적 | 공공데이터·정보데이터시스템 | `/markets` 수급 숫자 | 미구현 (원문 링크) |
| ECB SDW, BOJ, 중국 인민은행 | API·크롤링 | 유로·엔·위안 금리·환율 | 미구현 |
| 국제 원자재 (금·은·구리·WTI·브렌트) | Yahoo 선물 | `/invest` 원자재 칸 | **구현** (ADR 0012). 두바이유 Yahoo 없음 |
| 글로벌 경제 캘린더 (FOMC, ECB, CPI 발표, 실적) | 크롤링 | `economic_events` | 미구현 |
| 은행·카드·증권 거래내역 | 파일 업로드. 계좌 API는 호출하지 않음 (ADR 0068) | `transactions`, `trades` | 통장 공통 파일은 연결됨 (`interop.md`). 카드·증권 파일, 오픈뱅킹·마이데이터는 없음 |

## 어댑터 추가 방법
1. `src/sources/<name>.ts`에 `export async function collect<Name>()` 작성, `onConflictDoNothing/Update`로 멱등하게
2. `src/index.ts`의 `jobs`에 스케줄 추가, `run-once.ts`에도 추가
3. 이 문서 표 갱신

## 크롤링 주의
- robots.txt 확인, 요청 간격 두기, User-Agent 명시
- 이용약관상 금지된 사이트(증권사 HTS 데이터 등)는 크롤링하지 않음
- 저장은 제목·링크·요약·발행시각·수치까지만
