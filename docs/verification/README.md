# verification — AI 모델별 검증 기록

**어떤 AI(모델/도구)가, 무엇을, 어떤 방법으로 검증했고, 결과가 무엇이었는지**를 남긴다.
목적: 다음 AI가 "이미 검증된 것"과 "아직 아무도 확인 안 한 것"을 구분해 같은 검증을 반복하거나, 검증 안 된 것을 검증됐다고 믿는 일을 막는다.

`review/`(코드 리뷰 = 문제 찾기)와 다르다. 여기는 **확인 행위 자체**의 기록이다 — 타입체크 통과, 테스트 통과, API 응답 확인, 실행 성공 같은 것.

## 규칙
- 세션마다 파일 하나: `YYYY-MM-DD-<모델>.md` (같은 날 같은 모델이면 `-2`)
- **실제로 실행해서 본 것만** "검증됨"으로 적는다. 코드를 읽고 "맞아 보인다"는 "정적 검토"로 구분한다.
- 검증 환경(맥/윈도우/VM, Node 버전)을 반드시 적는다 — 환경이 다르면 결과가 다를 수 있다.
- 검증 **못 한 것**도 적는다. 다음 AI가 이어받을 목록이 된다.
- 다른 AI의 검증 결과를 재확인했으면 그 사실도 적는다 (교차 검증).
- 통계·수치 칸: 공식 출처를 대조한 것만 ✅. 출처 없이 비운 칸은 ⏸이며 ✅로 올리지 않는다.

## 형식
```
# YYYY-MM-DD — <모델/도구 이름>
- 환경: (맥북/윈도우/클라우드 VM, Node·pnpm 버전, 실행 가능 여부)
- 범위: 무엇을 검증하려 했는가

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |

## 정적 검토 (실행 없이 코드 읽기)
| 항목 | 판단 |

## 검증 못 함 / 다음 AI에게
- ...

## 교차 검증
- (다른 AI의 어떤 결과를 재확인했는지)
```

## 검증 현황 요약 (최신 상태 — 항목이 바뀌면 갱신)
✅ 실행 확인 · ⏸ 키/대상 없어 보류(코드 경로는 skip까지 확인) · ❌ 아무도 실행 안 함 · ⚠️ 실행했으나 실패
| 항목 | 상태 | 마지막 검증 | 누가 |
|---|---|---|---|
| 차트 배우기 (`feat/chart-learn`, ADR 0088) | ✅ typecheck 8/8·core 633. 비즈니스 다크 레슨 1–9. 레슨 6 두 점 선·기계 선 토글·새로고침 뒤 선 없음. 거래량 막대 오른 날 `--tone-up`·내린 날 `--tone-down`. 오름 예시선 `--tone-up`·내림 예시선 `--tone-down`·직접 그은 선 `--tone-warn`. `/practice` 진행 중 두 점 선, 「그린 선 지우기」, 다시 고른 뒤 선 없음. 일반·비즈니스 × 라이트·다크. 390 일반 레슨 3·6·`/practice` 선, 비즈니스 레슨 3·6·`/practice` 선. 예시 없음 화면 ❌. 개인 레슨 2–9 캡처 ❌. 비즈니스 390 레슨 6 그리기 ❌. 390 `/practice` 선 긋기 `scrollWidth` ❌. 개인 레슨 6 이번 재확인 ❌. 머지 전 `pnpm check`: typecheck 8/8·core 633·interop 18·e2e 4. 커밋 ✅. push·머지 ✅. 머지 후 화면 ❌ | 2026-12-14 | Cursor |
| dev 머지 `feat/chart-learn` | ✅ 머지 전 `pnpm check`: typecheck 8/8·core 633·interop 18·e2e 4. 커밋 `f323a0d`. `origin/dev` `03bdb1a`. 머지 후 화면 재확인 ❌ | 2026-12-14 | Cursor |
| 트레이드 훈련(복기)·주봉·설정 (`feat/trade-replay`, ADR 0087) | ✅ typecheck 8/8. 화면 정리 뒤 core 616·typecheck 8/8. 금액 표시 뒤 typecheck 8/8. 시작 금액 `10,000,000`, 종목 뒤 KRW 「원」·BTC-USD `USD`. 입력 `2500000`은 `2,500,000`. 일반 다크 체결 `105,404,000원`. 비즈니스 라이트 행동 표 체결 `105,217,000원`. 일반 라이트 BTC-USD `B` 뒤 평단 `78,332.5547 USD`. 일반·비즈니스 × 라이트·다크 시작 금액. 390 네 조합 시작 금액 `scrollWidth` 390. 이전: 시작 칸 앞, 규칙 칩, 진행 상태줄. 일반 다크 `B`·`S`·스페이스. 트레이드 키 `D`·`W`·`M`. BTC-USD 2026-09-07 주봉 손계산과 `toWeekly` 일치. 기본 주봉·월봉 「시세 부족」. 한글 입력기 ❌. R 다시 고르기 ❌. BTC-USD 다크·비즈니스 세션 금액 ❌. 블라인드 진행 상태줄 ❌. 끝난 세션 결과 금액 ❌. Yahoo·업비트 백필 ❌. 수수료·세금 반영 결과 ❌. 머지 후 화면 ❌ | 2026-12-14 | Cursor |
| dev 머지 `feat/trade-replay` | ✅ 머지 전 `pnpm check`: typecheck 8/8·core 616·interop 18·e2e 4. 커밋 `b200021`. `origin/dev` `cd59093`. 머지 후 화면 재확인 ❌ | 2026-12-14 | Cursor |
| 사업부문 「건설」 전체 일치 (`fix/infra-segment-construction`, ADR 0086) | ✅ core 593·typecheck 8/8·e2e 4. DB하이텍 2025 부문 「건설공사」. 일반·비즈니스 × 라이트·다크 `/flows`에서 DB하이텍은 반도체 업종 근거만. 「건설공사」 없음. 부문 이름 「건설」 저장 행 ❌. 390 ❌. 머지 후 화면 재확인 ❌ | 2026-12-14 | Cursor |
| e2e 스모크·구성 기업 밖 고른 종목 (`chore/e2e-smoke`) | ✅ `pnpm check` typecheck 8/8·core 592·interop 18·e2e 4. 일반·비즈니스 × 라이트·다크 `/flows`. 비즈니스 라이트·다크 AAPL 추가·삭제. 줄 「구성 기업 밖에서 고른 종목 1개: Palantir Technologies Inc. PLTR」. 일반 390 `scrollWidth` 390. 비즈니스 390 `scrollWidth` 531(`.bshell-tree`). 「내가 고름」 데이터 행 ❌. 머지 `77e3008` | 2026-12-14 | Cursor |
| `/realty` 일반 모드 v2 (리뷰 12-13-2 X1·X5·X6, `fix/realty-personal-v2`) | ✅ typecheck 8/8·core 588. MutationObserver 없음. 일반 라이트·다크 × 1440·390. 요약 전월비·4묶음·이모지 0. 비즈니스 KPI·탭·이모지 유지. DB 끊김 문구 화면 ❌. 머지 후 화면 재확인 ❌ | 2026-12-13 | Cursor |
| `pnpm install` | ✅ | 2026-09-02 | Cursor |
| dev 머지 `feat/flows-business-picks` | ✅ 머지 전 typecheck 8/8·core 582·interop 18. `origin/dev` `3753a4e`. 머지 후 화면 재확인 ❌ | 2026-12-13 | Cursor |
| 비즈니스 `/flows` 내가 고른 대표 (리뷰 12-13 Y2, `feat/flows-business-picks`) | ✅ typecheck 8/8. 일반·비즈니스 × 라이트·다크 `/flows`. 비즈니스 테마 줄 추가 칸 9·테마 추가 2·반도체 PLTR·「내가 고름」 열. 일반 카드 9·반도체 PLTR. 비즈니스 라이트 검색 `005930` 결과 표시. 추가·삭제 클릭 ❌. 「내가 고름」 데이터 행 ❌(현재 픽 PLTR은 구성 기업 표에 없음). 390px ❌ | 2026-12-13 | Cursor |
| 급등 표 기간 열·없는 종목 관심 링크 (리뷰 12-09 S2·S4, `fix/flows-surging-quality`) | ✅ typecheck 8/8. 일반 라이트 PLTR 오류 링크 클릭 → 검색창 PLTR·관심 추가·다시 넣기. 일반 다크 NFLX `NOT_IN_DB` 링크 클릭 → 접힌 자세히 보기 펼침·검색창 NFLX·`#watchlist` 화면 안·자동 추가 없음. 비즈니스 라이트·다크 `/flows`에 고른 대표 칸·관심 링크 없음. Y1: 일반 라이트·다크 `/invest?add=PLTR#watchlist`에서 `#watchlist` 화면 안, 위로 스크롤 뒤 검색 결과가 바뀌어도 튀지 않음. 비즈니스 라이트·다크 `/invest` 검색창 PLTR. 다크 NFLX 관심 추가·다시 넣기 ❌. PLTR로 다크 오류 재현 ❌. Y1 뒤 링크 클릭 재확인 ❌ | 2026-12-13 | Cursor |
| dev 머지 `fix/flows-surging-quality` | ✅ 머지 전 typecheck 8/8·core 582·interop 18. `origin/dev` `b855c00`. 머지 후 화면 재확인 ❌ | 2026-12-13 | Cursor |
| dev 머지 `fix/quotes-stale-v1`·`chore/yearend-2026-data`·`feat/realty-personal-tidy` | ✅ 머지 전 typecheck 8/8·core 582·interop 18. `origin/dev` `c604724`. 머지 후 화면 재확인 ❌ | 2026-12-13 | Cursor |
| 급등 기간별 시세 허용·대표 문구 (리뷰 12-13 W1·W2, `fix/quotes-stale-v1`) | ✅ core 경계 테스트·typecheck·core 580/interop 18·`/flows` 1개월 4조합·1주 비즈 라이트·다크(`f3612aa`). 「기준일 지남」 문구 화면 표시 ❌(실데이터 최신)·일반 1주 ❌ | 2026-12-13 | Cursor |
| `/realty` 일반 모드 정리 (`feat/realty-personal-tidy`) | ✅ typecheck 8/8·일반·비즈니스 × 라이트·다크 `/realty`. 일반 요약·카드 3·차트 1·묶음 4·본문 720px·이모지 없음. 비즈니스 KPI·탭 유지. 390px ❌·12-09 원문 프롬프트 ❌ | 2026-12-13 | Cursor |
| 2026 귀속 연말정산 데이터·2027 간소화·요율 (`chore/yearend-2026-data`) | ✅ 조문·고시 대조표, typecheck, core 582, `/calendar` 2027-01·급여 2027-01 4조합. 책자 PDF·2027 건보 시행령 본문·보육수당 계산 반영 ❌ | 2026-12-13 | Cursor |
| 종목별 시세 멈춤·급등 시작/끝 조건 (`fix/quotes-stale-v1`) | ✅ core 테스트(업비트만 최신·Yahoo 멈춤 재현)·typecheck·core 576/interop 18·Yahoo 지난 일봉 4,968봉 INSERT·`/flows`·홈 4조합(정상 상태). 경고·「시세 부족」 화면 표시 ❌(실데이터 모두 최신)·아시아 날짜 정정 `APPLY` ❌(사용자)·launchd ❌ | 2026-12-11 | Cursor |
| 시세 멈춤·stale 표시 (`fix/quotes-stale`) | ✅ 원인 worker 미기동·Yahoo 공백 채우기 778봉·아시아 날짜 52건 정정·`/flows`·홈 stale/정상 8화면. worker 상시 실행 ❌ | 2026-12-11 | Cursor |
| `/flows` 구성 기업 맥 DB (`fix/flows-ksic-source`) | ✅ 개황 85곳 실측·EDGAR SIC 2834→전력 오매칭 수정·API 전력 0·tsc·themes 19. 삼성전자 264·금융지주 64992 판단 ❌·기사 11-29 이후 수집 ❌ | 2026-12-10 | Cursor |
| 리뷰 12-10 R1~R6 (`fix/realty-prices-asof` 맥에서 새로) | ✅ ECOS 옛 표 901Y113~115 END 202601 확인 → 901Y149~151(2026.06=100, END 202610) 교체·수집 1965·typecheck·core 547/interop 18·4조합 `/realty` 배지·곡선·useId DOM·집값 블록 CSS·축 자릿수·390px(`2dcc785`). 「광역 표는 …까지」 문구 ❌(맥 dev에 없음)·윈도우 브랜치 대조 ❌. dev `02ad046` | 2026-12-10 | Cursor |
| `/flows` UI 다듬기 (`feat/flows-ui-polish`) | ✅ web tsc·일반×라이트·비즈×다크 DOM. 라이트비즈·다크일반 별도샷 ❌ | 2026-12-08 | Cursor |
| 12-09 리뷰 H1~H7 (`feat/flows-ui-polish`) | ✅ typecheck·core/interop test. H2 DB 0행·화면4모드 ❌(윈도우 수집 없음) | 2026-12-09 | Cursor |
| 12-09 급등·대표·myPicks (`feat/flows-ui-polish`) | ✅ typecheck·core 541·0013 migrate. 화면 실측 ❌(윈도우 수집 없음) | 2026-12-09 | Cursor |
| `/flows` 돈의 흐름 1차 (ADR 0081) | ✅ typecheck·core531/interop18·4모드·플래그 off 메뉴·API·챗(on: flows 인용 / off: 블록 없음). 구성기업 데이터 ❌. `dev` `2cc1086` | 2026-12-08 | Cursor |
| `/goals` 모으기·갚기 (N5, ADR 0080) | ✅ goals/ui-mode 테스트·tsc·4조합 DOM(막대·카드 색). 대출 계좌 있는 데이터 ❌ | 2026-12-08 | Cursor |
| 리뷰 12-08 오후 Q·G (`fix/review-1208-pm`) | ✅ typecheck·core524·데모 대출2 ETA 분리·`/goals`·`/accounting` 4조합·이름불일치 경고. Q1 SQL 실행 ❌ | 2026-12-08 | Cursor |
| 리뷰 12-08 Y·Z (`fix/review-1208`) | ✅ typecheck·core521/interop18·askStream 첫글자 4문항+Y2·`/accounting` 4조합 패널. Z1 SQL 실행·없는코드 경고 실행 ❌(DB 0행) | 2026-12-08 | Cursor |
| 챗 속도 (`feat/chat-speed`, ADR 0079) | ✅ 4문항 5~21초(이전 64~88)·CHAT_TIMING. 스트림 첫 글자 ✅([review-yz](./2026-12-08-cursor-review-yz.md)) | 2026-12-08 | Cursor |
| AI 비서 개선 (`feat/ai-assistant-improve`, ADR 0078) | ✅ typecheck·core 506/interop 18·`chat.ask` 4문항·삼성전자 뉴스 키워드. 스트림 첫 글자 ✅([review-yz](./2026-12-08-cursor-review-yz.md)) | 2026-12-08 | Cursor |
| 리뷰 12-07 N·S (`fix/net-worth-history`) | ✅ typecheck·core 498/interop 18·홈=차트 마지막 점(차이 0)·4모드 홈 차트 DOM·`/settle` 연간 제목. 시세 없는 달 실제 데이터 ❌ | 2026-12-07 | Cursor |
| 리뷰 12-07 K (`feat/realty-prices` 로컬) | ✅ typecheck·core 502/interop 18·KB 기준시점 2026.01(ECOS)·4모드 `/realty` 데이터 있는 화면(ECOS 수집 후)·차트 색 변수 | 2026-12-07 | Cursor |
| 리뷰 12-06 W·X (`fix/review-1206` → dev `edaa488`) | ✅ typecheck·core 494/interop 18·4모드 `/accounting` DOM·계산 색·390px·내보내기 경고·보유 CSV·새 0011 migrate. 스크린샷·불일치 E2E ❌ | 2026-12-06 | Cursor |
| 리뷰 V1~V5 (`fix/review-1204` → `fix/review-1206` 재적용, dev `edaa488`) | ✅ data-table vitest·web/db tsc·`0011_fetched_at_indexes` migrate(예전 손으로 쓴 0011). 보유 CSV 12-06 ✅. 브라우저 홈·타임라인 빈화면 ❌ | 2026-12-04 | Cursor |
| 내 보유 봉차트 (`feat/holdings-candle-chart`, ADR 0075) | ✅ vitest·tsc·일반×다크 BTC 일봉/주봉·TV·업비트 liveMarks 평가연동. 비즈·미장 틱 ❌ | 2026-12-03 | Cursor |
| 일반 쉬운 화면 (`feat/personal-simple`, ADR 0074) | ✅ tsc·core·P1~P9. 4모드 settle/holdings/statements/tax 대조. P10 ✅(`chore/p10-dedupe-forms`) | 2026-12-03 | Cursor |
| P10 체결·삼각 복제 정리 | ✅ tsc·폼 추출·triangleForChart. 브라우저 재클릭 ❌ | 2026-12-03 | Cursor |
| Claude-2 높음 C1·D1·D2·B1 | ✅ api·web tsc. live-marks timeout·timeline kstMonth·moneyIn/Out/diff·DataTable 입력 스킵. 브라우저 4모드 ❌ | 2026-12-03 | Cursor |
| Claude-2 2단계(B3·B4·C2~C7·D3·E1) | ✅ core vitest 20·tsc. B2·C4·브라우저·TV 실측 ❌ | 2026-12-03 | Cursor |
| Claude-2 B2·C4 | ✅ api·web tsc. collectStatus·liveMarks 가격만. 브라우저 ❌ | 2026-12-03 | Cursor |
| `/accounting` 비용계정 매핑 (`feat/expense-account-map`, ADR 0077) | ✅ vitest21·tsc·migrate. 일반 메뉴 비용전표 없음·패널 기본 닫힘. 더존 코드표·접대 코드·AI 추가 완주 ❌ | 2026-12-04 | Cursor |
| `/erp` 업무 책상 본문 칩 (`feat/erp-desk-menu-chips`) | ✅ web tsc·비즈×라이트·다크·일반: `.erp-menu` 0·칩 클릭(부가세·용역수입)·「나가기」 없음. 좁은 화면·법인 전 슬롯 ❌ | 2026-12-03 | Cursor |
| Claude-2 머지분 4모드 실측 | ✅ 일반·비즈×라이트·다크 `/`·timeline·settle·holdings. TV UPBIT:BTCKRW·상태줄 시각·필터 jnj. 좁은 화면·Cmd+K 키합성 ❌ | 2026-12-03 | Cursor |
| 일반 결산 요약 식 (`.settle-formula`) | ✅ 일반×라이트·다크 타일·연산자. 비즈·좁은 화면 ❌ | 2026-12-03 | Cursor |
| 비즈니스 고밀도 (`feat/business-pro-density`, ADR 0073) | ✅ tsc·data-table·4모드 settle/holdings/tax·Cmd+K·상태줄. statements 전기표는 `raw` 미조회로 ✅(삼성) | 2026-12-03 | Cursor |
| 리뷰 R1·R3·R4·R5 (`fix/settle-flow-and-articles`) | ✅ core·tsc·/settle·/tax 조문·/calendar 주말·해당자·간소화 1월·R6 연간조회. 2025 귀속배너·R2·UI기본기 ❌ | 2026-12-02 | Cursor |
| 다가오는 돈 달력 (N3) | ✅ core·브라우저 일반·비즈×라이트·다크(5월 그리드·31일 필터). R5 주말·해당자 재확인 ✅. 연말정산일정·반복후보 ❌ | 2026-12-02 | Cursor |
| 결산 `/settle` (N1+N2) | ✅ R3/R4 반영·보존 테스트·연간 합·개발문구 제거. 원장 있는 달·좁은 화면 ❌ | 2026-12-02 | Cursor |
| 연말정산 바꿔 보면 (N4) | ✅ R1 조문 소득세법·한도 JSON. 사용자 verifiedBy·2025 배너 UI ❌ | 2026-12-02 | Cursor |
| 비즈니스 화면 안 메뉴 (B1) | ✅ 비즈니스×라이트·다크: profile 13칸·erp·tax 탭·fund 83·statements 국내/해외·accounting 칩 클릭. 일반 profile은 카드형(erp-menu 0). 좁은 화면·엑셀 ❌ | 2026-11-29 | Cursor |
| B5 계좌·보유 ERP·연도 목록 | ✅ 맥: 비즈 accounts/holdings ERP×라이트·다크·일반 카드형. 윈도우(2026-11-30): 비즈 ERP·tax 연도 2026·2025 확인. 다크·좁은 화면 ❌ | 2026-11-30 | Cursor |
| `/statements` 일반 내비 | ✅ 맥 headless + 윈도우: 국내 on 칩만 강조·해외/`folder` 투명(전부 파란 채움 아님). migrate 후 company_overviews 오류 해소 | 2026-11-30 | Cursor |
| FRED setup 문서 (M7) | ✅ `setup.md`에 FRED·경로·SESSION·ECOS·DART·NAVER·SEC. stash@{0} 삭제. 키 발급은 문서만 | 2026-11-29 | Cursor |
| worker `run:once` (키 있음) | ✅ rss·naver·ecos·fred·yahoo·dart·edgar·profile·worldbank·bis. kofia skip(parse empty). 화면 재확인 ❌ | 2026-11-29 | Cursor |
| `/statements` 재무제표 화면 | ✅ 다크 비즈니스. 왼쪽 메뉴·국내 카카오·해외 Apple 제표. 라이트·일반·섹터 편집·읽어주기 ❌ | 2026-11-26 | Grok |
| `/statements` 일반 내비 정리 | ✅ 일반 다크: 지역 칩·폴더 라벨·고른 항목만 강조(전역 button 파란 채움 제거). 비즈 로드. 라이트·편집 ❌ | 2026-11-29 | Cursor |
| `/fundamentals` 기업 숫자 화면 | ✅ 다크 비즈니스. 종목 목록·AAPL 그림·숫자 표 83종·검색 `삼성` 2종. 라이트·일반·AI 응답·ETF ❌ | 2026-11-26 | Grok |
| `/accounting` 전표 화면 | ✅ 다크 비즈니스. 흰 칸 제거·월급 칩 1건·옆 상세. 라이트·일반·파일 다운로드 ❌ | 2026-11-26 | Grok |
| 은행 계좌 API (ADR 0068) | ⏸ 문서만. 호출 코드 없음. 엔드포인트는 공식 문서 대조 ❌ | 2026-11-26 | Grok |
| `/accounts` 통장형 거래 내역 | ✅ 다크 일반. 계좌 전환·입금 필터·검색 빈 결과·1개월 빈 기간·390px. 라이트·비즈니스·파일 저장 ❌ | 2026-11-26 | Grok |
| `/tax` 구분 탭 높이 | ✅ 다크 비즈니스·일반. 해외주식·배당·이자·연말정산 클릭. 라이트·좁은 화면·엑셀·홈택스 ❌ | 2026-11-26 | Grok |
| ADR 0067 `globals.css` 분리 | ✅ 규칙 916개 일치. `next build` 통과. 다크에서 `/`·`/tax`·`/chat` 색 확인. 라이트·비즈니스 클릭은 ❌ | 2026-11-26 | Cursor |
| 타입체크 (web 포함 8패키지) | ✅ 8패키지 통과(`dev`에 세션 C를 머지한 뒤). 화면 정리 머지 후 일괄은 그 기록 | 2026-11-26 | Grok |
| core 테스트 (vitest) | ✅ 89개 파일 427개 통과. 세션 C를 `dev`에 머지한 뒤 | 2026-11-26 | Grok |
| UI 톤·다크 1단계 (U1~U4) | ✅ 코드·tsc. 라이트/다크 스크린샷 ❌ | 2026-11-23 | Cursor |
| ADR 0067 일반 카드형 3단계 보강 | ✅ web tsc. 펀더멘털·재무제표·프로필 코드 분기. 브라우저 실물 ❌ | 2026-11-23 | Cursor |
| KOSDAQ market dry-run | ✅ 6자리 KRX 36건, 근거 0 → 전부 skip. APPLY 안 함 | 2026-11-22 | Cursor |
| 능동 알림(확인할 일) | ✅ BTC 집중·코인 중립 규칙이 확인할 일에 올라옴. 푸시 없음 | 2026-11-22 | Cursor |
| 이상 지출 홈 카드 | ✅ 2026-11은 소비 거래 없음. 2026-09는 이전 소비 달 0개월이라 비교하지 않음. 챗 스타터는 보임. 봇 답은 호출하지 않음 | 2026-11-22 | Cursor |
| 리스크 홈 카드 | ✅ BTC 100%, 코인 100%, KRW 100%, 해외 통화 없음, 성향 중립, 변동폭 없음. 봇 답은 호출하지 않음 | 2026-11-22 | Cursor |
| 반복 패턴 홈 카드 | ✅ 「2회 이상인 종목이 없습니다.」 봇 답은 호출하지 않음 | 2026-11-22 | Cursor |
| `packages/core/data/**` JSON 스키마 | ✅ tax=entries만·realty=defaults(+config). 4대보험 요율은 `verifiedBy` 사용자. `basicPersonalExemption`은 미검증. 미검증 260은 그 칸·civil-pay·corp-local | 2026-11-20 | Cursor |
| 부동산·ERP 범위 | ✅ 동결·보류(ADR 0050). 내비 숨김 | 2026-09-26 | Cursor |
| interop 테스트 | ✅ 5개 파일 18개 테스트 전건 통과 (`accounting-journal-csv.test.ts` 4건 포함) | 2026-10-10 | Gemini |
| `pnpm db:generate` / `db:migrate` | ✅ 마이그레이션 23개 테이블 전건 적용 | 2026-10-09 | Gemini |
| seed SQL 적용 (extensions, default user, sample profile, sample tax) | ✅ 000_extensions, 001_default_user, 002_sample_profile, 003_sample_tax 시딩 완료 | 2026-10-10 | Gemini |
| `pnpm --filter @finvesting/web build` | ✅ Compiled, `/timeline`, `/invest`, `/tax`, `/accounting` 포함 라우트 통과 | 2026-09-25 | Gemini / Cursor |
| `/accounting` 회계 전표 & 세무 프로그램 연동 | ✅ 숫자 동일(24건/60행, 차·대 6,230만, 차액 0). 2026-10-25 화면 색 정리(테마 변수만, 차변/대변 배지 색 없음) 브라우저 확인 | 2026-10-25 | Cursor |
| `/tax` 세금 & 연말정산 터미널 | ✅ 일반 모드 카드형(KPI·미터·ye-field-grid·ye-result-hero·사이드 숨김). 양도·배당·연말 탭 브라우저 확인. 비즈니스 ERP는 코드 분기만 | 2026-11-23 | Cursor |
| `/realty` 집값·전세·월세 광역 | ✅ 부동산원 새 표 901Y149~151(2026.06=100) 수집 1965건·2026-10까지·광역 순위·그래프. 옛 표는 2026-01에서 끝남. 광주·전남은 「전남광주」(2026-06~). KB는 참고. 시·구 ❌ | 2026-12-10 | Cursor |
| `/timeline` Financial Timeline | ✅ 4대 KPI 요약 바롬터, 월/유형/키워드 필터, 일별 헤더/소계, 이벤트 카드 및 바로가기 링크, 콘솔 에러 0건 확인 | 2026-09-22 | Gemini Playwright |
| 홈 `/` 순자산 시계열 차트 & 자산 배분 | ✅ 연한 블루·그레이·세이지 둥근 스택+곡선. 10월 57,690,779원 · 전월비 +3,277,000(6.0%). 프로필 05 ComboChart 동일 톤 | 2026-10-25 | Cursor |
| `/invest` 관심 종목 터미널 (Watchlist Terminal) | ✅ 4대 메트릭 요약 바롬터, 마켓 필터(전체/KRX/US/UPBIT), 프리셋 퀵 추가, 등락률 뱃지, 실시간 고가/저가/거래량, 펀더멘털 스냅샷, 인라인 메모 에디터, 관련 최신 뉴스 아코디언 매핑 브라우저 실물 확인 | 2026-10-09 | Gemini Browser |
| `/invest` 시가총액 보드 (`market.mcapBoard`) | ✅ tRPC ok·국내/해외 5행·삼성 뉴스 연계. 브라우저 UI 클릭은 ❌ | 2026-11-03 | Cursor |
| `/fundamentals` Yahoo 펀더멘털 표 | ✅ 4대 KPI 요약 바롬터, 자산군/시장 다중 필터, 전 컬럼 정렬, 저PBR/우량ROE 뱃지, 52주 게이지, 네이버/DART/AI 링크 연동 및 DB 오프라인 방어 폴백 확인 | 2026-09-16 | Gemini |
| `/markets` 시장 (물가·금리·거래량·수급링크·크립토/외환·TA) | ✅ 인플레 16칸. BIS 금리 17칸(한 2.75·미 3.63·튀르키예 37). 히트맵·뉴스 | 2026-09-14 | Grok Chrome |
| `/realty` 부동산 | ✅ 버튼 「저장된 데이터 다시 불러오기」. 09-18 DB 꺼짐 클릭 → 성공 문구 없이 「DB 연결 불가」. 정적 칸은 버튼과 무관. 가상 뉴스·대출 폴백 없음 | 2026-09-18 | Grok Chrome |
| `/profile` 프로필대장 + `workspaceSave`/`previewPay` | ✅ 페이지 200, 저장 추가·삭제 원상복구, 4대보험 미리보기 숫자 확인. 브라우저 클릭은 미실행 | 2026-09-12 | Grok tRPC |
| `/profile` 급여상세 차·대변 (보통예금 전표) | ✅ 차변 지급=대변 공제+보통예금=세전 4,200,000. 브라우저 클릭은 미실행 | 2026-09-12 | Grok tRPC |
| `/profile` 임금명세서 고용노동부 예시 칸 | ✅ core 27 · statement 대변 라벨 소득세. 칸 클릭·수당 입력은 미실행 | 2026-09-12 | Grok tRPC |
| `/profile` 08 적금내역 | ✅ upsert 월10만·3.6%·12개월 단리 만기 1,223,400. 삭제 후 0건. 브라우저 클릭 미실행 | 2026-09-12 | Grok tRPC |
| `/profile` 07 연봉 추이 12개월 | ✅ payTrend 12포인트. 연말정산 연 합 명세·과세표준 기초 브라우저 | 2026-09-15 | Grok Chrome |
| `/profile` 12 세무·회계 | ✅ tRPC 2026 ok·장부 6·양도 0. 공제는 급여 스냅샷만(근로소득공제 2,940,000). 2030 empty. Chrome 메뉴12·CSV 수신·2030 빈 칸·07 왕복. 세율 없음. CSV 바이트 미검사 | 2026-09-18 | Grok Chrome |
| `/erp` ERP 업무홈 | ✅ Chrome. 자산 홈과 분리. KPI 자금·투자·수입·지출·과세대상 0·장부 6. 모듈 타일. `?view=tax` 근로소득공제 2,940,000. 매출·부가세 없음. 홈 스타터 「ERP 업무홈」 | 2026-09-18 | Grok Chrome |
| `/erp` 사업·프리랜서 분리 | ✅ Chrome. 매출·부가세 칸 `—`. 가계 수입 KPI 없음. `?view=sales` 「가계 입금을 매출로 넣지 않습니다」. `?view=tax` 「근로자 세무는 여기 없습니다」. 프로필 12 `개인세무` | 2026-09-18 | Grok Chrome |
| `/erp` 부가세·인건비·3.3% 양식 | ✅ Chrome. 일반과세 1,000만→매출세액 100만·납부 70만. 간이 납부 0. 고용보험 300만·150미만 사업주 34,500. 호봉은 별표 3(9급 1호봉 2,133,000). 프리랜서 100만→33,000 | 2026-09-18 | Grok Chrome |
| `/erp` 법인사업자 | ✅ Chrome. 홈에 법인 KPI·법인세 칸. `?view=cit` 과세표준 1억→법인세 0, 산출 100만→지방 10만. `?view=vat&entity=corporation` 간이 버튼 없음·매출세액 100만 | 2026-09-18 | Grok Chrome |
| `/erp` 인격별 책상 | ✅ Chrome. `/erp` 카드 2장(프리랜서·개인사업자 / 법인). `role=business` 용역·원천·매출·종소세·법인세 없음. `role=corporation` 종소세 없음·법인세·자본금·적립금 조정. `view=vat` 고르기 2장. `role=freelancer`는 개인 책상 | 2026-09-18 | Grok Chrome |
| `/erp` 분개·법인세 서식 CSV | ✅ Chrome. 자금·장부 차변·대변 계정·보통예금 주석 은행명. 법인 별지 제50호 갑·을·제54호 직역. 개인 비상장 양도 예정신고 직역. 시산 CSV 버튼. 내려받기 바이트 미검사 | 2026-09-18 | Grok Chrome |
| `/erp` 면세·확인서·수출입 | ✅ Chrome. `view=exempt` 제78조 2.10·부가가치세면세사업자수입금액증명. 사단·농업 이름만으로 면세 아님. 법인 현황신고 칸 없음. 수출 제21조·수입 제50조. 개인 부가세 달력 2.10. CSV 바이트 미검사 | 2026-09-18 | Grok Chrome |
| `/erp` 직원등록·건보 자격취득 | ✅ Chrome. `view=staff` 근로자 명부 제41조. 고용일 넣으면 별지 제6호 자격취득일·취득 체크. 제8조 14일. 보험료 곱셈 없음. 인건비에서 이어짐 | 2026-09-18 | Grok Chrome |
| `/erp` 프리랜서 3.3% 직종 한정 | ✅ Chrome. 인플루언서·**전문직** 버튼. 전문직 예시(의사·변호사 등). 개원은 개인사업자. 법령 주의 제20조. 사짜 미체크면 KPI `—` | 2026-09-18 | Grok Chrome |
| `/erp` 세무 화면 법령 문언만 | ✅ Chrome. 주의 배너(시산·제20조). 원천 6조건 `statute_only`. 부가세·종소세·법인세·연말정산. 6조건 KPI 전부 체크는 탭 이탈로 미완 | 2026-09-18 | Grok Chrome |
| `/erp` 양도·증여·보유 세율표 | ✅ Chrome. 세율표·전문가 우선·126. 3,000만 시산 공식 15%−126만. 증여 제26조. 보유 재산세·종부세 제9조. 프로필 13 동일 표 | 2026-09-18 | Grok Chrome |
| `/profile` 09 투자내역 (계좌·자산군) | ✅ 페이지 200. 손익 `+7,382원` 빨강(+7.5%). 브라우저 클릭 확인. 복수 증권 체결은 미실행 | 2026-09-15 | Grok Chrome |
| `/profile` 10 보험내역 (육각·칠각) | ✅ 페이지 200. 검증 실손 저장. 실손 100% · 암 60% · 사망 0%(부족 2.52억). 육각 중대질병 1억. **메뉴 번호는 2026-09-14부터 11** | 2026-09-13 | Grok Chrome |
| `/profile` 10 AI 추천 (`insurance.recommend`) | ✅ tRPC·브라우저. 사망→뇌·심장·상해·장해→암. 실손 됨. ~46–56초 | 2026-09-13 | Grok Ollama |
| `/profile` 10 투자성향·조언 | ✅ 페이지 200. 저장 0/12 보수 → 5/12 중립. 01 성향 동기화. BTC·비상금 문장. AI 추천 미실행. **메뉴 번호 11→10, 투자내역 다음** | 2026-09-14 | Grok Chrome |
| `/news` 뉴스 대시보드 | ✅ 페이지 200. 2026-09-14 feed 1246. 2026-11-12 화면 전체 3076(국내 2098·해외 978). 국내 금융에서 `삼성SDI` 검색 10건, 네이버 수집 제목 보임 | 2026-11-12 | Cursor |
| `/opinions` 오피니언·칼럼 | ✅ 143=66/32/45. RSS 5피드 수집. 3열·애널리스트 필터 브라우저 | 2026-09-13 | Grok Chrome |
| `/statements` 재무제표·감사 | ✅ `?q=AAPL` EDGAR만. `?q=005930` DART·국내 해설. 09-18 DB 꺼짐 `unavailable`+「DB 연결 불가」(500 아님). 목록 종목 선택·3표 실데이터 미실행 | 2026-09-18 | Grok Chrome |
| `/profile` CSV·엑셀·워드 변환 + 통장내역 + 추이 그래프 | ✅ previewFile csv/xlsx/docx, trends 12개월, listAll 6건. 브라우저 클릭은 미실행 | 2026-09-12 | Grok tRPC |
| `/chat` 렌더 + Ollama 질의 응답 | ✅ `gemma4:31b`·think 끔·키워드·질문별 컨텍스트(ADR 0079). `chat.ask` 4문항 5~21초([속도](./2026-12-08-cursor-chat-speed.md)). 스트림 첫 글자 ✅([review-yz](./2026-12-08-cursor-review-yz.md)) | 2026-12-08 | Cursor |
| `/chat` 대화 목록 12문항 | ✅ 5그룹 버튼. 「순자산 구성」 클릭 후 순자산 3,749,802·투자 104,802 인용 | 2026-09-13 | Grok Chrome |
| worker — RSS 국내 (한경·매경·연합) | ✅ 한경·연합 수집. 2026-09-14 mk `ENOTFOUND www.mk.co.kr` | 2026-09-14 | Grok collectRssNews |
| worker — NAVER API HUB 뉴스 검색 | ✅ `collectNaverNews` 검색 4·저장 39·오류 0. 삼성전자·삼성SDI·펄어비스 10, 에코프로비엠 9. 임베딩 16 | 2026-11-12 | Cursor |
| worker — RSS 해외 (CNBC×2·MarketWatch·Fed·ECB) | ✅ 5/5 피드 응답 | 2026-09-02 | 사용자 실행 |
| worker — RSS 크립토·외환·부동산 | ✅ CoinDesk 25, Cointelegraph 30, FXStreet 30, 한경 부동산 50 | 2026-09-14 | Grok collectRssNews |
| worker — Upbit (보유·관심 ∪ UPBIT_TARGETS) | ✅ 보유 BTC만 1 upsert. 종가 104,802,000 (2026-09-13). 구버전 고정 4종은 09-02 | 2026-09-13 | Grok run:once |
| worker — ECOS (통계코드 유효성) | ⏸ 키 없음, skip. 2026-11-13 `collectEcos`도 `ECOS_API_KEY not set`. `ECOS_HHLOAN%` 0행 | 2026-11-13 | Cursor |
| worker — FRED | ⏸ 키 없음, skip 동작 확인 | 2026-09-02 | |
| worker — Yahoo (보유·관심 + KRW=X USDKRW) | ✅ 13/13 (지수10+AAPL/MSFT/SPY). 이후 지수 chart 90일 624봉. 펀더멘털 주식·ETF만. USDKRW yahoo | 2026-09-14 | Grok collectYahoo |
| 대시보드 투자자산 = 평가액+예수금 | ✅ overview invested 104,802 = 평가 104,802 + 예수금 0. 브라우저 문구는 미클릭 | 2026-09-13 | Grok tRPC |
| worker — DART (계정명 매핑) | ✅ SinglAcntAll CF→cfo. upsert 116. cashflow 36행 전부 cfo. 삼성·하이닉스 2022–2026 | 2026-11-04 | Cursor |
| worker — DART 국내 전체 재수집 | ✅ 40종목 upserted=2275. 삼성·하이닉스·네이버 Q3 누적 매출 OpenDART 원문 일치. 검증은 localhost DB(Colima exec와 다를 수 있음) | 2026-11-23 | Cursor |
| worker — EDGAR (태그·UA) | ✅ 5년. upsert 120. AAPL·MSFT FY/Q 2022– | 2026-11-03 | Cursor |
| worker — 세계은행 CPI | ✅ 16/16 upsert. 한 2.12%(2025) 미 2.95%(2024) | 2026-09-14 | Grok collectWorldBankInflation |
| worker — BIS 정책금리 | ✅ 14 upsert / 3 stale(DE·FR·IT). KR 2.75 US 3.625 XM 2.25 | 2026-09-14 | Grok collectBisPolicyRates |
| Yahoo 기업 검색 | ✅ `005930`→005930.KS. Chrome `AAPL`→Apple Inc. 나스닥. 한글 회사명 Yahoo 400 | 2026-09-14 | Grok Chrome 재기동 |

| 모바일 Expo 기동 + 루트 .env 로드 | ❌ 미실행 | | |
| 윈도우 환경 전체 | ✅ `pnpm install`, core 139개·interop 11개 테스트, 8개 패키지 typecheck, build, dev:web 브라우저 렌더 확인 (DB는 Docker 미기동) | 2026-09-15 | Gemini |

## 목록
| 날짜 | 모델/도구 | 파일 |
|---|---|---|
| 2026-12-10 | Cursor (리뷰 오후 T1~T4: 지주 64992·기준월 분리·금융 키워드) | [2026-12-10-cursor-review-pm.md](./2026-12-10-cursor-review-pm.md) |
| 2026-12-10 | Cursor (돈의 흐름 구성 기업·SIC/KSIC) | [2026-12-10-cursor-flows-ksic.md](./2026-12-10-cursor-flows-ksic.md) |
| 2026-12-10 | Cursor (부동산원 표 교체·차트 곡선 R1~R6) | [2026-12-10-cursor-realty.md](./2026-12-10-cursor-realty.md) |
| 2026-12-03 | Cursor (Claude-2 머지분 4모드) | [2026-12-03-cursor-claude2-4mode.md](./2026-12-03-cursor-claude2-4mode.md) |
| 2026-12-03 | Cursor (Claude-2 2단계 중간) | [2026-12-03-cursor-claude2-mid.md](./2026-12-03-cursor-claude2-mid.md) |
| 2026-12-03 | Cursor (Claude-2 높음 C1·D1·D2·B1) | [2026-12-03-cursor-claude2-high.md](./2026-12-03-cursor-claude2-high.md) |
| 2026-11-23 | Cursor (ADR 0067 3단계 보강) | [2026-11-23-cursor-account-mode-3b.md](./2026-11-23-cursor-account-mode-3b.md) |
| 2026-11-23 | Cursor (ADR 0067 3·4단계) | [2026-11-23-cursor-account-mode-34.md](./2026-11-23-cursor-account-mode-34.md) |
| 2026-11-23 | Claude (계정 모드 셸) | [2026-11-23-claude-account-mode.md](./2026-11-23-claude-account-mode.md) |
| 2026-11-22 | Cursor (능동 알림) | [2026-11-22-cursor-proactive-alerts.md](./2026-11-22-cursor-proactive-alerts.md) |
| 2026-11-22 | Cursor (반복 패턴) | [2026-11-22-cursor-repeat-mistake.md](./2026-11-22-cursor-repeat-mistake.md) |
| 2026-11-22 | Cursor (리스크 설명) | [2026-11-22-cursor-risk-explain.md](./2026-11-22-cursor-risk-explain.md) |
| 2026-11-22 | Cursor (이상 지출) | [2026-11-22-cursor-spend-anomaly.md](./2026-11-22-cursor-spend-anomaly.md) |
| 2026-11-20 | Cursor (급여 요율·로그인 키) | [2026-11-20-cursor-payroll-session.md](./2026-11-20-cursor-payroll-session.md) |
| 2026-11-19 | Cursor (재무제표 기간·시장) | [2026-11-19-cursor-statements.md](./2026-11-19-cursor-statements.md) |
| 2026-11-18 | Cursor (점유 지역·연령·성별) | [2026-11-18-cursor-tenure-detail.md](./2026-11-18-cursor-tenure-detail.md) |
| 2026-11-18 | Cursor (지방끼리 이동 화살표) | [2026-11-18-cursor-move-local.md](./2026-11-18-cursor-move-local.md) |
| 2026-11-18 | Cursor (지방·수도권 이동 화살표) | [2026-11-18-cursor-move-capital.md](./2026-11-18-cursor-move-capital.md) |
| 2026-11-18 | Cursor (인구이동 연령·성별) | [2026-11-18-cursor-move-ages.md](./2026-11-18-cursor-move-ages.md) |
| 2026-11-18 | Cursor (서울·경기 인구 화살표) | [2026-11-18-cursor-move-arrows.md](./2026-11-18-cursor-move-arrows.md) |
| 2026-11-18 | Cursor (고른 지역만 상승) | [2026-11-18-cursor-map-lift.md](./2026-11-18-cursor-map-lift.md) |
| 2026-11-18 | Cursor (말잔 빌딩 파랑·빨강) | [2026-11-18-cursor-loan-skyline-4.md](./2026-11-18-cursor-loan-skyline-4.md) |
| 2026-11-18 | Cursor (말잔 빌딩 색) | [2026-11-18-cursor-loan-skyline-3.md](./2026-11-18-cursor-loan-skyline-3.md) |
| 2026-11-18 | Cursor (말잔 빌딩 높이) | [2026-11-18-cursor-loan-skyline-2.md](./2026-11-18-cursor-loan-skyline-2.md) |
| 2026-11-18 | Cursor (지역 위 말잔 빌딩) | [2026-11-18-cursor-loan-skyline.md](./2026-11-18-cursor-loan-skyline.md) |
| 2026-11-18 | Cursor (도면 3D 막대) | [2026-11-18-cursor-loan-bars.md](./2026-11-18-cursor-loan-bars.md) |
| 2026-11-18 | Cursor (ECOS 수집 2) | [2026-11-18-cursor-ecos-run-2.md](./2026-11-18-cursor-ecos-run-2.md) |
| 2026-11-18 | Cursor (ECOS 수집) | [2026-11-18-cursor-ecos-run.md](./2026-11-18-cursor-ecos-run.md) |
| 2026-11-18 | Cursor (국고채 5년) | [2026-11-18-cursor-ktb5.md](./2026-11-18-cursor-ktb5.md) |
| 2026-11-18 | Cursor (단계 문장·서버) | [2026-11-18-cursor-docs-stage.md](./2026-11-18-cursor-docs-stage.md) |
| 2026-11-13 | Cursor (경기 주변 이름) | [2026-11-13-cursor-gyeonggi-labels.md](./2026-11-13-cursor-gyeonggi-labels.md) |
| 2026-11-13 | Cursor (광역시 이름) | [2026-11-13-cursor-realty-cities.md](./2026-11-13-cursor-realty-cities.md) |
| 2026-11-13 | Cursor (도면 위 대출 그래프) | [2026-11-13-cursor-realty-graph-2.md](./2026-11-13-cursor-realty-graph-2.md) |
| 2026-11-13 | Cursor (고른 지역 대출 그래프) | [2026-11-13-cursor-realty-graph.md](./2026-11-13-cursor-realty-graph.md) |
| 2026-11-12 | Cursor (도면·대출 지도) | [2026-11-12-cursor-realty-map.md](./2026-11-12-cursor-realty-map.md) |
| 2026-11-12 | Cursor (챗 대화 저장) | [2026-11-12-cursor-chat-save.md](./2026-11-12-cursor-chat-save.md) |
| 2026-11-12 | Cursor (챗 스트리밍) | [2026-11-12-cursor-chat-stream.md](./2026-11-12-cursor-chat-stream.md) |
| 2026-11-12 | Cursor (세율 사용자 스탬프) | [2026-11-12-cursor-tax-stamp.md](./2026-11-12-cursor-tax-stamp.md) |
| 2026-11-12 | Cursor (세율 문언 재확인) | [2026-11-12-cursor-tax-wording.md](./2026-11-12-cursor-tax-wording.md) |
| 2026-11-12 | Cursor (네이버 뉴스 1회) | [2026-11-12-cursor-naver-run.md](./2026-11-12-cursor-naver-run.md) |
| 2026-11-11 | Cursor (네이버 뉴스 검색) | [2026-11-11-cursor-naver-news.md](./2026-11-11-cursor-naver-news.md) |
| 2026-11-11 | Cursor (로컬 비밀번호 세션) | [2026-11-11-cursor-local-session.md](./2026-11-11-cursor-local-session.md) |
| 2026-11-11 | Cursor (종목 뉴스 오탐) | [2026-11-11-cursor-news-match.md](./2026-11-11-cursor-news-match.md) |
| 2026-11-09 | Cursor (worker 컨테이너) | [2026-11-09-cursor-worker-image.md](./2026-11-09-cursor-worker-image.md) |
| 2026-11-09 | Cursor (국민연금 기간·해외주식 제12호) | [2026-11-09-cursor-tax-split.md](./2026-11-09-cursor-tax-split.md) |
| 2026-11-09 | Cursor (양도 단일세율·증여공제) | [2026-11-09-cursor-tax-cgt-gift.md](./2026-11-09-cursor-tax-cgt-gift.md) |
| 2026-11-09 | Cursor (brackets 상속·지방·종부) | [2026-11-09-cursor-tax-brackets.md](./2026-11-09-cursor-tax-brackets.md) |
| 2026-11-09 | Cursor (질문 유사 뉴스) | [2026-11-09-cursor-news-rag.md](./2026-11-09-cursor-news-rag.md) |
| 2026-11-08 | Cursor (종목 뉴스 매핑) | [2026-11-08-cursor-news-match.md](./2026-11-08-cursor-news-match.md) |
| 2026-11-06 | Cursor (tax 대조 보조) | [2026-11-06-cursor-tax-verify-assist.md](./2026-11-06-cursor-tax-verify-assist.md) |
| 2026-11-05 | Cursor (미국 10-K 부문) | [2026-11-05-cursor-edgar-segments.md](./2026-11-05-cursor-edgar-segments.md) |
| 2026-11-05 | Cursor (국내 부문 재수집) | [2026-11-05-cursor-dart-segments-recollect.md](./2026-11-05-cursor-dart-segments-recollect.md) |
| 2026-11-04 | Cursor (부문매출 XBRL) | [2026-11-04-cursor-segments.md](./2026-11-04-cursor-segments.md) |
| 2026-11-04 | Cursor (DART 현금흐름 cfo) | [2026-11-04-cursor-dart-cfo.md](./2026-11-04-cursor-dart-cfo.md) |
| 2026-11-03 | Cursor (세션 종료 typecheck) | [2026-11-03-cursor-session-end.md](./2026-11-03-cursor-session-end.md) |
| 2026-11-03 | Cursor (`/invest` 시총 보드) | [2026-11-03-cursor-invest-mcap.md](./2026-11-03-cursor-invest-mcap.md) |
| 2026-11-03 | Cursor (재무제표 4단계 챗 컨텍스트) | [2026-11-03-cursor-statements-4.md](./2026-11-03-cursor-statements-4.md) |
| 2026-11-03 | Cursor (재무제표 3단계 기업정보 패널) | [2026-11-03-cursor-statements-3.md](./2026-11-03-cursor-statements-3.md) |
| 2026-11-03 | Cursor (재무제표 2단계 기간 확장 5년·분기) | [2026-11-03-cursor-statements-2.md](./2026-11-03-cursor-statements-2.md) |
| 2026-11-01 | Cursor (재무제표 1단계 보유·관심 + corpCode/CIK) | [2026-11-01-cursor-statements-1.md](./2026-11-01-cursor-statements-1.md) |
| 2026-10-10 | Gemini (더존/위하고/세무사랑 회계 전표 내보내기, 세금/연말정산, 순자산 시계열 위젯) | [2026-10-10-gemini.md](./2026-10-10-gemini.md) |
| 2026-10-09 | Gemini (CLI 문서화, 프로필 실데이터 시딩, 관심 종목 터미널 구축 및 2단계 착수) | [2026-10-09-gemini.md](./2026-10-09-gemini.md) |
| 2026-09-22 | Gemini (Financial Timeline 구현 및 MVP 1단계 검증) | [2026-09-22-gemini.md](./2026-09-22-gemini.md) |
| 2026-09-21 | Gemini (금융 원장 5대 결함 완전 해결) | [2026-09-21-gemini.md](./2026-09-21-gemini.md) |
| 2026-09-18 | Cursor Grok (맥, 윈도우 원격 꺼짐) | [2026-09-18-grok.md](./2026-09-18-grok.md) |
| 2026-09-16 | Codex (윈도우 푸시 교차 검토) | [2026-09-16-codex.md](./2026-09-16-codex.md) |
| 2026-09-16 | Cursor Grok (펀더멘털 조회 창구) | [2026-09-16-grok-17.md](./2026-09-16-grok-17.md) |
| 2026-09-16 | Cursor Grok (공시 창구 분리) | [2026-09-16-grok-16.md](./2026-09-16-grok-16.md) |
| 2026-09-16 | Cursor Grok (파산·유찰 공표만) | [2026-09-16-grok-15.md](./2026-09-16-grok-15.md) |
| 2026-09-16 | Gemini (Antigravity 윈도우) | [2026-09-16-gemini.md](./2026-09-16-gemini.md) |
| 2026-09-15 | Gemini (맥 최신 작업 윈도우 교차 검증) | [2026-09-15-gemini.md](./2026-09-15-gemini.md) |
| 2026-09-15 | Codex (백엔드·AI 방향 문서화) | [2026-09-15-codex.md](./2026-09-15-codex.md) |
| 2026-09-15 | Cursor Grok (관심·Fundamentals·연말정산) | [2026-09-15-grok-2.md](./2026-09-15-grok-2.md) |
| 2026-09-15 | Cursor Grok (평가손익 부호·색) | [2026-09-15-grok.md](./2026-09-15-grok.md) |
| 2026-09-14 | Cursor Grok (실행해봐 재기동) | [2026-09-14-grok-9.md](./2026-09-14-grok-9.md) |
| 2026-09-14 | Cursor Grok (원자재·검색·금리) | [2026-09-14-grok-8.md](./2026-09-14-grok-8.md) |
| 2026-09-14 | Cursor Grok (시장·부동산) | [2026-09-14-grok-7.md](./2026-09-14-grok-7.md) |
| 2026-09-14 | Cursor Grok (비트코인·환율) | [2026-09-14-grok-6.md](./2026-09-14-grok-6.md) |
| 2026-09-14 | Cursor Grok (주요 지수 그래프) | [2026-09-14-grok-5.md](./2026-09-14-grok-5.md) |
| 2026-09-14 | Cursor Grok (홈·투자 대시보드) | [2026-09-14-grok-4.md](./2026-09-14-grok-4.md) |
| 2026-09-14 | Codex (문서·현재 구현 검토) | [2026-09-14-codex.md](./2026-09-14-codex.md) |
| 2026-09-14 | Cursor Grok (투자 화면 연결) | [2026-09-14-grok-3.md](./2026-09-14-grok-3.md) |
| 2026-09-14 | Cursor Grok (프로필 투자성향) | [2026-09-14-grok-2.md](./2026-09-14-grok-2.md) |
| 2026-09-14 | Cursor Grok (Yahoo 펀더멘털) | [2026-09-14-grok.md](./2026-09-14-grok.md) |
| 2026-09-13 | Cursor Grok (투자 대시보드) | [2026-09-13-grok-11.md](./2026-09-13-grok-11.md) |
| 2026-09-13 | Cursor Grok (오피니언 대시보드) | [2026-09-13-grok-10.md](./2026-09-13-grok-10.md) |
| 2026-09-13 | Cursor Grok (조회·해설 사이트) | [2026-09-13-grok-9.md](./2026-09-13-grok-9.md) |
| 2026-09-13 | Cursor Grok (재무제표 읽어주기) | [2026-09-13-grok-8.md](./2026-09-13-grok-8.md) |
| 2026-09-13 | Cursor Grok (뉴스 카테고리) | [2026-09-13-grok-7.md](./2026-09-13-grok-7.md) |
| 2026-09-13 | Cursor Grok (뉴스 대시보드) | [2026-09-13-grok-6.md](./2026-09-13-grok-6.md) |
| 2026-09-13 | Cursor Grok (보험 AI 추천) | [2026-09-13-grok-5.md](./2026-09-13-grok-5.md) |
| 2026-09-13 | Cursor Grok (보험 보장 레이더) | [2026-09-13-grok-4.md](./2026-09-13-grok-4.md) |
| 2026-09-13 | Cursor Grok (투자 비서 대화 목록) | [2026-09-13-grok-3.md](./2026-09-13-grok-3.md) |
| 2026-09-13 | Cursor Grok (워커 시세·USDKRW 실행) | [2026-09-13-grok-2.md](./2026-09-13-grok-2.md) |
| 2026-09-13 | Cursor Grok (시세 대상·USDKRW·투자자산) | [2026-09-13-grok.md](./2026-09-13-grok.md) |
| 2026-09-13 | Claude (Cowork, 종합 검토) | [2026-09-13-claude.md](./2026-09-13-claude.md) |
| 2026-09-12 | Cursor Grok (투자내역) | [2026-09-12-grok-7.md](./2026-09-12-grok-7.md) |
| 2026-09-12 | Cursor Grok (연봉 추이) | [2026-09-12-grok-6.md](./2026-09-12-grok-6.md) |
| 2026-09-12 | Cursor Grok (적금내역) | [2026-09-12-grok-5.md](./2026-09-12-grok-5.md) |
| 2026-09-12 | Cursor Grok (임금명세서 양식) | [2026-09-12-grok-4.md](./2026-09-12-grok-4.md) |
| 2026-09-12 | Cursor Grok (급여상세 차대변) | [2026-09-12-grok-3.md](./2026-09-12-grok-3.md) |
| 2026-09-12 | Cursor Grok (파일 변환·추이) | [2026-09-12-grok-2.md](./2026-09-12-grok-2.md) |
| 2026-09-12 | Cursor Grok (프로필대장) | [2026-09-12-grok.md](./2026-09-12-grok.md) |
| 2026-09-08 | Cursor Grok (dev 머지 후 실행) | [2026-09-08-grok.md](./2026-09-08-grok.md) |
| 2026-09-05 | Cursor Grok (계좌·CSV) | [2026-09-05-grok-2.md](./2026-09-05-grok-2.md) |
| 2026-09-05 | Cursor Grok (리뷰 반영) | [2026-09-05-grok.md](./2026-09-05-grok.md) |
| 2026-09-02 | Cursor Grok (first-run 리뷰) | [2026-09-02-grok.md](./2026-09-02-grok.md) |
| 2026-09-02 | Claude (Cowork, 스캐폴딩) | [2026-09-02-claude.md](./2026-09-02-claude.md) |
| 2026-09-02 | Cursor | [2026-09-02-cursor.md](./2026-09-02-cursor.md) |
| 2026-09-02 | Claude (Cowork, 리뷰 검토) | [2026-09-02-claude-2.md](./2026-09-02-claude-2.md) |

## 2026-09-15 Codex 교차 검증
| 항목 | 상태 | 기록 |
|---|---|---|
| Windows 타입 검사 / 단위 테스트 | ✅ 8패키지 / 150개 통과 | [기록](./2026-09-15-codex-2.md) |
| 금융 원장 경계 사례 | ⚠️ 소수 매도·동일 시각 정렬·하루치 잔액 오류 재현 | [리뷰](../review/2026-09-15-codex-ledger.md) |
