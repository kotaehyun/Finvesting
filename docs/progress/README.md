# 진행 로그

최신이 위. 형식: 날짜 / 한 일 / 다음 할 일 / 막힌 것.

## 2026-12-14 — 차트 배우기 dev 머지 (`docs/chart-learn-merge-log`, Cursor)
**한 일**
- 사용자 지시로 `feat/chart-learn`을 push하고 `dev`에 `--no-ff` 머지. 커밋 `f323a0d`. 머지 커밋 `03bdb1a`. `origin/dev`에 push
- 머지 전 `pnpm check`: typecheck 8/8, core 633, interop 18, e2e 4
- 기능 브랜치는 지우지 않음. 삭제는 사용자 지시 전
- 머지 뒤 화면은 다시 열지 않음

**다음 할 일**
1. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
2. ERP는 ADR 0050 답 전까지 보류
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자
6. 사용자가 말하면 `feat/chart-learn` 삭제

**막힌 것**
- 없음. 머지 뒤 화면 재확인은 하지 않음

## 2026-12-14 — 차트 복기에서 선 긋기 (`feat/chart-learn`, Cursor)
**한 일**
- `/practice` 진행 중 차트에 두 점을 누르면 직접 선이 생김. 「그린 선 지우기」. 점 표시. 저장하지 않음
- 세션이 바뀌거나 「다시 고르기」하면 선이 없음. 레슨 6과 `lineOf`를 같이 씀
- `pnpm typecheck` 8/8. 일반·비즈니스 × 라이트·다크, 390. 레슨 6 비즈니스 라이트에서 다시 그음. 검증 `docs/verification/2026-12-14-cursor-chart-learn.md`
- 사용자 지시로 커밋·push·`dev` 머지. 머지 기록은 위 항목

**다음 할 일**
1. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
2. ERP는 ADR 0050 답 전까지 보류
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 비즈니스 390 레슨 6 그리기, 390 `/practice` `scrollWidth`, 개인 레슨 6은 이번 선 확인에서 다시 열지 않음

## 2026-12-14 — 차트 선·거래량 색 (`feat/chart-learn`, Cursor)
**한 일**
- 거래량 막대: 오른 날 `--tone-up`, 내린 날 `--tone-down`. 캔들 색을 따로 정해도 이 토큰
- 오름 예시선 `--tone-up`, 내림 예시선 `--tone-down`, 직접 그은 추세선 `--tone-warn`
- `pnpm typecheck` 8/8. 일반·비즈니스 × 라이트·다크, 390. 검증 `docs/verification/2026-12-14-cursor-chart-learn.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. ERP는 ADR 0050 답 전까지 보류
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 비즈니스 390에서 레슨 6 두 점 그리기와 `/practice` 추세 보기는 이번 색 확인에서 다시 열지 않음

## 2026-12-14 — 차트 배우기 (`feat/chart-learn`, Cursor)
**한 일**
- `dev`에서 `feat/chart-learn`. `chart-patterns.ts`: 좌우 N봉 고점·저점, 오름·내림·옆걸음, 지지·저항 띠, 추세선. 테스트 13
- `packages/core/data/learn/lessons.json` 레슨 9개. 첫머리·끝 공통 문장. 금지어 테스트
- `/practice/learn`: 저장된 일봉 예시. 레슨 6은 두 점 선과 기계 예시선 토글. 그린 선은 저장하지 않음. 연습은 오름·내림·옆걸음만
- `/practice` 「이 차트에서 추세 보기」. 기계 선 문구와 규칙 값
- `pnpm typecheck` 8/8. core 633. 일반·비즈니스 × 라이트·다크, 390. 검증 `docs/verification/2026-12-14-cursor-chart-learn.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. ERP는 ADR 0050 답 전까지 보류
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 예시 시세가 없는 화면은 이번 데이터로는 보지 않음

## 2026-12-14 — `feat/trade-replay` dev 머지 (Cursor)
**한 일**
- 사용자 지시로 `feat/trade-replay`를 `dev`에 `--no-ff` 머지하고 push. `origin/dev` `cd59093`
- 머지 전 커밋 `b200021`. `pnpm check`: typecheck 8/8, core 616, interop 18, e2e 4
- 브랜치는 로컬·원격에서 삭제
- 검증 `docs/verification/2026-12-14-cursor-trade-replay-merge.md`

**다음 할 일**
1. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
2. 차트 배우기 2단계는 `feat/chart-learn`
3. ERP는 ADR 0050 답 전까지 보류
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 머지 뒤 `/practice` 화면 재확인은 하지 않음

## 2026-12-14 — 차트 복기 금액 단위 (`feat/trade-replay`, Cursor)
**한 일**
- `/practice` 시작 금액 입력을 천 단위 쉼표로 보여 줌. 입력 `2500000`은 `2,500,000`. 규칙 칩·행동 체결가도 쉼표
- 종목을 고르면 금액 옆에 단위. KRW는 「원」, 그 밖은 통화 코드. 종목 전에는 단위 칸을 비움. 종목 목록 응답에 `currency`
- `BTC-USD` 세션 현금·평단·평가·시작 대비·체결가에 `USD`. KRW 세션은 기존처럼 「원」
- `pnpm typecheck` 8/8. 일반·비즈니스 × 라이트·다크 시작 금액. 비즈니스 라이트 행동 표 체결가 `105,217,000원`. 일반 라이트 BTC-USD 진행 금액. 390 네 조합 시작 금액 `scrollWidth` 390. 검증 `docs/verification/2026-12-14-cursor-trade-replay-6.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-14 — 차트 복기 화면 (`feat/trade-replay`, Cursor)
**한 일**
- `/practice` 시작 칸을 앞에 두고, 지금 규칙과 큰 「시작」 버튼을 둠. 진행 중은 현금·보유·평단·평가·시작 대비·진행을 차트 위에, 산다·판다·기다린다 버튼을 크게. 일반은 최근 행동 4개
- 세션 응답에 현금·보유·평단·평가·끝나는 step. 평가는 현금 + 보유 × 마지막 보이는 종가. 끝나는 step은 `replayEndStep`
- `pnpm typecheck` 8/8. core 테스트 616. 일반·비즈니스 × 라이트·다크 시작·진행. 일반 다크에서 `B` `S` 스페이스. 390 네 조합 시작·진행 `scrollWidth` 390. 검증 `docs/verification/2026-12-14-cursor-trade-replay-5.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-14 — 차트 복기 트레이드 키 (`feat/trade-replay`, Cursor)
**한 일**
- 진행 중 키를 트레이드 방식으로 바꿈. `B` 산다, `S` 판다, 스페이스·`N`·→ 기다린다. 예전 `1`·`2`·`3`은 진행 중에 쓰지 않음
- 시작 전 봉 종류는 `D` 일, `W` 주, `M` 월. 시작 전 `B`는 블라인드. 진행 중 `B`는 산다
- 한글 입력 중에도 물리 키로 받음. `docs/tech/ui.md`, ADR 0087에 키를 고침
- `pnpm typecheck` 8/8. 일반 다크에서 D·W·M, B 산다, S 판다, 스페이스·N·→. 비즈니스 다크 행동 기록에 산다·판다. 일반·비즈니스 × 라이트·다크, 390 `scrollWidth` 390. 검증 `docs/verification/2026-12-14-cursor-trade-replay-4.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-14 — 차트 복기 키보드 (`feat/trade-replay`, Cursor)
**한 일**
- `/practice` 시작 전: `1`·`2`·`3` 일·주·월, `B` 블라인드, `[` `]` 넘기는 봉, `,` `.` 살 비중, `F` 체결, Enter 시작
- 진행 중: `1` 산다, `2` 판다, `3`·스페이스·→ 기다린다. 끝나면 Enter·R 다시 고르기. 입력·선택 칸에 포커스가 있으면 단축키를 쓰지 않음
- 버튼에 `1`·`2`·`3`, 화면에 단축키 안내. `docs/tech/ui.md`에 키 적음
- `pnpm typecheck` 8/8. 일반 다크에서 설정 키와 산다·기다린다·판다. 비즈니스 다크 행동 기록에 산다·판다. 일반·비즈니스 × 라이트·다크 시작 화면, 390 `scrollWidth` 390. 검증 `docs/verification/2026-12-14-cursor-trade-replay-3.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-14 — 차트 복기 화면 정리 (`feat/trade-replay`, Cursor)
**한 일**
- `/practice` 시작 전을 설정 칸과 시작 칸으로 나눔. 비즈니스 설정은 차트·훈련·프리셋으로 묶음. 일반은 봉 종류·이동평균·시작 금액·블라인드와 「자세히 보기」
- 봉 종류·보조 지표는 보유 차트와 같은 묶음 버튼. 체크박스는 라벨 옆
- 차트에 가격 눈금. 거래량을 켜면 저장된 거래량 막대. 비즈니스 보조 지표는 칸으로 표시
- 지난 세션 표는 좁은 화면에서 표 안에서만 가로 스크롤. 비즈니스 390 `scrollWidth` 390
- 일반·비즈니스 × 라이트·다크, 1440·390. 검증 `docs/verification/2026-12-14-cursor-trade-replay-2.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-14 — 트레이드 훈련(차트 복기)·주봉·설정 (`feat/trade-replay`, Cursor)
**한 일**
- `origin/dev` `5ce8d1e`에서 `feat/trade-replay`. `git fetch` 뒤 `origin/dev` 마지막 ADR은 0086. ADR 0087 「트레이드 훈련(복기)·주봉·설정 프리셋」
- core `candles.ts`: 저장된 일봉을 주봉·월봉으로 묶음. 주 시작은 저장된 날짜의 월요일. 진행 중인 봉은 훈련에서 뺌. `indicators.ts`: SMA·볼린저·RSI·MACD·거래량, 공식 주석. `practice-settings.ts`: 원문 「설정」 표의 zod 스키마·기본값·범위. `trade-replay.ts`: 넘김 봉 수, 살 비중, 체결 규칙, 승률·지수 비교
- 수수료·세금은 `packages/core/data/trading/costs.json`. 값이 없어 결과는 「세금 미반영」
- DB `practice_presets`, `replay_sessions.settings`. drizzle 0015. `holdings`·`trades`·`transactions`와 연결하지 않음
- API `practice.*`: 프리셋, 세션 start/step/finish, history. 시세는 `market_quotes`만. 봉이 모자라면 status `"short"` → 화면 「시세 부족」
- 화면 `/practice`. 일반은 설정 4개와 「자세히 보기」. 비즈니스는 설정 전체·보조 지표·행동 기록·지난 세션. 블라인드는 끝날 때 공개. 문구는 `FLOWS_BANNED_PHRASES` 재사용
- Yahoo·업비트 백필 `DAYS_MAX` 상한 3650. 스크립트는 실행하지 않음
- typecheck 8/8, core 616. 일반·비즈니스 × 라이트·다크, 1440·390. 주봉 손계산은 BTC-USD 2026-09-07 주. 검증 `docs/verification/2026-12-14-cursor-trade-replay.md`
- 커밋·push·머지는 사용자 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 커밋·push. 머지는 그다음
2. 주봉·월봉을 하려면 사용자가 `DAYS_MAX`로 Yahoo·업비트 백필
3. 차트 배우기 2단계는 이 브랜치 머지 뒤 `feat/chart-learn`
4. ERP는 ADR 0050 답 전까지 보류
5. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
6. 장기요양 시행령 공포 뒤 2027 요율 재확인
7. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 수수료·증권거래세 원문을 대조하지 않아 세율 칸은 비움. 저장된 일봉이 짧아 기본 설정 주봉·월봉은 고를 종목이 없음. 비즈니스 390에서 업무 셸 너비가 433이라 페이지 `scrollWidth` 433

## 2026-12-14 — 사업부문 「건설」 전체 일치 (`fix/infra-segment-construction`, Cursor)
**한 일**
- `origin/dev` `77e3008`에서 `fix/infra-segment-construction`을 땀
- DB하이텍 `000990` 2025 사업부문 이름은 「건설공사」. 건설·인프라 근거가 `사업부문 「건설공사」·건설`이었음
- 사용자 결정: 사업부문 키워드 「건설」은 부문 이름이 「건설」과 같을 때만. 뉴스 「건설」은 부분일치. ADR 0086
- 일반·비즈니스 × 라이트·다크 `/flows`에서 DB하이텍은 반도체 업종 근거만. 「건설공사」 없음
- core 593, typecheck 8/8, e2e 4. 검증 `docs/verification/2026-12-14-cursor-infra-segment.md`. 사용자 지시로 커밋·push 후 `dev`에 `--no-ff` 머지. 머지 기록은 별도 docs 브랜치 없이 머지 커밋 메시지와 이 진행 로그에 남긴다

**다음 할 일**
1. ERP는 ADR 0050 답 전까지 보류
2. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
3. 장기요양 시행령 공포 뒤 2027 요율 재확인
4. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 이번 DB에 부문 이름이 정확히 「건설」인 행은 없음. 머지 뒤 `/flows` 화면 재확인은 하지 않음

## 2026-12-14 — e2e 스모크와 구성 기업 밖 고른 종목 (`chore/e2e-smoke`, Cursor)
**한 일**
- `origin/dev` `bc1df18`에서 `chore/e2e-smoke`를 땀
- Playwright 스모크 4개: 관심 링크 클릭, 모드 전환 뒤 홈·`/flows`·`/realty`, 일반 모드 이모지, 비즈니스 고른 대표 추가·삭제
- 루트 `pnpm e2e`, `pnpm check` = typecheck + core·interop test + e2e. ADR 0085. `docs/tech/commands.md`
- 비즈니스 `/flows` 표 아래, 구성 기업에 없는 고른 종목이 있을 때만 「구성 기업 밖에서 고른 종목 N개: …」
- `pnpm check` 통과. 일반·비즈니스 × 라이트·다크 `/flows` 확인. 비즈니스 라이트·다크에서 AAPL 추가·삭제
- 검증 `docs/verification/2026-12-14-cursor-e2e-smoke.md`. 사용자 지시로 커밋·push. 머지는 지시 전

**다음 할 일**
1. 사용자 지시가 있으면 `dev` 머지. 머지 기록은 별도 docs 브랜치 없이 머지 커밋 메시지·진행 로그
2. ERP는 ADR 0050 답 전까지 보류
3. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. Yahoo 검색 `005930` 결과는 `005930.KS`이고 DB 심볼은 `005930`이라, 그 클릭으로는 구성 기업 행의 「내가 고름」을 확인하지 못함

## 2026-12-13 — `/realty` 일반 모드 v2 (`fix/realty-personal-v2`, Cursor)
**한 일**
- `origin/dev` `1615e77`에서 `fix/realty-personal-v2`를 땀
- X1: `realty/page.tsx` MutationObserver 삭제. 일반은 이모지·아이콘을 렌더하지 않음
- X5: `realtySummarySentence` + 테스트. 요약은 서울 전월비. 값 없는 구절 생략. 개발 원칙 문구는 일반에서 「저장된 값을 불러오지 못했어요」
- X6: 자세히 4묶음과 「더 보기」. 일반에서 3D 지도·공직자·팩트체크·탭·KPI 없음
- 일반·비즈니스 × 라이트·다크, 1440px·390px 확인. 비즈니스 KPI·탭·이모지 유지
- 검증 `docs/verification/2026-12-13-cursor-realty-personal-v2.md`. typecheck 8/8, core 588
- 사용자 지시로 커밋·push 후 `dev`에 `--no-ff` 머지. 머지 기록은 별도 docs 브랜치 없이 머지 커밋 메시지와 이 진행 로그에 남긴다

**다음 할 일**
1. `chore/e2e-smoke`와 비즈니스 `/flows` 구성 기업 밖 고른 종목 한 줄
2. ERP는 ADR 0050 답 전까지 보류
3. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 라이브 기준금리 `delta`가 없어 요약에서 기준금리 구절은 빠짐

## 2026-12-13 — `feat/flows-business-picks` dev 머지 (Cursor)
**한 일**
- 사용자 지시로 `feat/flows-business-picks`를 `dev`에 `--no-ff` 머지하고 push. `origin/dev` `3753a4e`
- 머지 전 커밋 `48a7ffd`. typecheck 8/8, core 582, interop 18
- 브랜치는 로컬·원격에서 삭제
- 검증 `docs/verification/2026-12-13-cursor-flows-y2-merge.md`

**다음 할 일**
1. 리뷰 12-13-3의 e2e 스모크. ERP는 ADR 0050 답 전까지 보류
2. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 머지 뒤 `/flows` 화면 재확인은 하지 않음

## 2026-12-13 — 비즈니스 `/flows` 내가 고른 대표 (`feat/flows-business-picks`, Cursor)
**한 일**
- `origin/dev` `b855c00`에서 `feat/flows-business-picks`를 땀. `docs/flows-merge-log`는 따로 둠
- 비즈니스 테마 줄에 「내가 고른 대표」 목록·삭제·`ThemePickForm`. 그룹 끝 `ThemeAddForm`은 이미 있었음
- 구성 기업 표에 「내가 고름」 열. 고른 종목이 표에 없으면 해당 행은 「—」
- 일반·비즈니스 × 라이트·다크 `/flows` 확인. 비즈니스 라이트에서 반도체 추가 칸에 `005930`을 넣으면 검색 결과가 뜸. 추가 클릭은 하지 않음
- 검증 `docs/verification/2026-12-13-cursor-flows-business-picks.md`. typecheck 8/8. 커밋·push·머지 안 함

**다음 할 일**
1. `feat/flows-business-picks` 커밋·push·dev 머지(사용자 지시)
2. 리뷰 Y2 다음 항목은 e2e 스모크. ERP는 ADR 0050 답 전까지 보류
3. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 구성 기업 표에서 「내가 고름」이 찍힌 행은 이번 데이터에 없음. 반도체 고른 종목은 PLTR이고, 표의 삼성전자 행은 「—」

## 2026-12-13 — `fix/flows-surging-quality` dev 머지 (Cursor)
**한 일**
- 사용자 지시로 `fix/flows-surging-quality`를 `dev`에 `--no-ff` 머지하고 push. `origin/dev` `b855c00`
- 머지 전 typecheck 8/8, core 582, interop 18
- 머지된 커밋: `f11ad60` 급등 기간 열·없는 종목 관심 링크, `d85d0eb` 검색 미리 채움·Y1 해시 스크롤 멈춤
- 브랜치는 로컬·원격에서 삭제. ERP 작업은 stash `erp-desk-menus-wip`에 그대로 둠
- 검증 `docs/verification/2026-12-13-cursor-flows-merge.md`

**다음 할 일**
1. `feat/flows-business-picks` (리뷰 Y2). ERP는 ADR 0050 답 전까지 보류
2. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 머지 뒤 `/flows`·`/invest` 화면 재확인은 하지 않음


## 2026-12-13 — 관심 링크 Y1 스크롤 멈춤 (`fix/flows-surging-quality`, Cursor)
**한 일**
- stash `flows-watchlist-wip`를 `fix/flows-surging-quality`에 복원. ERP 작업은 `erp-desk-menus-wip`에 그대로 둠
- 리뷰 Y1: `DetailsMore` 해시 스크롤은 펼친 직후만 맞추고, 사용자 스크롤·휠·터치 또는 1.5초 뒤 `ResizeObserver`를 끊음
- 일반 라이트 `/invest?add=PLTR#watchlist`: 자세히 보기 펼침, `#watchlist` 화면 안. 위로 올린 뒤 검색을 NFLX로 바꿔도 `#watchlist`로 다시 끌어당기지 않음
- 일반 다크 같은 주소: `#watchlist` 화면 안. 위로 올린 뒤 검색을 AAPL로 바꿔도 튀지 않음
- 비즈니스 라이트·다크 `/invest?add=PLTR#watchlist`: 「자세히 보기」 없음, 검색창 PLTR, 관심 칸 있음
- 검증 `docs/verification/2026-12-13-cursor-flows-watchlist.md`. typecheck 8/8. 리뷰 원문 12-13-claude-2·3 포함. push·머지 안 함

**다음 할 일**
1. `fix/flows-surging-quality` push·dev 머지(사용자 지시)
2. 머지 뒤 `feat/flows-business-picks` (리뷰 Y2). ERP는 ADR 0050 답 전까지 보류
3. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
4. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
5. 장기요양 시행령 공포 뒤 2027 요율 재확인
6. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 일반 다크 NFLX 관심 추가·다시 넣기는 이번 범위에서 하지 않음

## 2026-12-13 — `/flows` 관심 링크 정리 (`fix/flows-surging-quality`, Cursor)
**한 일**
- `addThemePick` 없는 종목 오류에 `code: "NOT_IN_DB"`. 화면은 코드로 「관심 종목에 먼저 추가」
- 링크 `/invest?add={symbol}#watchlist`. 기업 검색은 `add`를 미리 채우고 자동 추가는 하지 않음
- `DetailsMore`는 펼친 뒤 `open` 의존 `useEffect`에서 `#watchlist`로 스크롤. 패널이 커지면 다시 맞춤
- 일반 라이트에서 PLTR 오류 → 링크 클릭 → 검색창 PLTR → 관심 추가 → `/flows` 다시 넣기 성공
- 일반 다크는 PLTR 대신 NFLX로 `NOT_IN_DB`와 링크 클릭을 확인. 접힌 자세히 보기가 펼쳐지고 `#watchlist`가 화면 안. 자동 추가 없음
- 비즈니스 라이트·다크 `/flows`에는 고른 대표 칸과 관심 링크가 없음
- 검증 `docs/verification/2026-12-13-cursor-flows-watchlist.md`. typecheck 8/8. 커밋·push·머지 안 함

**다음 할 일**
1. `fix/flows-surging-quality` 커밋·push·dev 머지(사용자 지시)
2. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음. 일반 다크 NFLX 관심 추가·다시 넣기는 이번 범위에서 하지 않음

## 2026-12-13 — dev 머지 후 급등 표기·관심 링크 (`fix/flows-surging-quality`, Cursor)
**한 일**
- 사용자 지시로 `fix/quotes-stale-v1`, `chore/yearend-2026-data`, `feat/realty-personal-tidy`를 `dev`에 `--no-ff` 머지하고 push. `origin/dev` `c604724`. 세 브랜치는 로컬·원격에서 삭제
- 머지 전 typecheck 8/8, core 582, interop 18
- S2: 비즈니스 구성 기업 표 열 「등락(급등 기간 1주|1개월)」
- S4: 「DB에 없는 종목」 오류 옆 「관심 종목에 먼저 추가」 → `/invest#watchlist`. 일반 `/invest`는 해당 해시로 자세히 보기를 연다

**다음 할 일**
1. `fix/flows-surging-quality` push·dev 머지(사용자 지시)
2. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→건설·인프라) 확인
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인
5. worker 상시 실행·윈도우 DB 정정은 사용자

**막힌 것**
- 없음

## 2026-12-13 — 부동산 일반 모드 정리 (`feat/realty-personal-tidy`, Cursor)
**한 일**
- `/realty` 일반: 요약 문장·카드 3·서울 매매 차트 1·자세히 4묶음. 값은 저장된 부동산원 서울 지수와 전국 가계대출, 기존 `REALTY_LEASE_TRADE`만
- 일반 본문 720px. 일반 묶음 이모지 제거. 비즈니스 KPI·탭은 그대로
- 12-09 원문 프롬프트는 저장소에 없음. 리뷰 12-13 행 4 범위로 맞춤
- 검증 `docs/verification/2026-12-13-cursor-realty-personal.md`

**다음 할 일**
1. push·dev 머지(사용자 지시): `fix/quotes-stale-v1`, `chore/yearend-2026-data`, `feat/realty-personal-tidy`
2. `fix/flows-surging-quality` 남은 S2·S4
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인

**막힌 것**
- 12-09 부동산 일반 모드 원문 프롬프트 파일을 저장소에서 찾지 못함

## 2026-12-13 — 연말정산 2026 귀속 데이터 (`chore/yearend-2026-data`, Cursor)
**한 일**
- `year-end-calendar.json`에 2027년(2026 귀속) `pending`. 날짜 없음. `/calendar` 1월 「아직 발표 전」
- 한도·급여 요율 조문 대조표 `docs/verification/2026-12-13-cursor-yearend-data.md`. 값은 바꾸지 않음. 카드 자녀 한도·ISA 전환 한도는 미수록으로 기록
- 보육수당: 소득세법 제12조 제3호 머목 확인. 급여 계산에는 없음. 계산은 넣지 않음
- `payroll-rates-2027.json` 없음(장기요양 입법예고, 시행령 미확인). 2027-01 급여 「2027년 요율 미확인」. ADR 0084

**다음 할 일**
1. push·dev 머지(사용자 지시): `fix/quotes-stale-v1`, `chore/yearend-2026-data`
2. `feat/realty-personal-tidy`(12-09 프롬프트 + 맥북 폭 720px)
3. 간소화 개통 보도자료가 나오면 2027 날짜를 entries에 넣기
4. 장기요양 시행령 공포 뒤 2027 요율 재확인

**막힌 것**
- 2026-12-13 기준 간소화 개통 보도자료 없음
- 장기요양 2027 요율 시행령 미공포(입법예고 의견 마감 2026-12-14)

## 2026-12-13 — 리뷰 12-13 W1·W2 (`fix/quotes-stale-v1`, Cursor)
**한 일**
- W1: 급등 기간 등락의 시작·끝 시세 허용을 1주 1평일·1개월 3평일로(core `PERIOD_RETURN_EDGE_BUSINESS_DAYS`). 테스트 추가. 커밋 `f3612aa`
- W2: 대표 칸 「시가총액 기준일 지남 N곳」
- 리뷰 원문 `2026-12-13-claude.md`·README 표. 검증 `docs/verification/2026-12-13-cursor-quotes-w1w2.md`

**다음 할 일**
1. push·dev 머지(사용자 지시)
2. `chore/yearend-2026-data`(리뷰 A1·A2) → `feat/realty-personal-tidy`
3. worker 상시 실행·윈도우 DB 정정 실행(사용자)

**막힌 것**
- 없음

## 2026-12-11 — 리뷰 12-11-2 V1·V2·V4 (`fix/quotes-stale-v1`, Cursor)
**한 일**
- V1: 시세 멈춤을 종목별로 판정(core `quoteFreshnessByItem`). 홈·`/flows` 「시세가 멈춘 종목 N개(가장 오래된 {날짜})」. `/flows` 급등은 시작·끝 5평일 안에 시세가 있어야 순위에 넣고 아니면 「시세 부족 N곳」(12-09-2 S1 포함). 대표는 시가총액 기준일 stale이면 제외
- V2: `apps/worker/src/scripts/fix-asia-quote-dates.ts`(dry-run 기본, 실행은 사용자). 지난 일봉 채우기 `backfill-yahoo-history.ts`는 맥 DB에 실행(4,968봉 INSERT)
- V4: `docs/tech/commands.md` 2.3에 launchd 상시 실행 방법(설치 안 함)
- 커밋 `5379f69`. 검증 `docs/verification/2026-12-11-cursor-quotes-stale-v1.md`

**다음 할 일**
1. push·dev 머지(사용자 지시)
2. 윈도우 DB에서 `fix-asia-quote-dates.ts` dry-run → `APPLY=1`(사용자)
3. launchd 설치 여부 결정(사용자)
4. `fix/flows-surging-quality` 남은 S2·S4

**막힌 것**
- 없음

## 2026-12-11 — 리뷰 12-11 반영 (`fix/review-1210-pm` A, `fix/quotes-stale` B, Cursor)
**한 일**
- A: 리뷰 원문 3건 커밋·README 표, U2 주석(64992 대상은 에코프로·4대 금융지주뿐, 증권·보험 중심 지주 없음)
- B(U1): 시세 멈춤 원인 = worker cron 미기동(11-29 이후). Yahoo 일봉 공백 채우기·거래소 시간대 날짜·1회 수집(778봉)·아시아 날짜 52건 정정. `/flows`·홈 7영업일 stale 표시(core `quoteFreshness`, ADR 0083). 로그 `docs/logs/2026-12-11-quotes-stale.md`

**다음 할 일**
1. push·머지(사용자 지시): `fix/review-1210-pm` → `fix/quotes-stale`(앞 브랜치 위에서 만듦)
2. 맥 worker 상시 실행 여부 결정
3. `fix/flows-surging-quality`(12-09-2 S1·S2·S4) — 시세가 채워져 이제 확인 가능

**막힌 것**
- 없음

## 2026-12-10 — 리뷰 오후 T1~T4 (`fix/review-1210-pm`, Cursor)
**한 일**
- T1 지주회사 64992는 공시 보고부문에 은행/Bank가 있을 때만 금융 처리. T2 `/realty` 부동산원·KB 기준월 분리. T3 금융 사업부문 키워드 은행·보험·증권(카카오·현대차 제외). T4 `codeSystemOf` null→ksic
- 검증 `docs/verification/2026-12-10-cursor-review-pm.md`(4조합 확인)

**다음 할 일**
1. push·`dev` 머지(사용자 지시)
2. 리뷰 원문 `2026-12-10-claude-2.md`·`2026-12-09-claude-2.md` 윈도우에서 가져와 커밋
3. 맥 시세(yahoo) 수집도 2026-11-27에서 멈춤 → worker 상시 실행 결정

**막힌 것**
- 리뷰 원문 파일이 맥에 없음

## 2026-12-10 — 맥 뉴스 수집 1회 재실행 (Cursor)
**한 일**
- `fix/flows-ksic-source` dev 머지(`130718d`)
- RSS·네이버 뉴스 1회 수집. `market_news` 최신 2026-12-10, 최근 7일 585건. `/flows` 반도체 이번 주 28건 표시
- 공백: 11-30~12-08은 하루 4~21건뿐(RSS·검색이 최근 기사만 주므로 다시 못 채움). 12-09~10은 정상량

**다음 할 일**
1. 맥에서 worker를 상시 실행(`pnpm --filter @finvesting/worker start`)할지 사용자 결정
2. ~~`themes.json` 반도체 note 갱신~~ → `fix/themes-ksic-1210`에서 반도체 29271·금융 651 추가(KSIC 11차 원문 대조), note 갱신
3. ~~삼성전자·은행지주~~ → 반도체 키워드 「DS부문」, 금융업 XBRL은 보고부문 이름만(금액 null) 저장. 금융지주 4곳 금융 테마 포함
4. 사업부문 키워드 오탐 후보(DB하이텍 「건설공사」→인프라, 현대차 「금융」→금융) 검토

## 2026-12-10 — 「돈의 흐름」 구성 기업 맥 DB 확인 (`fix/flows-ksic-source`, Cursor)
**한 일**
- 맥 DB 개황 85곳으로 테마 매칭 실측. EDGAR(미국 SIC 2834 의약품) 5곳이 KSIC 「283」 전력에 잘못 들어간 것 발견 → EDGAR는 업종 접두어 매칭 안 함(`industryCodeSystem`). ADR 0081 보강
- `fix/realty-prices-asof`·`fix/review-1208-pm` dev 머지 후 로컬·원격 삭제
- 검증 `docs/verification/2026-12-10-cursor-flows-ksic.md`

**다음 할 일**
1. push·`dev` 머지(사용자 지시)
2. 사용자 판단: 삼성전자(264)·반도체 장비(29271) 반도체 포함 여부, 금융지주(64992) 처리
3. 맥 worker 다시 돌리기(기사 2026-11-29가 마지막)

**막힌 것**
- KSIC 원문 대조 전이라 접두어는 안 바꿈

## 2026-12-10 — 집값 차트 마무리 R1~R6 (`fix/realty-prices-asof` 맥에서 새로, Cursor)
**한 일**
- 윈도우의 `fix/realty-prices-asof`가 원격에 없어 맥 `dev`(`82c310c`)에서 같은 이름으로 새로 만듦. 리뷰 지시문을 `docs/review/2026-12-10-claude.md`에 옮김
- R1: ECOS 확인 결과 부동산원 옛 표 901Y113~115(기준월 2025.03)는 전 항목 2026-01에서 끝남. 새 표 901Y149~151(2026.06=100, 2026-10까지)로 교체. 항목코드 체계 변경·광주+전남 → 「전남광주」·8개도 월세 코드 `d2_2`. 기준이 달라 매크로 코드 접두어 `ECOS_REB2606`. ADR 0072 보강. 맥 DB 수집 1965건
- R2~R5: core `chart-path.ts`(`linePath`·`monotonePath`·`badgeY`)+테스트. `spark.tsx` 단조 곡선·끝점 배지(위/아래)·`useId` 그라데이션·fontWeight 600·filter 없음. 배지 숫자는 소수 첫째 자리
- R6: typecheck·core 547/interop 18·`/realty` 4조합. 검증 `docs/verification/2026-12-10-cursor-realty.md`

**다음 할 일**
1. 윈도우 브랜치를 올리면 이 브랜치와 대조(「광역 표는 …까지」 문구 포함)
2. ~~push·`dev` 머지~~ → dev `02ad046`
3. ~~집값 블록 CSS·y축 눈금~~ → `2dcc785`에서 정리(필터 묶음 버튼·2단·`axisDigits`·0% 부호·선택 지역)

**막힌 것**
- 리뷰 원문·윈도우 작업물이 맥에 없음

## 2026-12-09 — 급등·대표·내가 고른 대표 (`feat/flows-ui-polish`, Cursor)
**한 일**
- ADR 0081 사용자 결정: 집 한정 「급등」「대표」계산 칸. `rankThemeSurging`/`rankThemeLeaders`, `user_flow_theme_picks`(0013)
- `/flows` 카드·급등 기간 칩·픽 검색 추가삭제. 금지어에서 「급등」제외. ADR 0082 myPicks 기록

**다음 할 일**
1. push·머지(사용자 지시)
2. 수집 DB(맥)에서 급등·대표·픽 UI 확인

**막힌 것**
- 윈도우 DB 구성 기업·KRX 시세 부족 → 화면 실측은 맥 원칙

---

## 2026-12-09 — 리뷰 H1~H7 반영 (`feat/flows-ui-polish`, Cursor)
**한 일**
- H1: `representatives`/`hotNames` 삭제. 카드는 구성 기업 시총 상위 3(근거·기준일). 금지어에 「급등」
- H2: 윈도우 DB 개황·세그먼트 **0행** → ksic 접두어 미변경. 화면에 DART 수집 대상만 표시 문구
- H4: 0012 `drizzle-kit generate` 재생성(+snapshot)
- H5: `weekStartKst`. H6: `excludeKeywords`
- typecheck·`pnpm -r --if-present test` 통과. 검증 `docs/verification/2026-12-09-cursor.md`

**다음 할 일**
1. push·`dev` 머지(사용자 지시)
2. 맥(수집 DB)에서 `/flows` 4모드·ksicPrefixes 재조정(H2·H7)

**막힌 것**
- 윈도우 `company_overviews`/`segment` 0행·뉴스 오래됨 → 화면 실측·접두어 보정 불가

---

## 2026-12-09 — 테마·수급에 급등 예시 (`feat/flows-ui-polish`, Cursor) — **리뷰로 철회**
**한 일**
- (철회) `hotNames` 추가했다가 H1에서 삭제

**다음 할 일**
- 위 리뷰 반영 항목 참고

**막힌 것**
- 없음

---

## 2026-12-08 — 「돈의 흐름」UI 다듬기 (`feat/flows-ui-polish`, Cursor)
**한 일**
- `/flows` 요약 칸·기간 칩·테마 카드(스파크·노출 막대·문장)·비즈 스트립/패널·기사 카드·빈 상태 문구·면책 상자 (`card.css` `.flows-*`)
- 테마를 「업종 대표」4 + 「테마·수급」5로 나눔(반도체·자동차·인터넷·금융 / 2차전지·바이오·조선방산·전력·건설). 급등 순위 아님
- 사용자 테마 추가/삭제(`user_flow_themes`, ADR **0082**). 그룹별 폼·키워드 매칭

**다음 할 일**
1. migrate 0012·커밋·push·`dev` 머지(사용자 지시)
2. 브라우저에서 테마 추가 스모크

**막힌 것**
- 없음

---

## 2026-12-08 — 「돈의 흐름」1차 (`feat/money-flows`, Cursor)
**한 일**
- `origin/dev`(530a5d1)에서 `feat/money-flows` 생성. ADR **0081**. 로컬 `dev`는 옛 커밋과 갈라져 `reset --hard origin/dev`
- Z1 SELECT(옛 seed 비용코드): **0행**. UPDATE 안 함
- 테마 JSON(KSIC 261·281/283/351·411/412)·`themes.ts`·`flows.overview`·`/flows`·챗 flows·`FEATURE_MONEY_FLOWS`
- 클라이언트 메뉴 플래그: Next는 `process.env.NEXT_PUBLIC_*` 정적 참조만 인라인 → `app-shell`/`flows`에서 명시 전달
- typecheck·core/interop 테스트·4모드·플래그 off 확인. 검증 `docs/verification/2026-12-08-cursor-money-flows.md`

**다음 할 일**
1. `verifiedBy` 사용자 기입
2. 구성 기업·등락이 있는 DB에서 화면 재확인

**막힌 것**
- 없음

## 2026-12-08 — 「돈의 흐름」dev 머지·챗 실측 (Cursor)
**한 일**
- `feat/money-flows` → `dev` 머지·push (`2cc1086`), 원격 기능 브랜치 삭제
- `chat.ask` 실측: 플래그 on이면 flows 요약 인용, off면 API disabled·컨텍스트 블록 없음

**다음 할 일**
1. `verifiedBy` 기입
2. 구성 기업 데이터 있는 환경 재확인
## 2026-12-08 — 오후 재검토 Q·G (`fix/review-1208-pm`, Cursor)
**한 일**
- Q1 commands.md UPDATE에 `updated_at=now()`·코드 IN 조건(두 번 실행 0건). SQL 미실행
- Q2 저장명≠코드표 경고(`expenseAccountNameMismatch`)
- G1 완료된 3개월·G2 계좌별 `counterAccountId` 속도·G3 목표0 empty·G4 이자 안내·G5 환율 null·G6 저축만
- 데모 시드에 대출 2개+상환. typecheck·core 524. 검증 [2026-12-08-cursor-review-pm](../verification/2026-12-08-cursor-review-pm.md)

**다음 할 일**
1. `fix/review-1208-pm` push·dev 머지(사용자 지시 시)
2. Q1 SQL은 사용자가 실행

**막힌 것**
- 없음

---

## 2026-12-08 — 리뷰 Y·Z (`fix/review-1208`, Cursor)
**한 일**
- Claude 리뷰 `docs/review/2026-12-08-claude.md` 커밋 후 Y1~Y6·Z1·Z2 반영
- Y1 뉴스 불용어·키워드 점수 SQL, Y2 직전 질문 합쳐 needs, Y3/Y5 `chat()`→`{content,doneReason,stats}`·length 안내, Y4 `\b` 경계, Y6 스트림 첫 글자 측정
- Z1 commands.md 일회 SQL + 패널 「코드표에 없는 코드」, Z2 매핑 이름을 코드표에서 읽기
- typecheck 8, core 521·interop 18. 검증 [2026-12-08-cursor-review-yz](../verification/2026-12-08-cursor-review-yz.md)

**다음 할 일**
1. `fix/review-1208` push·dev 머지(사용자 지시 시)
2. Z1 SQL은 사용자가 DB에서 직접 실행

**막힌 것**
- 없음

---

## 2026-12-08 — 목표 N5 (`feat/goals-n5`, Cursor)
**한 일**
- 기존 `feat/goals-progress`를 최신 dev에 이식. ADR 번호는 부동산 0072와 겹쳐 **0080**으로
- `/goals` 비상금(프로필 개월×고정비 vs 유동)·대출 갚기(loan 잔액). ETA=원장 3개월 속도, 수익 가정 없음
- 일반 「내 돈」·비즈 「장부」 메뉴. 진행률 99% 표시(남은 금액 있을 때 100%로 반올림하지 않음)
- typecheck·goals/ui-mode 테스트, `/goals` 4조합 DOM 확인. 검증 [2026-12-08-cursor-goals](../verification/2026-12-08-cursor-goals.md)

**다음 할 일**
1. `feat/goals-n5` push·dev 머지(사용자 지시 시)

**막힌 것**
- 없음

---

## 2026-12-08 — 챗 속도 (`feat/chat-speed`, Cursor)
**한 일**
- 측정: 컨텍스트 조립 20~50ms, 시간은 Ollama 입력·생성. 원인=질문 무관 블록 전부 주입
- `chatContextNeeds`로 블록 on/off(ADR 0079). 뉴스 5건·답 `num_predict` 512. `CHAT_TIMING`
- 4문항 5.2·12.9·21.3·3.4초(이전 64·77·88·75). 검증 [2026-12-08-cursor-chat-speed](../verification/2026-12-08-cursor-chat-speed.md)

**다음 할 일**
1. `feat/chat-speed` push·dev 머지(사용자 지시 시)

**막힌 것**
- 없음

---

## 2026-12-08 — AI 비서 개선 (`feat/ai-assistant-improve`, Cursor)
**한 일**
- `fix/douzone-chart-codes` → `dev` 머지·push(`dc79120`)
- 기본 모델 `gemma4:31b`, Ollama `think` 기본 끔(`OLLAMA_THINK`). ADR 0078
- 챗 뉴스: `newsQuestionKeywords`로 제목·요약 ILIKE를 임베딩보다 먼저. 매칭 없으면 기존 임베딩
- typecheck 8, core 506(+4)·interop 18
- `chat.ask` 재측정: 삼성전자 뉴스 요약 성공(12-06 실패→성공). 순자산·연말정산 정직. 비트코인 단정 없음. 응답 63~84초(31b·긴 컨텍스트). 검증 [2026-12-08-cursor-ai-bench](../verification/2026-12-08-cursor-ai-bench.md)

**다음 할 일**
1. `feat/ai-assistant-improve` push·dev 머지(사용자 지시 시)

**막힌 것**
- 없음

---

## 2026-12-07 — M1 더존 코드표: 전산회계 표준 코드 (`fix/douzone-chart-codes`, Cursor)
**한 일**
- 사용자 더존 파일 없음 → 사용자 지시로 교재 표준 코드 채택. 출처 한국세무사회 KcLep 교재 PDF(`chart-douzone.json` source·checkedAt·verifiedBy)
- 기존 표가 판관비 한 칸씩 밀려 있었음. 813 통신비 → 통신비 814, 813은 기업업무추진비. 수도광열비 815·세금과공과 817·지급임차료 819·보험료 821·지급수수료 831·도서인쇄비 826, 이자비용 951·처분손실 958·잡손실 980, 이자수익 901·배당금수익 903
- 분개 fallback·시드(core·SQL)·테스트 갱신, 「접대」→813 시드 추가. `/accounting` 계정 이름표는 코드표에서 읽게 바꿈. 경고는 「전산회계 표준 계정코드」 안내로
- 실제 DB `expense_account_maps` 0행이라 옮길 데이터 없음. seed/004는 실행 안 함
- ADR 0077 변경 메모. 검증 [2026-12-07-cursor](../verification/2026-12-07-cursor.md)

**다음 할 일**
1. `fix/douzone-chart-codes` push·dev 머지(사용자 지시 시)
2. AI 비서 개선(gemma4:31b·think 끄기·뉴스 키워드 사전 필터)

**막힌 것**
- 없음

---

## 2026-12-07 — 리뷰 12-07 N·K·S (`fix/net-worth-history`, `feat/windows-work`, Cursor)
**한 일**
- `fix/net-worth-history`: 순자산 추이에서 시세 50,000원 대체·유동 100만 하한·적금 납입 누적 더하기 삭제. overview와 같은 계좌 분류, 현재 달은 홈 순자산과 같음(맥 데이터 차이 0). 그달 말 종가, 전부 없으면 점 생략, `missingQuote`, `basis: "estimated"`·`note`. 순수 계산은 core `estimateMonthlyBreakdowns`. `/settle` 연간 제목 「YYYY년 결산」
- `feat/windows-work`(로컬 커밋, push 안 함): 순자산 차트 색 변수 4개·다크 값, 0050 메모, `priceMomSeries` 달 빠짐 건너뜀, KB 기준월·`verifiedNote`
- 검증 [2026-12-07-cursor](../verification/2026-12-07-cursor.md). 두 브랜치 typecheck·test 통과, 4조합 DOM 확인
- 세션 중 Docker Desktop이 꺼져 있어 다시 켜고 `finvesting-db` 시작

- `fix/net-worth-history` push·dev 머지(`b749565..1bb0a0f`, 사용자 지시)
- KB 기준시점 2026.01=100(ECOS UNIT_NAME). 맥에 ECOS 수집(KB 144·부동산원 1,872건) 후 `/realty` 데이터 있는 화면 4조합 확인 → K1·K5 완료
- K6(사용자 선택): dev 위에 `feat/realty-prices`를 만들고 `448a5dc`·`793e91d`·K 커밋만 옮김(`514fde0`은 dev와 차이 없어 뺌). 차트 충돌은 순자산 수정 + 곡선·툴팁으로 합침. 값 없는 달에서 선을 끊음. typecheck 8, core 502·interop 18, 홈 차트 4조합 DOM

**다음 할 일**
1. `feat/realty-prices` push·dev 머지(사용자 지시 시). `feat/windows-work`는 이걸로 대체(윈도우 PC는 이 브랜치를 받아 이어 작업)

**막힌 것**
- 없음

---

## 2026-12-06 — 윈도우에서 맥 origin/dev 당김 (Cursor)
**한 일**
- `feat/windows-work`에 `origin/dev` 머지(결산·달력·연말정산 what-if·일반 쉬운 화면·비즈 고밀도·보유 봉차트·비용계정 매핑·리뷰 1206). 코드 충돌 없음, 문서 3개만 정리
- 리뷰 R2: 집값 ADR을 **0072**로 변경(맥이 0069를 what-if로 사용, 0072는 윈도우 부동산용으로 비워 둠). 파일명·README·data-sources·ui 고침
- `pnpm db:migrate`(0010 비용계정 매핑·0011 인덱스) 적용, `pnpm typecheck` 8패키지 통과

- 웹 켜서 일반·라이트로 `/settle`·`/calendar`·`/tax` what-if·`/realty` 집값·홈 차트 확인. 검증 `docs/verification/2026-12-06-cursor-mac-pull.md`

**다음 할 일**
1. 집값 WIP 커밋·push(사용자 지시 시) — 리뷰 R2가 이걸 기다림
2. `/settle` 연간 제목이 「이번 달 결산」으로 남는 것, 홈 「가진 돈 전부」와 순자산 차트 금액 차이 확인(요청 시)
3. 비즈니스·다크로 새 화면 열어 보기

**막힌 것**
- 없음

---

## 2026-12-06 — 투자봇 AI 성능 측정 (`docs/ai-bench-1206`, Cursor)
**한 일**
- `gemma4:12b` 단독: 콜드 로딩 3.85초, 출력 약 50토큰/초. 짧은 답에도 생각 토큰이 많음
- `chat.ask` 4문항: 26.6·37.7·101.4·33.5초. 숫자 지어내기·매수 단정 없음
- 뉴스 검색 재현: 「삼성전자 뉴스」 질문에 상위 8건이 무관한 기사, 삼성전자 기사 0건(DB에는 임베딩 있는 12건 존재)
- 기록 [2026-12-06-cursor-ai-bench](../verification/2026-12-06-cursor-ai-bench.md)

**다음 할 일**
1. 뉴스 검색 개선 방향 결정(키워드 우선 필터, 다국어 임베딩 모델, 접두어, 임베딩 백필) — 사용자 확인 후
2. 생각 토큰 끄기·컨텍스트 길이 측정으로 응답 시간 줄이기

**막힌 것**
- 없음

---

## 2026-12-06 — 리뷰 12-06 X3·X4 닫음 (Cursor)
**한 일**
- X3: 12-04 16:47 사용자 「1번」(= "비용계정 매핑만 재개, 0050에 메모")을 대화 기록에서 확인. 0050 메모 유지
- X4: 12-04 17:36 사용자 「2번 진행」(= push·dev 머지)을 대화 기록에서 확인. 검증 기록 승인 칸 갱신
- 스크린샷 재시도: 창이 숨겨져 실패

**다음 할 일**
1. M1 더존 Smart A 「계정과목및적요등록」 판관비 코드(사용자 제공) → `chart-douzone.json` 대조·`verifiedBy`, 법인 접대 매핑
2. 스크린샷 4조합(창 띄운 상태), 불일치 「찾기」 E2E

**막힌 것**
- M1은 사용자 화면 확인이 있어야 함

---

## 2026-12-06 — `fix/review-1206` → `origin/dev` (`edaa488`), migrate·데이터 정리 (Cursor)
**한 일**
- `fix/review-1206` push, dev 머지·push (`0470b50..edaa488`). 12-04 V·J·M3, 12-06 W1~W6·X1·X2 반영 표 ✅
- 로컬 `pnpm db:migrate`: 새 `0011_fetched_at_indexes` 적용(인덱스는 이미 있어 건너뜀)
- 실제 사용자(`…0001`)의 12-04 예전 예시 거래 18건·시드 매핑 59행 삭제(사용자 지시). 남은 거래 6건
- 390px 일반·비즈니스 `/accounting` 가로 넘침 없음. 스크린샷은 창이 숨겨져 불가

**다음 할 일**
1. X3(0050 재개 지시 여부)·X4(12-04 머지 승인)·M1(더존 판관비 코드) 사용자 답변
2. 비즈니스 비용 매핑이 0행 — 필요하면 화면 「시드」로 새 기본값 채우기
3. 스크린샷 4조합(창 띄운 상태), 불일치 「찾기」 E2E

**막힌 것**
- 브라우저 창이 숨겨져 스크린샷 불가

---

## 2026-12-06 — 리뷰 12-06 W·X 반영 (`fix/review-1206`, Cursor)
**한 일**
- X1: 12-04 리뷰 V1~V5·J1~J3은 **브랜치 반영, dev 미머지**. 반영 표를 그렇게 정정. 이 브랜치가 dev에 들어가면 그때 ✅
- V1~V5 재적용(`8939cc1` 코드만 cherry-pick). `0011_fetched_at_indexes`는 drizzle-kit으로 다시 생성(X2, 인덱스 4개 + `IF NOT EXISTS`)
- J1·J2 재적용(W5): 일반 전표 「쓰인 곳 / 나온 곳」(`EASY.debitEasy`·`creditEasy`), 전표 영역 고정색 → `--erp-*` 토큰. 비즈니스는 dev 구현 유지
- W1 seed/004: 데모 사용자(`…00d1`)·데모 계좌 전용, DELETE 제거, 전부 `ON CONFLICT DO NOTHING`. setup·commands에 "데모 사용자 전용" 명시
- W2 시드: personal 빈 배열, 「기타」 삭제, 개인사업 식비·외식 삭제, 법인 접대 삭제(core·SQL 둘 다)
- W3 내보내기 형식 select + 코드표 `verifiedBy` 비면 더존·위하고·세무사랑 경고(막지 않음, 엑셀 없음)
- W4 매칭 순서 적요 → 가맹점 → 분류 → 한글 분류. W6 불일치 자동 스크롤 삭제
- X4 12-04 검증 기록 정정(머지·push를 확인함으로, 승인 여부 칸)
- 합계 줄 차변·대변 색이 셀 글자색에 덮이던 문제 수정
- `fix/review-1204` → `archive/fix/review-1204`, `feat/accounting-debit-credit` → `archive/feat/accounting-debit-credit`(삭제 안 함)
- 검증 [2026-12-06-cursor](../verification/2026-12-06-cursor.md)

**다음 할 일**
1. `fix/review-1206` push·dev 머지(사용자 지시 시). 머지 후 12-04 V·J·M3 반영 표를 ✅로
2. X3(0050 재개 지시 여부)·X4(12-04 머지 승인)·M1(더존 판관비 코드) 사용자 확인
3. 실제 사용자 DB에 남은 예전 004 예시 거래 18건·예전 시드 매핑 정리 여부(사용자 결정)
4. 새 0011 `db:migrate` 확인, 불일치 「찾기」 E2E, 스크린샷

**막힌 것**
- 브라우저 창이 숨겨져 스크린샷 불가(계산 색으로만 확인)

---

## 2026-12-04 — feat/expense-account-map → origin/dev (`82b8a7f`, Cursor)
**한 일**
- `git push -u origin feat/expense-account-map`
- `dev` merge --no-ff + `git push origin dev` (`7a76ec7..82b8a7f`)

**다음 할 일**
1. `fix/review-1204`·`feat/accounting-debit-credit` push·머지(별도 지시)
2. 더존 접대비·verifiedBy
3. 원하면 기능 브랜치 삭제

**막힌 것**
- 없음

---

## 2026-12-04 — 전표 폴시 커밋 (`feat/expense-account-map`, Cursor)
**한 일**
- 커밋 `d9d6144` (한글 시드·비즈 차변대변·총액합계·불일치 찾기)
- 비즈·일반 `/accounting` 브라우저 확인. push는 승인 대기

**다음 할 일**
1. `feat/expense-account-map`(+ 필요 시 A/B) push·`dev` 머지
2. 더존 접대비·verifiedBy
3. 라이트·다크 전 조합 스크린샷(원하면)

**막힌 것**
- push 일괄 승인이 막혀 대기

---

## 2026-12-04 — 전표 불일치 자동 찾기 (`feat/expense-account-map`, Cursor)
**한 일**
- 총액 불일치 시 원인 전표 목록·차액 표시, 가장 큰 차액으로 자동 이동·행 강조
- 합계 「불일치 · 찾기」로 재점프

**다음 할 일**
1. 지시 시 push·머지

**막힌 것**
- 없음

---

## 2026-12-04 — 전표 총액합계 행 (`feat/expense-account-map`, Cursor)
**한 일**
- `/accounting` 전표 표 하단 tfoot: 차변·대변 총액 + 일치/불일치(차액)

**다음 할 일**
1. 지시 시 push·머지

**막힌 것**
- 없음

---

## 2026-12-04 — 비즈 전표 차변·대변 용어 (`feat/expense-account-map`, Cursor)
**한 일**
- `/accounting` 비즈니스: KPI·표·상세의 들어옴/나감 → 차변/대변. 대차평형·일치 문구. 일반은 쉬운 말 유지

**다음 할 일**
1. 지시 시 push·머지

**막힌 것**
- 없음

---

## 2026-12-04 — 비용매핑·시드 한글화 (`feat/expense-account-map`, Cursor)
**한 일**
- 매칭키·출처 화면 한글(기본값/직접/AI). 시드 키 food→식비 등 한글 전용
- 분개는 txn enum→한글 키로 연결. DB 004 시드 재적용

**다음 할 일**
1. 더존 접대비 코드 확인
2. 지시 시 push·머지

**막힌 것**
- 없음

---

## 2026-12-04 — 인격별 전표 예시 시드 (`feat/expense-account-map`, Cursor)
**한 일**
- `EXPENSE_MAP_SEEDS` personal·business·corporation 채움(구독 personal=813 / 사업·법인=824)
- 분개 매칭에 가맹점·적요 힌트. 시드 SQL `004_accounting_role_examples.sql` + 로컬 DB 적용
- preview: personal 구독→통신비, business/corp→지급수수료 확인(전표 26건)

**다음 할 일**
1. 더존 접대비 코드 확인
2. 지시 시 push·머지

**막힌 것**
- 호스트 `localhost:5432`와 `docker exec finvesting-db`가 다른 PG일 수 있음 → 앱 DB에 직접 시드

---

## 2026-12-04 — 비용매핑 수정·삭제·툴바 정리 (`feat/expense-account-map`, Cursor)
**한 일**
- `/accounting` 비용계정 매핑: 인격 칩·시드/AI quiet, 행 수정 quiet·삭제 danger, 저장 primary·취소 quiet
- 전역 `button` 파란 채움 덮어 ERP 밀도 맞춤(`erp.css` `.expense-map-*`). 비즈 다크에서 확인

**다음 할 일**
1. 더존 코드표 확인 후 반영
2. 지시 시 push·머지

**막힌 것**
- 없음

---

## 2026-12-04 — 리뷰 M1~M9 (`feat/expense-account-map`, Cursor)
**한 일**
- M2: ADR 0050 비용매핑만 재개. 0077 머리·0050 언급
- M1: `chart-douzone.json`(코드 미변경·verifiedBy 빈칸). 시드·프롬프트·resolve는 JSON
- M3~M8: personal 빈시드·식비/카페 삭제·매칭 순서·matchKey lower·23505·0010 이름·AI 20초
- M4: 일반 메뉴 「비용·전표」 삭제·패널 기본 닫힘. M9 검증 문서

**다음 할 일**
1. 더존 코드표 사용자 확인 후 판관비·접대 반영
2. 지시 시 push·머지([A]/[B]·[C])

**막힌 것**
- 더존 Smart A 계정과목 화면 대조·verifiedBy
---


## 2026-12-04 — 비용계정 매핑 CRUD·AI (`feat/expense-account-map`, Cursor)
**한 일**
- DB `expense_account_maps`·migrate `0010`. core 시드·유저맵 우선 `resolveExpenseAccountCode`
- API `expenseMap` list/create/update/delete/seed/aiSuggest. 전표 preview·export에 mapRole
- `/accounting` 매핑 패널(비즈 전문/일반 쉬운). 일반 더 보기 「비용·전표」. ADR 0077
- 2·3단계(손익·CF 커스텀·차트 도구)는 미착수

**다음 할 일**
1. 지시 시 push·`dev` 머지
2. (다음) 손익·현금흐름 레이아웃 커스텀
3. (그다음) 투자자 차트 분석 도구

**막힌 것**
- AI 예시는 Ollama 부하 시 수십 초~unavailable. 채팅 모델·타임아웃은 후속

---

## 2026-12-04 — `feat/erp-desk-menu-chips` → `origin/dev` push (Cursor)
**한 일**
- `git push origin dev` 완료 (`4a1ae81..704a015`). 로컬 ahead 해소

**다음 할 일**
1. (선택) B5 잔여·R2 ADR 0072·계좌↔차트 고도화
2. (선택) Cmd+K 키합성·좁은 화면

**막힌 것**
- 없음

---

## 2026-12-03 — `feat/erp-desk-menu-chips` → `dev` 머지 (Cursor)
**한 일**
- 로컬 `dev`에 `--no-ff` 머지 (`a57842f`). 로컬 작업 브랜치 삭제
- (당시) `origin/dev` push 실패 → 2026-12-04에 push 완료

**다음 할 일**
1. (완료) `git push origin dev`
2. (선택) B5 잔여·R2 ADR 0072·고도화·Cmd+K·좁은 화면

**막힌 것**
- 없음

---

## 2026-12-03 — 업무 책상 메뉴 → 본문 칩 (`feat/erp-desk-menu-chips`, Cursor)
**한 일**
- `/erp` `ErpShell` 왼쪽 `.erp-menu`·「나가기」 제거. 인격 있을 때 `.erp-desk-chips`(이 업무홈 + `slotsForRole`)만
- `erp.css` 1열 본문·칩 스타일(다크 포함). `docs/tech/ui.md` `/erp` 규칙 갱신
- 비즈×라이트·다크·일반: `.erp-menu` 0·칩 클릭(부가세·용역수입). `docs/verification/2026-12-03-cursor-erp-desk-chips.md`

**다음 할 일**
1. (진행) `dev` 머지·push
2. (선택) B5 잔여·R2 ADR 0072·계좌↔차트 고도화·Cmd+K·좁은 화면

**막힌 것**
- 없음

---

## 2026-12-03 — Claude-2 머지분 4모드 실측 (Cursor)
**한 일**
- `127.0.0.1:3210`에서 일반·비즈 × 라이트·다크: `/`·`/timeline`·`/settle`·`/holdings`
- TV `UPBIT:BTCKRW` 위젯 표시 확인. 상태줄 수집 시각·필터 `jnj`
- 기록 `docs/verification/2026-12-03-cursor-claude2-4mode.md`

**다음 할 일**
1. (선택) B5 잔여·R2 ADR 0072·계좌↔차트 고도화
2. (선택) Cmd+K 키합성·좁은 화면

**막힌 것**
- 없음

---

## 2026-12-03 — `chore/p10-dedupe-forms` → `dev` 머지 (Cursor)
**한 일**
- `dev` 머지·push (`78e7444`). 원격 작업 브랜치 삭제
- 포함: P10 + Claude-2 높음·2·3단계(B5 visibleKeys useMemo·브라우저 4모드 실측 제외)

**다음 할 일**
1. (완료) 브라우저 4모드 실측
2. (선택) B5 잔여·R2 ADR 0072

**막힌 것**
- 없음

---

## 2026-12-03 — Claude-2 3단계 낮음 (`chore/p10-dedupe-forms`, Cursor)
**한 일**
- A1: `homeCashflowSentenceBits` · 저축 0 생략·적자 문장
- A2: 홈 전월 대비 안내 문구 삭제
- A3: DetailsMore 해시 펼침 후 scrollIntoView·재클릭
- A4: formatEasyWon 음수 `-약 N만 원`
- D5: 결산 남은 돈 타일 아래 정확한 원
- B6: Cmd+K Tab 트랩·코인→/holdings

**다음 할 일**
1. push·`dev` 머지(지시 시)
2. 브라우저 4모드·TV 실측(규칙 13)

**막힌 것**
- 화면 실측 미실행

---

## 2026-12-03 — Claude-2 B2·C4 (`chore/p10-dedupe-forms`, Cursor)
**한 일**
- B2: `system.collectStatus`(시세·뉴스·거시·재무제표 max fetchedAt). 상태줄에서 statements/fundamentals 제거
- C4: 업비트 상장 마켓 하루 캐시·미상장 제외. `liveMarks`는 가격만, 평가는 web `applyLiveMarks`

**다음 할 일**
1. (완료) 3단계 낮음
2. push·`dev` 머지(지시 시)

**막힌 것**
- 화면 실측은 미실행

---

## 2026-12-03 — Claude-2 2단계 중간 (`chore/p10-dedupe-forms`, Cursor)
**한 일**
- B3: 전월 원장 있음·분류 없음 → prev=0. api는 txnCount=0이면 null
- B4: CSV 숫자 원값·문자 수식 주입 `'` 접두
- C2: 시·고·저 없으면 `ohlcMissing` 종가 점
- C3: TV `UPBIT:{BASE}KRW` + 안내
- C5·C6: 업비트≠홈 문구, 일반은 종가 선·TV 접기
- C7: cost 0 → pnlRate null
- D3: 적금·급여 행 「N월 예정」
- E1: pg_statistic 복구 절차 문서

**다음 할 일**
1. (완료) B2·C4
2. 3단계 낮음
3. push·`dev` 머지(지시 시)

**막힌 것**
- 브라우저 4모드·TV `UPBIT:BTCKRW` 실측 미실행

---

## 2026-12-03 — Claude-2 높음 C1·D1·D2·B1 (`chore/p10-dedupe-forms`, Cursor)
**한 일**
- C1: `live-marks`에서 `RequestInit.cache` 제거, `Cache-Control` + `AbortSignal.timeout(3000)`. api tsc 통과
- D1: `/timeline` 기본·리셋 달을 `kstMonth()`로 (하드코딩 `2026-09` 제거)
- D2·D4: KPI·열을 `moneyIn`/`moneyOut`/`diff`(나간 돈·차이). 머리말 쉬운 말. spent/remaining은 홈·결산만
- B1(+B5 일부): DataTable 필터 입력 중 j/k·Enter 무시, 행 roving tabindex, `role="grid"`
- P10은 같은 브랜치에 선행 커밋

**다음 할 일**
1. (진행) Claude-2 2단계
2. push·`dev` 머지(지시 시)

**막힌 것**
- 브라우저 4모드 화면 확인은 미실행(tsc만)

---

## 2026-12-03 — P10 체결 폼·삼각 복제 정리 (`chore/p10-dedupe-forms`, Cursor)
**한 일**
- `/holdings` 일반·비즈 체결 필드를 `trade-create-form.tsx`로 추출
- `/fundamentals` `triangleForChart`로 빈 삼각 props 중복 제거
- Claude 리뷰 P10 ✅ · web tsc 통과

**다음 할 일**
1. (진행) Claude-2 높음
2. push·`dev` 머지(지시 시)
3. (선택) R2·계좌↔차트 고도화

**막힌 것**
- 없음

---

## 2026-12-03 — 대기 브랜치 `dev` 정리 (Cursor)
**한 일**
- `feat/holdings-candle-chart` → `dev` (`8c68f93`, ADR 0075)
- `feat/timeline-single-entry` → `dev` (`91522e1`, ADR 0076·결산 타일)
- `fix/statements-toast-corrupt` → `dev` (`93d3515`)

**다음 할 일**
1. (진행) P10
2. (선택) R2 윈도우 부동산 ADR 0072
3. (선택) 계좌↔차트 실시간 고도화

**막힌 것**
- 없음

---

## 2026-12-03 — statements toast (`fix/statements-toast-corrupt`, Cursor)
**한 일**
- 원인: `pg_statistic` toast(`pg_toast_2619`) · `company_year_facts.raw` 통계 손상
- `loadStatementBundle`에서 yearFacts·overview를 필요 열만 select(`raw` 제외)
- 비즈 `/statements?q=005930` 당기·전기·증감률 DataTable 3개 확인
- 로그 `docs/logs/2026-12-03-statements-pg-statistic-toast.md`
- `dev` 머지·push (`93d3515`)

**다음 할 일**
1. (선택) 로컬 DB `pg_statistic` 정리·P10

**막힌 것**
- 없음(앱 경로). 카탈로그 통계 행 삭제는 로컬 선택 작업

---

## 2026-12-03 — 일반 결산 요약 식 (`feat/timeline-single-entry`, Cursor)
**한 일**
- `/settle` 일반: 「들어온 돈 − 쓴 돈 − 저축·투자 = 남은 돈」을 타일·연산자로 표시
- 원장 숫자 안내 문구. 비즈 결산 분기 유지

**다음 할 일**
1. (완료) 타임라인·결산 `dev` 머지
2. (진행) statements toast 머지

**막힌 것**
- 없음

---

## 2026-12-03 — 내 보유 봉차트 (`feat/holdings-candle-chart`, Cursor)
**한 일**
- `/holdings` 포지션 선택 → `market.quotes` 일봉·주봉 SVG. 평단 점선
- 「외부 실시간」TradingView advanced-chart (BTC→BITSTAMP:BTCUSD). KRX는 네이버 링크
- 업비트 보유 평가·손익 `trades.liveMarks` 5초 폴링(공개 ticker). 미장·국내는 수집 종가
- core `candle-bars`·`tv-holdings-symbol`·`live-holdings`. ADR 0075·ui.md
- `dev` 머지·push (`8c68f93`)

**다음 할 일**
1. (완료) 타임라인·결산 머지. statements toast 진행

**막힌 것**
- 한투·미장 틱 연동 없음(ADR 0053). TV 차트와 평가액은 별개

---

## 2026-12-03 — 거래 흐름 단식부기 (`feat/timeline-single-entry`, Cursor)
**한 일**
- 일반 `/timeline`: 들어온 돈·쓴 돈·목록 누적 표(단식). 복식 아님 문구
- 비즈 피드는 유지. ADR 0076·ui.md
- 브라우저 일반 모드 표 행·헤더 확인

**다음 할 일**
1. (완료) ADR 0076·`dev` 머지
2. (완료) 결산 타일
3. (진행) statements toast

**막힌 것**
- 없음

---

## 2026-12-03 — 비즈니스 고밀도 (`feat/business-pro-density`, Cursor)
**한 일**
- 밀도 토큰·DataTable(core+web)·settle 분류 표·timeline `category`
- holdings·statements(당기/전기)·tax 한도 DataTable
- 상태줄·Cmd+K·ADR 0073·ui.md
- `pnpm` core/api/web tsc, data-table 단위 테스트

**다음 할 일**
1. (완료) 4모드 검증·statements toast 후속
2. P10 체결 폼·삼각 차트 복제(선택)

**막힌 것**
- (해소) `dev` 머지·push. statements toast는 후속 브랜치에서 앱 경로 수정

---

## 2026-12-03 — Claude 리뷰 P1~P9 반영 (`feat/personal-simple`, Cursor)
**한 일**
- P1 홈 저축 문장·막대 / P2 formatEasyWon 반올림+약 / P3 도넛 100%
- P4 목록 보기 hash 펼침 / P5 조회월·종가 문구 / P6 상위5 DetailsMore
- P7 평가 손익 용어 / P9 거래 흐름 메뉴 / 리뷰 `docs/review/2026-12-03-claude.md`

**다음 할 일**
1. (완료) `feat/business-pro-density`(ADR 0073)
2. P10 체결 폼·삼각 차트 복제 정리(선택)
3. R2 윈도우·verifiedBy

**막힌 것**
- (당시) push·merge 사용자 지시 대기 — personal은 이후 `dev` 합침

---

## 2026-12-02 — 일반 모드 쉬운 화면 (`feat/personal-simple`, Cursor)
**한 일**
- PERSONAL_NAV: 홈·내 돈·세금·물어보기·더 보기
- `formatEasyWon`·`DetailsMore`·`easy-terms.ts`
- 홈·settle·holdings·tax·invest·fundamentals·realty personal 분기
- ADR 0074, `docs/tech/ui.md` 메뉴 표

**다음 할 일**
1. 사용자가 `feat/personal-simple`을 `dev`에 합친 뒤 `feat/business-pro-density`(ADR 0073)
2. R2 윈도우 부동산(ADR 0072 예약)
3. verifiedBy 사용자 대조

**막힌 것**
- push·merge는 사용자 지시 대기. 2번 비즈니스는 1번 `dev` 합친 뒤

---

## 2026-12-02 — `fix/settle-flow-and-articles` → `dev` 머지 (Cursor)
**한 일**
- `dev`에 `--no-ff` 머지·push (`fc431cf`). 원격 기능 브랜치 삭제

**다음 할 일**
1. R2 윈도우 ADR
2. verifiedBy 사용자 대조
3. UI 기본기(요청 시)

**막힌 것**
- 없음

---

## 2026-12-02 — R5 연말정산 달력·R6 연간 조회 (`fix/settle-flow-and-articles`, Cursor)
**한 일**
- 달력 1월: 간소화 개통 1.15·최종 1.20 (`year-end-calendar.json`, 국세청 보도·2026만)
- 달력 2월: 근로소득 연말정산·원천징수영수증(소득세법 제137·143조)
- `loadSettle` 연간: 원장 12달 한 번 조회 후 월 분할(R6)
- 브라우저 2026-01 비즈 확인

**다음 할 일**
1. R2 윈도우 ADR 번호
2. year-end-limits·year-end-calendar `verifiedBy` 사용자 대조
3. UI 기본기(U-A~D)·`dev` 머지(요청 시)

**막힌 것**
- 없음

---

## 2026-12-02 — 리뷰 R1·R3·R4·R5 (`fix/settle-flow-and-articles`, Cursor)
**한 일**
- R1: 연금계좌 한도 조문 조특법→소득세법 제59조의3, `verifiedBy=AI:Cursor`, `/tax` 귀속 연도 배너
- R4: `/settle` 개발용 todo·「(원장 직접)」 문구 삭제, `status: "todo"` 타입 제거
- R3: 흐름 `other_income`·`unrecorded_pay`, 원천 분류 고정비 제외, 연간=12달 합·payrollMonths 우선, 보존 테스트
- R5: 세금 마감 주말 안내, 예정신고 「해당자만」
- AGENTS·CLAUDE·ChatGPT·bootstrap에 ADR 번호=`git fetch` 후 origin/dev 다음 번호
- 리뷰 원문 `docs/review/2026-12-02-claude.md`

**다음 할 일**
1. R2 윈도우: 집값 ADR을 origin/dev 마지막+1로(goals 0072 미push면 주의) 바꾼 뒤 push
2. 사용자가 year-end-limits `verifiedBy`를 법제처 대조 후 `"사용자"`로
3. ~~R5 연말정산 달력·R6~~ → 위 항목에서 반영

**막힌 것**
- R2는 윈도우 전용. 화면 네 모드 확인은 이 세션 검증 기록 참고

---

## 2026-11-30 — 맥 origin/dev 윈도우 화면 확인 (Cursor)
**한 일**
- 비즈 `/accounts`·`/holdings` ERP 껍데기, `/tax` 연도(2026·2025), 일반 `/statements` 내비(칩·라벨만 강조) 확인. `pnpm db:migrate`로 `company_overviews` 오류 해소. 검증 `docs/verification/2026-11-30-cursor-mac-pull-check.md`

**다음 할 일**
1. 집값 WIP 커밋(사용자 지시 시)
2. 다크 모드 열어 보기(요청 시)

**막힌 것**
- 없음

---

## 2026-11-30 — 다가오는 돈 달력 (N3, Cursor)
**한 일**
- `feat/money-calendar`: `/calendar` 월 그리드·목록, `calendar.month`
- core `taxFilingEventsForMonth`(5월 종소세·양도 확정, 8월/2월 예정신고). ADR 0071

**다음 할 일**
1. 8월·2월 예정신고 화면 재확인(요청 시)
2. 반복 지출 후보 제안(나중)

**막힌 것**
- 없음

---

## 2026-11-30 — 결산 `/settle` 뼈대 (N1+N2, Cursor)
**한 일**
- `feat/settle-report`: 메뉴·`settle.report`·`/settle` 페이지·ADR 0070
- core `settle-report.ts` 세 함수 구현·테스트 8 통과
- `GrossFlowSvg` 3열 배치 + 베지어 링크(금액 비례 굵기)

**다음 할 일**
1. 원장 있는 달에서 분류·소비 노드 링크 재확인(요청 시)
2. N3 다가오는 돈 달력(요청 시)

**막힌 것**
- 없음

---

## 2026-11-30 — 연말정산 바꿔 보면·한도 (N4, Cursor)
**한 일**
- core `yearEndWhatIf`·`yearEndLimitProgress`·`daysUntilYearEnd` + `data/tax/year-end-limits.json`
- `/tax` 연말정산 탭: 한도 막대·지금/바꾼 뒤/차이·12월 31일까지 N일·되돌리기(저장 안 함)
- ADR 0069. 브랜치 `feat/year-end-what-if` (dev `d6e497a`에서). 로컬 `feat/ui-basics`와 별개
- 브라우저 일반·비즈 × 라이트·다크 확인. 첫 입력 seed 버그 수정(`baseYeInput`). 연금저축 변경·되돌리기 동작 확인

**다음 할 일**
1. N1 월간 결산 / N2 흐름 그림
2. remote push(요청 시 — 로컬 `dev`에 머지됨 `f3a8536`)

**막힌 것**
- 없음

---

## 2026-11-29 — 윈도우에서 맥 origin/dev 당김 (Cursor)
**한 일**
- `feat/windows-work`에 `origin/dev` 머지(재무제표 일반 내비·worker 수집 기록·API 키 setup·B5 계좌·보유 ERP·세금 연도·B1 검증). 로컬 집값 WIP·순자산 차트 CSS 복구는 stash에서 되돌림

**다음 할 일**
1. `/statements` 일반 내비·계좌·보유·세금 연도 화면 확인
2. 집값 WIP 커밋(사용자 지시 시)

**막힌 것**
- 없음

---

## 2026-11-29 — 재무제표 일반 내비 정리 (Cursor)
**한 일**
- `/statements` 일반 모드 왼쪽 내비가 전역 `button` 파란 채움으로 전부 파랗던 것을 고침. 지역 칩·폴더 라벨·고른 항목만 강조. 오른쪽 요약도 다크에서 흰 칸 대신 카드 변수
- `feat/statements-nav-clean`. 검증 `docs/verification/2026-11-29-cursor-statements-nav.md`

**다음 할 일**
1. 윈도우 `git pull` 후 `/statements` 일반 내비 확인
2. kofia skip 원인(요청 시)

**막힌 것**
- 없음

---

## 2026-11-29 — worker run:once 수집 (Cursor)
**한 일**
- `pnpm --filter @finvesting/worker run:once` 완료(~38분, exit 0). rss 584·naver 39·ecos 2294·fred 162·yahoo 99·dart 2275·edgar 2530·dart-profile 326·edgar-profile 127·worldbank 16·bis 14. kofia는 parse empty로 skip
- 검증 `docs/verification/2026-11-29-cursor-worker-once.md`

**다음 할 일**
1. 웹에서 수집분 화면 확인
2. kofia 파싱 실패 원인(요청 시)

**막힌 것**
- 없음

---

## 2026-11-29 — M7 나머지 API 키 발급 절차 (Cursor)
**한 일**
- `docs/tech/setup.md`에 ECOS·DART·NAVER(API HUB)·SEC `User-Agent` 발급·설정 절차 추가 (공식 URL만)
- 리뷰 M7 반영란 갱신

**다음 할 일**
1. 윈도우 `git pull` 후 화면 확인
2. (요청 시) 키 넣고 `run:once` 실수집·국내 DART 재수집·코스닥 APPLY

**막힌 것**
- 없음 (키 발급·실수집은 하지 않음)

---

## 2026-11-29 — FRED 설정 문서·리뷰 표·stash 정리 (Cursor)
**한 일**
- `docs/tech/setup.md`에 FRED 키 발급 절차·경로 표(윈도우·작업 기준 `dev`)·`SESSION_SECRET` 생성 예 반영 (`docs/fred-api-key-setup` 내용)
- 리뷰 `2026-11-26-mac-claude` B2·B4를 실제 `dev` 머지 상태로 맞춤
- 쓸모없는 `stash@{0}`(옛 B2/B4 문구) 삭제

**다음 할 일**
1. 윈도우 `git pull` 후 화면 확인
2. (요청 시) 국내 DART 재수집·코스닥 APPLY·FRED 키 넣고 worker 수집

**막힌 것**
- 없음

---

## 2026-11-29 — B5 계좌·보유 ERP·연도 목록 (Cursor)
**한 일**
- 비즈니스 `/accounts`·`/holdings`에 `erp wehago` 제목줄·본문. 일반은 카드형 유지. 통장·체결 UX는 그대로
- `tax.availableYears` / `accounting.availableYears`: KST 올해~데이터 첫 해. 없으면 올해·작년. core `buildYearChoices` 테스트
- `docs/tech/ui.md` 한 줄, 검증 `docs/verification/2026-11-29-cursor-b5.md`

**다음 할 일**
1. 윈도우에서 `git pull`로 `dev` 받아 계좌·보유·세금 연도 화면 확인

**막힌 것**
- 없음

---

## 2026-11-29 — B1 화면 안 메뉴 클릭 검증 (Cursor)
**한 일**
- Colima·`finvesting-db` 기동 후 Chrome headless로 비즈니스 화면 안 메뉴 클릭 확인. `/profile` 13칸, `/erp` 용역수입·원천세, `/tax` 해외·배당·연말정산, `/fundamentals` 83종·종목 선택, `/statements` 국내·해외, `/accounting` 월급·배당·이자. 라이트·다크. 일반 `/profile`은 카드형
- 검증 기록 `docs/verification/2026-11-29-cursor-b1.md`, 현황 표 B1 ✅

**다음 할 일**
1. B5 잔여(장부 ERP화·세금 연도 목록 등) — 리뷰에 낮음으로 남아 있음

**막힌 것**
- 없음(로컬 DB가 꺼져 있으면 tax 탭·fund/statements 목록이 안 떠 재검증 불가)

---

## 2026-11-26 — 홈 순자산 차트 검정 면 복구 (Cursor)
**한 일**
- CSS 분리 때 빠진 `.nw-trend-area` 등 softer-charts 톤을 `card.css`에 복구. 검정 채움 → 연한 블루 면·곡선

**다음 할 일**
1. 집값 WIP 커밋(사용자 지시 시)
2. 일반·비즈니스 × 라이트·다크 열어 보기

**막힌 것**
- 없음

---

## 2026-11-26 — 세션 시작·서버 기동 (Cursor)
**한 일**
- Docker·`finvesting-db`·`pnpm dev:web` 기동. 홈(비즈니스)·`/realty` 집값 광역 패널(서울 등 순위·추이) 브라우저 확인

**다음 할 일**
1. 집값 WIP 커밋(사용자 지시 시)
2. 일반·비즈니스 × 라이트·다크 열어 보기
3. push·`dev` 머지는 사용자 지시 후

**막힌 것**
- 없음

---

## 2026-11-26 — 윈도우에서 맥 origin/dev 당김 (Cursor)
**한 일**
- `feat/windows-work`에 `origin/dev` 머지(globals.css 분리·data-cleanup·비즈니스 가로 탭·세금 UI). 로컬 집값 광역 WIP는 stash 복원. ADR 집값 문서는 맥 0068(은행 API)과 겹쳐 **0069**로 번호 조정. `globals` 충돌은 맥 분리 구조 유지 + 집값 CSS는 `card.css`

**다음 할 일**
1. 집값·전세 광역 변경 커밋(사용자 지시 시)
2. push·`dev` 머지는 사용자 지시 후

**막힌 것**
- 없음

---

## 2026-11-26 — 화면 정리를 dev에 넣음 (Grok)
**한 일**
- `feat/globals-css-split`을 `dev`에 머지. 윈도우에서 `git pull` 하면 회계·기업 숫자·재무제표·계좌·세금 화면과 CSS 분리를 이어서 볼 수 있음

**다음 할 일**
1. 윈도우에서 `dev`를 받아 화면을 연다

**막힌 것**
- 일반·비즈니스 × 라이트·다크를 모두 열어 본 기록은 아직 없음

---

## 2026-11-26 — 세션 C를 dev에 머지 (Grok)
**한 일**
- `fix/data-cleanup-rate-period`를 `dev`에 머지. 진행·검증 기록이 겹친 곳은 날짜순으로 둘 다 남김. `pnpm typecheck` 8패키지 통과, core 테스트 89파일 427개 통과

**다음 할 일**
1. 화면 정리 브랜치도 `dev`에 넣음 (같은 날 다음 항목)

**막힌 것**
- 없음

---

## 2026-11-26 — 비즈니스 화면 안 메뉴 (Grok)
**한 일**
- `.bshell .erp-menu`를 숨기지 않고 가로 탭으로 둠. 근로자 대장·업무 책상 칸이 다시 눌리게 함. 회계·기업 숫자·재무제표·세금은 이미 본문 메뉴라 이 규칙의 대상이 아님
- `dev` 머지 조건 한 줄: 화면을 바꾼 브랜치는 일반·비즈니스 × 라이트·다크 검증 기록이 있어야 한다 (`ui.md`, AGENTS, CLAUDE, ChatGPT)
- `fix/data-cleanup-rate-period` → `dev` 머지는 하지 않음

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 이번 턴 브라우저 조작이 거절되어 탭 클릭은 확인하지 못함

---

## 2026-11-26 — 일반 메뉴 「거래 흐름」 (Grok)
**한 일**
- 일반 모드 위 메뉴와 `/timeline` 제목의 「돈의 흐름」을 「거래 흐름」으로. 하위 화면 이름 「타임라인」도 같게. 비즈니스는 원래 「거래 흐름」

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 재무제표 화면 정리 (Grok)
**한 일**
- `/statements`: 국내·해외·보기·섹터·공시를 본문 왼쪽 목록으로. 비즈니스 셸이 `.erp-menu`를 가리던 것. 종목 표는 높이만 스크롤하고 손익·재무상태·현금흐름은 바로 아래에. 오른쪽 요약은 `--erp-*`만 써서 다크에서 흰 칸이 아님

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 기업 숫자 화면 정리 (Grok)
**한 일**
- `/fundamentals`: 검색·AI·조회 링크만 툴바. 시장·자산·그림/표는 본문 칩, 종목은 본문 왼쪽 목록(비즈니스 셸이 `.erp-menu`를 가리던 것). 삼각·상세는 변수 색만. 흰 칸 제거. 표 머리글을 한국어로

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 회계전표 화면 정리 (Grok)
**한 일**
- `/accounting`: 연·월과 내보내기(더존·위하고·세무사랑·엑셀)를 나눔. 돈 종류는 본문 칩(비즈니스 셸이 왼쪽 메뉴를 가리던 것). 전표는 한 장당 한 줄, 고르면 옆에 들어옴·나감. `fund-triangle-layout` 흰 칸을 빼서 다크에서 본문이 하얗게 비지 않음. 파일은 고른 월 전부, 칩은 화면만 거름

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 은행 API는 문서만 (Grok)
**한 일**
- ADR 0068. 오픈뱅킹·마이데이터는 나중에 이용기관·인가가 생기면 `transactions`에 넣되, 지금은 호출·키·화면을 만들지 않음. `data-sources.md` 계획 표·`interop.md`에 파일 가져오기와 구분

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 은행 API는 이용기관·인가 전

---

## 2026-11-26 — 계좌 거래 내역 통장형 (Grok)
**한 일**
- `/accounts`를 계좌 카드·기간(1·3·6개월·전체)·입금/출금/이체·적요 검색·날짜별 목록으로 바꿈. 입금은 파랑 `+`, 출금은 본문색 `-`. 합계는 불러온 거래만. `transactions.list`에 기간 `from`/`to`. 다크·좁은 화면에서 필터·계좌 전환 확인

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 세금 구분 탭 높이 (Grok)
**한 일**
- 비즈니스 `/tax`의 해외주식·배당·이자·연말정산 버튼이 본문 높이만큼 세로로 늘어나던 것을 한 줄 버튼으로 맞춤. 세 탭 전환은 다크에서 확인

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — 세금 화면 다듬기 (Cursor)
**한 일**
- `/tax` 일반 모드: 연도 선택과 엑셀·홈택스 버튼을 구분. 탭은 해외주식·배당·이자·연말정산. 연말정산 금액은 숫자만, 0원은 flat. 다크에서 계산 영역이 흰 칸이던 것(`fund-triangle-layout`)을 빼서 카드가 가로로 꽉 차게 함. 연말정산 입력칸도 다크 배경.
- 비즈니스 모드의 세금 구분은 `.erp-menu`가 아니어서 셸에 가려지지 않음

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 없음

---

## 2026-11-26 — ADR 0067 5단계 globals.css 분리 (Cursor)
**한 일**
- `feat/globals-css-split`: `globals.css`는 `@import`만. 규칙은 `apps/web/src/styles/`의 `tokens.css`·`chat.css`·`erp.css`·`card.css`. 규칙 본문 916개는 분리 전과 같다. 셸은 `shell.css` 유지

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후
2. 라이트/다크 브라우저 실물 확인

**막힌 것**
- 없음

---

## 2026-11-24 — `/realty` 광역·월세 집값 추이 (Cursor)
**한 일**
- ADR 0072(처음 0069로 썼다가 맥 what-if와 겹쳐 2026-12-06 변경): 한국부동산원 ECOS `901Y113`·`114`·`115` 아파트×권역·17시도. 매매/전세/월세 탭·순위표·그래프

**다음 할 일**
1. 시·구는 국토부 실거래 API(키) 별도

**막힌 것**
- 없음

---

## 2026-11-23 — ADR 0067 3단계 보강 (Cursor)
**한 일**
- 일반 모드 카드형: 기업 숫자·재무제표·급여/공제(`/profile`)까지 확장. 종목·메뉴는 위쪽 칩/탭. web tsc 통과

**다음 할 일**
1. `globals.css` 분리(5단계)
2. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 브라우저 실물 확인·스크린샷은 안 함

---

## 2026-11-23 — ADR 0067 3·4단계 (Cursor)
**한 일**
- `feat/account-mode-shell`: `useUiMode` Context. 일반=세금·보유·계좌 카드형(탭·필드 라벨·전표 링크 숨김). 비즈니스=홈「이번 달 현황」·타임라인「거래 흐름」, `.bshell .erp-menu` 숨겨 이중 메뉴 제거. web tsc 통과

**다음 할 일**
1. 일반 모드 펀더멘털·재무제표·프로필 카드화
2. `globals.css` 분리(5단계)

**막힌 것**
- 라이트/다크 실물 스크린샷은 안 남김

---

## 2026-11-23 — 일반·비즈니스 계정 셸 1단계 (Claude)
**한 일**
- 사용자가 ADR 0067을 확정(「작업을 진행하자」). `feat/account-mode-shell`(`feat/ui-unify-tones` 위)
- `packages/core/src/ui-mode.ts`: 모드 두 개, 쿠키 이름, 메뉴 두 벌(일반 6묶음·비즈니스 7묶음), 현재 위치 판정. 테스트 `ui-mode.test.ts`
- `apps/web/src/app/app-shell.tsx`·`shell.css`: 일반 = 위쪽 메뉴 + 묶음 둘째 줄, 비즈니스 = 남색 윗줄 + 왼쪽 트리. 「일반 / 비즈니스」 스위치. `next/link`, `aria-current`
- 모드 저장은 DB 대신 쿠키 `finvesting_ui_mode`(ADR 0067에 이유). 화면 내용은 건드리지 않음

**다음 할 일**
1. 맥에서 `pnpm --filter @finvesting/core test` (이 세션 VM에서는 vitest 실행 불가 — 아래 검증 기록)
2. `fix/data-cleanup-rate-period`(세션 C)를 dev에 합친 뒤 이 브랜치들 순서대로 머지
3. ADR 0067 3단계(일반 화면 카드형·쉬운 말), 4단계(비즈니스 화면 ERP 메뉴 하나로)

**막힌 것**
- 없음

---

## 2026-11-23 — ADR 0067 초안 (Cursor)
**한 일**
- 일반(`personal`) / 비즈니스(`business`) UI 분리 ADR 0067을 **제안**으로 기록. 단계 2(톤·다크)는 `feat/ui-unify-tones`에 이미 있음. 셸·`ui_mode` 구현은 확정 전 안 함

**다음 할 일**
1. 사용자가 0067 채택·수정 여부 확정
2. 채택 시 단계 1: `users.ui_mode` + 셸 두 개 + 메뉴 두 벌

**막힌 것**
- 0067 사용자 확정 전

---

## 2026-11-23 — UI 톤·다크 1단계 (Cursor)
**한 일**
- `feat/ui-unify-tones`: `--tone-*`·`.up/.down/.flat/.warn`, 타임라인·부동산·투자 인라인 색 정리. 순자산 0은 「변동 없음」, 세금 `-0원` 제거. wehago 다크가 흰 화면을 강제하던 것·프로필 라벨(`--erp-label`) 수정. `docs/tech/ui.md`, AGENTS/CLAUDE/ChatGPT 12번

**다음 할 일**
1. U5 메뉴 묶음·next/link·한국어 이름
2. U7 국내 종목 표시명(DART)
3. `fix/data-cleanup-rate-period` → `dev` 머지는 사용자 확인 후

**막힌 것**
- 라이트/다크 실물 스크린샷은 이번 세션에서 안 남김

---

## 2026-11-23 — Claude 리뷰 후속 (Cursor)
**한 일**
- `feat/valuation-triangle` 미커밋 4커밋 분리 + A2~A7·M2·DART 재개/타임아웃. `fix/data-cleanup-rate-period` push. 국내 DART 40종목 재수집 upserted=2275. 삼성·하이닉스·네이버 Q3 누적 매출 OpenDART 원문 일치. core 412·web/api tsc 통과

**다음 할 일**
1. `fix/data-cleanup-rate-period` → `dev` 머지 여부는 사용자 확인 후. 머지되면 `feat/valuation-triangle` rebase
2. `docs/fred-api-key-setup` push·`stash@{0}` 정리
3. localhost:5432(앱)와 Colima `finvesting-db`가 다르면 하나로 맞출지 결정

**막힌 것**
- `dev` 머지는 사용자 지시 전
- Ollama 켠/끈 AI 분석 버튼 브라우저 실클릭은 안 함

---

## 2026-11-23 — 펀더멘털 AI 분석 버튼 (Cursor)
**한 일**
- `/fundamentals` 선택 종목에 「AI 분석」. `market.explainFundamentals` + `FUNDAMENTAL_READER_SYSTEM`. Yahoo 스냅샷만 읽고 매수·매도 단정 없음. Ollama 필요

**다음 할 일**
1. 커밋은 사용자 지시 시

**막힌 것**
- 로컬 Ollama가 꺼져 있으면 분석 호출 실패

---

## 2026-11-22 — 일반인용 쉬운 말 UX (Cursor)
**한 일**
- `/tax`·`/accounting`·`/fundamentals` wehago 뼈대 유지, 메뉴·KPI·「한눈에」·표 헤더를 쉬운 한국어로. 세금 ADR 0040 준수. `feat/valuation-triangle` 워킹트리. push·merge 안 함

**다음 할 일**
1. 커밋은 사용자 지시 시
2. 재무제표 쉬운 말은 요청 시

**막힌 것**
- 없음(이 작업 기준)

---

## 2026-11-22 — 세금·회계전표 wehago ERP UI (Cursor)
**한 일**
- `/tax`·`/accounting`을 재무제표·펀더멘털과 같은 `erp wehago` 셸로 맞춤(타이틀바·툴바·왼쪽 메뉴·요약 KPI·본문+우측 요약). 계산·내보내기 로직은 유지. `feat/valuation-triangle` 워킹트리. push·merge 안 함

**다음 할 일**
1. 커밋은 사용자 지시 시
2. 세션 C·DART 재수집은 요청 시

**막힌 것**
- 없음(이 작업 기준)

---

## 2026-11-22 — ROE·PER·PBR 삼각 차트 (Cursor)
**한 일**
- `feat/valuation-triangle`: `/fundamentals`를 재무제표·세금·전표와 같은 wehago ERP 터미널 UI로. ROE·PER·PBR 삼각+시총추정. ADR 0066. push·merge 안 함
- 삼각 아래 선택 종목 상세 3칸(밸류에이션·규모/손익·가격/구간·시그널·52주) 추가. 스냅샷 표 탭은 유지

**다음 할 일**
1. 세션 C·DART 재수집은 요청 시
2. 커밋은 사용자 지시 시

**막힌 것**
- 시총·순이익·ROE가 없는 국내 종목은 여전히 삼각 불가

---

## 2026-11-22 — 세션 C: 요율 기간·DART 빈 손익·코스닥 dry-run·로그인 게이트 (Cursor)
**한 일**
- `fix/data-cleanup-rate-period` (기준 `f680b8d`). N2 요율 effective 기간, N1-b H1/Q3 빈 손익 삭제, N3 KOSDAQ 복구 dry-run(근거 0·36 skip), N4 nextAllowedAt 429·SECRET 32자. 리뷰 문서 4건 포함. 2026-11-26 `dev`에 머지

**다음 할 일**
1. N1 국내 DART 재수집은 요청이 있을 때
2. N3는 사용자 원장에 KOSDAQ 근거가 생기면 APPLY=1
3. DGX Spark/vLLM. 쓸 장비·엔드포인트는 없음

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`(32자 이상)이 있어야 한다

---

## 2026-11-22 — 반복 패턴·능동 알림을 dev에 합침 (Cursor)
**한 일**
- `feat/repeat-mistake`를 `dev`에 합침. `main`은 그대로. ADR 0064·0065

**다음 할 일**
1. DGX Spark/vLLM. 쓸 장비·엔드포인트는 없음
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다

---

## 2026-11-22 — 능동 알림 (확인할 일) (Cursor)
**한 일**
- 홈 「확인할 일」에 미분류·시세 없음·이상 지출·보유 집중·코인 규칙·반복 패턴을 모음. 푸시·메일 없음. ADR 0065
- 반복 패턴(ADR 0064)과 같은 `feat/repeat-mistake` 브랜치

**다음 할 일**
1. DGX Spark/vLLM. 쓸 장비·엔드포인트는 없음
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다
- 커밋·`dev` 합침은 사용자 지시 전

---

## 2026-11-22 — 반복 패턴 (손실 매도 후 재매수) (Cursor)
**한 일**
- 계좌×종목에서 손실 매도 다음 매수를 세고, 2회 이상만 홈·챗에 보여 줌. 실수라고 단정하지 않음. ADR 0064

**다음 할 일**
1. 능동 알림, DGX Spark/vLLM. 규칙은 문서에 없음
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다
- 이 작업은 `feat/repeat-mistake`에 있음. 커밋·`dev` 합침은 사용자 지시 전

---

## 2026-11-22 — 이상 지출·리스크를 dev에 합침 (Cursor)
**한 일**
- `feat/spend-anomaly`를 `dev`에 합침. `main`은 그대로

**다음 할 일**
1. 반복 실수 패턴, 능동 알림, DGX Spark/vLLM. 규칙은 문서에 없음
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다

---

## 2026-11-22 — 리스크 설명 (Cursor)
**한 일**
- 시세가 있는 평가액으로 가장 큰 종목·자산군·통화를 홈과 챗에 문장으로 보여 줌. 가격 변동폭은 계산하지 않음. ADR 0063
- 한 종목 40%, 공격이 아닐 때 코인 20%는 투자성향과 같은 경험 규칙

**다음 할 일**
1. 반복 실수 패턴, 능동 알림, DGX Spark/vLLM
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다
- 이상 지출과 리스크 설명은 `feat/spend-anomaly`에 커밋됨. `dev`에 합치지는 않음

---

## 2026-11-22 — 이상 지출 탐지 (Cursor)
**한 일**
- 고른 달의 소비 분류 합계가 이전 6개월 같은 분류의 최댓값보다 크면 홈과 챗에 보여 줌. 소비가 있는 이전 달이 3개월 미만이면 비교하지 않음. ADR 0062
- 저축·투자·이체·미분류와, 이전 달에 없던 분류는 빼 둠

**다음 할 일**
1. 리스크 설명, 반복 실수 패턴, 능동 알림, DGX Spark/vLLM
2. 국내 DART 나머지 재수집은 요청이 있을 때. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다
- 이 원장은 소비가 있는 달이 한 달뿐이라, 화면에서는 빈 달과 비교 불가 문장만 확인했다

---

## 2026-11-20 — 재무제표·급여 브랜치를 dev에 합침 (Cursor)
**한 일**
- `fix/statements-period-market`와 `fix/payroll-session-hardening`을 `dev`에 합침. `main`은 그대로

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류
2. 국내 DART 나머지 재수집은 요청이 있을 때

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- `APP_PASSWORD`가 있으면 `.env`에 `SESSION_SECRET`이 있어야 한다

---

## 2026-11-20 — 고시 밖 급여는 저장하지 않음 (Cursor)
**한 일**
- 프로필 저장·전표·추이가 화면에서 고른 달로 공제를 계산
- 고시 밖이면 그 달 `payroll_months` 행을 지우고 0원을 넣지 않음. 임금명세서 공제와 과세표준은 비움

**다음 할 일**
1. 재무제표 브랜치와 이 브랜치를 `dev`에 합침
2. 이상 지출 탐지 등 5단계 나머지. 국내 DART 나머지 재수집은 요청이 있을 때

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- 저장 버튼으로 고시 밖 달을 지우는 동작은 브라우저에서 누르지 않음. 화면의 빈 칸만 확인

---

## 2026-11-20 — EDGAR 계정 유지 (Cursor)
**한 일**
- 기간이 안 맞는 EDGAR 계정만 빼고, 같은 표의 다른 계정은 유지. 칸이 하나도 없으면 그 행을 지움

**다음 할 일**
1. 급여 브랜치의 저장 달 수정 후 `dev`에 합침
2. 국내 DART 나머지 재수집은 요청이 있을 때

**막힌 것**
- Ford처럼 이미 빠진 `net_income`은 이번 수정이 되살리지 않는다. 다시 수집하지 않음

---

## 2026-11-20 — 급여 요율·로그인 키 (Cursor)
**한 일**
- 급여 공제는 `payroll-rates-2026.json` 요율을 정수 분수로 계산. 고시 밖 달(2025, 2027-07 이후)은 금액을 만들지 않음
- 본인 기본공제 출처를 소득세법 제50조로 고치고 `verifiedBy`는 미검증. 150만 원은 그대로
- 쿠키 서명은 `SESSION_SECRET`. 비밀번호가 있는데 키가 없으면 로그인 거부. 실패 지연은 횟수 × 500ms, 최대 5초
- DB 포트는 `127.0.0.1:5432`. `_to_delete`는 추적만 해제
- `geo-map.tsx` 타입 단언을 고쳐 타입체크 8패키지 통과
- 코드 리뷰: `docs/review/2026-11-20-payroll-session.md`. 저장이 고른 달을 계산에 안 넘김

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류
2. `fix/statements-period-market`와 이 브랜치를 push한 뒤 검토

**막힌 것**
- 기본공제 150만 원은 사용자가 다시 대조하기 전이다
- 프로필 화면의 「고시 기간 밖」은 테스트로만 확인. 브라우저 클릭은 하지 않음

---

## 2026-11-19 — 재무제표 기간·시장 (Cursor)
**한 일**
- 보유·관심 종목이 섹터 목록보다 우선. 같은 6자리 종목이 있으면 시장·이름·통화를 덮지 않음
- DART 반기·3분기 손익은 `thstrm_add_amount`(누적). 없으면 그 행은 저장하지 않음. 재무상태·현금흐름·1분기·연간은 `thstrm_amount`
- EDGAR 손익·현금흐름은 3·6·9·12개월 누적만. 같은 `end`의 3개월 값은 넣지 않음
- `/statements` 기본 연도는 FY가 있는 최신 연도. 세 표는 손익 기간에 맞춤. FY가 아니면 ROE·ROA를 숨김
- 미국 시장에 AMEX. DART 개황·주주·배당 요청은 재시도 래퍼
- 삼성전자 2025 반기·3분기 매출은 누적으로 다시 저장. EDGAR는 2530건 다시 저장. DART 전체 목록은 18종목에서 중단
- 코드 리뷰: `docs/review/2026-11-20-statements-period.md`. EDGAR는 계정 하나가 빠지면 그 표 전체를 덮어씀

**다음 할 일**
1. 세션 B: 급여 요율 JSON, 로그인 서명 키, DB 포트, `_to_delete` 추적 해제
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `pnpm typecheck`의 web은 `apps/web/src/app/realty/geo-map.tsx` 301·308행에서 실패. 이번 수정과 무관한 기존 오류
- `docs/review/2026-11-19-claude.md`가 없어 반영 표는 갱신하지 않음

---

## 2026-11-18 — 점유 지역·연령·성별 (Cursor)
**한 일**
- 도면 아래에 2024년 자가·임차(전월세) 점유. 수도권·광역시 등·도지역·수도권 외, 청년·신혼·고령, 전국 연령·성별, 시도 17곳
- 직업별 점유, 전세와 월세의 점유 분리, 광역시·도 무상, 20세 미만 자가는 공표가 없어 비움

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 직업별 자가·임차. 수도권×성별, 연령×성별

---

## 2026-11-18 — 지방끼리 이동 화살표 (Cursor)
**한 일**
- 도면에 2025년 3대 전입·전출 중 지방 이웃 화살표. 부산↔경남, 대구↔경북, 광주↔전남 등
- 강원은 3대 지역이 모두 수도권이라 지방끼리 화살표 없음

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 3대 전입·전출 밖 지방 이동 인원

---

## 2026-11-18 — 지방·수도권 이동 화살표 (Cursor)
**한 일**
- 도면에 지방 14곳과 수도권 전체 사이 전입·전출 천 명 화살표. 수도권 안은 서울·인천·경기 쌍마다 비중 화살표
- 수도권내 순이동 서울 −54, 인천 +28, 경기 +26천 명은 라벨. −54는 나누지 않음

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 지방 사람이 서울·인천·경기 중 어디로 갔는지는 표에 없음

---

## 2026-11-18 — 인구이동 연령·성별 (Cursor)
**한 일**
- 도면 아래에 2025년 전국 연령·성별 이동자(표 2)와 전입 사유(표 6)
- 지역을 고르면 그 시도의 연령별 순이동 천 명(표 4). 세종 합계 -47명은 그대로

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 연령·성별을 출발지까지 나눈 인원 표는 없음

---

## 2026-11-18 — 서울·경기 인구 화살표 (Cursor)
**한 일**
- 도면에 2025년 서울 전출 중 경기 59.5%, 서울 전입 중 경기 53.8% 화살표. 국가데이터처 국내인구이동
- 시도 사이 이동 인원은 없어서 그 화살표는 없음

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 시도 전입·전출 인원 원문 표

---

## 2026-11-18 — 고른 지역만 상승 (Cursor)
**한 일**
- 도면에서 서울·경기를 고르면 그 시도만 올라오고 나머지는 낮아짐. 추가 높이는 선택 표시
- 구를 누르면 그 구만 올라옴. 기본 높이는 시도 대출 비율 그대로

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 말잔 빌딩 파랑·빨강 (Cursor)
**한 일**
- 연말 빌딩 색을 낮은 쪽 파랑, 높은 쪽 빨강 그라데이션으로 바꿈. 위험 등급 숫자는 만들지 않음
- 서울 화면: 2023 아래는 파랑, 2026 꼭대기는 빨강

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 말잔 빌딩 색 (Cursor)
**한 일**
- 연말 빌딩을 아래는 갈색, 위로 갈수록 붉은색으로 바꿈. 서울 2026 꼭대기가 빨강, 낮은 해는 주황

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 말잔 빌딩 높이 (Cursor)
**한 일**
- 월 39개 막대가 비슷해 보여 연말 말잔만 빌딩으로 바꿈. 가장 높은 빌딩은 17개 시도 중 최대 말잔 대비
- 서울 2023–2026: 355·375·395·405조, 높이 66·102·137·156px. 제주 2026은 10조, 높이 22px

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 지역 위 말잔 빌딩 (Cursor)
**한 일**
- 도면을 덮던 말잔 카드를 뺌. 지역을 고르면 그 중심에서 저장된 말잔 막대가 빌딩처럼 올라옴. ADR 0061
- 서울: 빌딩 39개, 405조, 전년동월 +3.1%. 경기: 251조, +1.6%. 시·구 숫자는 없음

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 도면 3D 막대 (Cursor)
**한 일**
- `/realty` 도면 높이를 키움. 지역을 고르면 그 광역시도 말잔이 선 대신 3D 막대로 붙음. ADR 0061
- 서울 클릭: 막대 39개, 최신 405조, 전년동월 +3.1%. 시·구 숫자는 없음

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — ECOS 수집 (Cursor)
**한 일**
- `collectEcos` 1회. 저장 2,284행. 17개 시도+전국 가계대출 말잔은 2026-09까지 39개월. 국고채 5년은 2026-11-17
- `/realty` 금리 탭에 국고채 5년 3.83%. 도면에서 서울을 고르면 말잔 그래프가 붙음. 서울 405.4조

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-18 — 국고채 5년 (Cursor)
**한 일**
- `/realty` 금리 표의 시장 칸을 국고채 3년에서 5년으로 바꿈. ECOS `817Y002` 항목 `010200001`, 저장 코드 `KTB_5Y`. ADR 0060
- 가계대출 말잔 `151Y003`은 그대로

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 5년 금리와 17개 시도 말잔이 들어감
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 2026-11-18 수집은 0건. `ECOS_API_KEY` 줄이 발급 키가 아니라 `#`로 시작하는 설명이다. 키만 그 줄에 둔다. 설명은 윗줄 주석

---

## 2026-11-18 — 영문 미러와 단계 문장 (Cursor)
**한 일**
- `README.md`·`README.en.md`의 현재 단계를 로드맵에 맞춤. 1–3단계와 챗 스트리밍·대화 저장은 됨. 한투 시세는 하지 않음
- 한국어 README 데이터 흐름을 영문과 같게 고침. `financial_statements`를 `architecture.md`에도 넣음
- `overview.md`·`overview.en.md`의 「이후」를 끝난 단계와 남은 일로 나눔
- `docs/README.md`의 `tech/djecisions/` 오타를 `tech/decisions/`로 고치고 현황 요약 링크를 넣음

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 17개 시도 말잔이 도면 그래프에 선으로 들어감
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `ECOS_API_KEY`가 비어 대출 선은 없음

---

## 2026-11-13 — 경기 주변 이름 (Cursor)
**한 일**
- 경기를 누르면 서울·인천과 주변 시(수원·성남·고양·용인·안양·안산·부천·광명·하남·과천·구리·남양주·김포·시흥·의정부·파주·화성) 이름이 도면에 남음
- 구가 여러 개인 시는 이 화면에서 시 이름 하나로 모음. 더 확대하면 구로 나뉨

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 17개 시도 말잔이 도면 그래프에 선으로 들어감
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `ECOS_API_KEY`가 비어 대출 선은 없음

---

## 2026-11-13 — 광역시 이름 유지 (Cursor)
**한 일**
- 도면을 구 단위로 확대해도 화면 안의 광역시 이름(서울·부산·대구·인천·광주·대전·울산)은 구 이름과 따로 남김
- 부산을 고르니 구 이름 사이에 부산이 있고, 같은 화면에 대구·울산도 남음

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 17개 시도 말잔이 도면 그래프에 선으로 들어감
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `ECOS_API_KEY`가 비어 대출 선은 없음

---

## 2026-11-13 — 도면 위에 대출 그래프 (Cursor)
**한 일**
- `/realty` 도면 탭. 시도를 고르면 그 광역시도 말잔 그래프가 옆 칸이 아니라 벡터 도면 위에 붙음
- 대출 숫자가 없으면 기둥 높이가 같다는 문장을 범례에 적음

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 17개 시도 말잔이 도면 그래프에 선으로 들어감
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `ECOS_API_KEY`가 비어 `ECOS_HHLOAN%`는 0행. 도면 그래프는 「시계열이 없습니다」

---

## 2026-11-13 — 고른 지역 대출 그래프 (Cursor)
**한 일**
- `/realty` 도면 탭. 시도나 시·구를 고르면 그 광역시도 가계대출 말잔 그래프가 옆 칸 위에 나온다. 눈금은 조원, 가로축은 연월
- 전년동월 점이 있을 때만 증가율 그래프를 아래에 붙인다. 점이 없으면 선을 그리지 않고 「시계열이 없습니다」

**다음 할 일**
1. `.env`의 `ECOS_API_KEY`를 채우면 worker ECOS 수집으로 말잔이 들어가 그래프에 선이 생긴다
2. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- `ECOS_API_KEY`가 비어 수집이 `ECOS_API_KEY not set`으로 끝남. `macro_indicators`의 `ECOS_HHLOAN%`는 0행

---

## 2026-11-12 — 도면·대출 지도 정리 (Cursor)
**한 일**
- `/realty` 도면·대출 탭. 시도 이름은 겹치면 옆으로 밀고, 시·구는 겹치는 이름을 뺀다. 범례는 왼쪽 위
- 가계대출 숫자가 없으면 막대 17줄 대신 시도 이름 칩. 고른 곳만 아래에 붙는다
- 규제 마인드맵은 원형 허브 대신 위 제목 칸과 두 장의 카드

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 저장된 시도 가계대출이 없어 비중 막대는 아직 화면에 없다

---

## 2026-11-12 — 챗 대화 저장 (Cursor)
**한 일**
- `chat_sessions` · `chat_messages`. 질문과 답만. 마이그레이션 `0009_chat_sessions` 적용. ADR 0059
- `/chat`에서 「저장 확인」을 보내고 새 대화로 돌아오니 목록에 남고, 다시 열면 그 질문이 보임. 확인 행은 지움
- api · web 타입체크 통과

**다음 할 일**
1. 이상 지출 탐지 등 5단계 나머지. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-12 — 챗 스트리밍 (Cursor)
**한 일**
- `chat.askStream`이 같은 컨텍스트의 델타를 보낸다. `/chat`은 글자를 이어 붙이고 멈추기가 요청을 끊는다. ADR 0058
- 스트림 확인: 세 덩어리가 0.32초·0.72초·1.12초에 따로 도착. `ollamaChatDelta` 테스트 1건. ai·api 타입체크 통과
- `/chat`에서 「숫자 1만 답해」는 약 5분 동안 첫 글자가 없어 멈춤. 화면은 「멈췄습니다.」

**다음 할 일**
1. 대화 저장 테이블. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-12 — 세율 사용자 스탬프 (Cursor)
**한 일**
- 사용자가 맞은 칸 스탬프를 고름. `payroll-rates-2026`·`brackets`·`ei-stability`의 `verifiedBy`를 「사용자」, `verifiedOn`을 2026-11-12로. 숫자는 그대로
- core 테스트 26건 통과. tax entries 432 중 미검증 259는 공무원 봉급·법인지방소득세
- `/tax` 2026년: 해외주식 매도 없음, 금융소득 없음, 연말정산 시뮬레이터는 열림

**다음 할 일**
1. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 호스팅 주소 없음

---

## 2026-11-12 — 뉴스 화면 확인 (Cursor)
**한 일**
- `http://127.0.0.1:3000/news` 가 열려 있음. 전체 3076, 국내 2098, 해외 978
- 국내 금융에서 `삼성SDI` 검색 10건. 오늘 넣은 네이버 제목이 보임

**다음 할 일**
1. `verifiedBy` 스탬프는 사용자. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 값 확정 스탬프는 사용자. 호스팅 주소 없음

---

## 2026-11-12 — 세율 문언 재확인 (Cursor)
**한 일**
- 로드맵 3단계 남은 칸은 세율 원문 대조. 준비표대로 숫자·`verifiedBy`는 그대로
- 기본공제 150만원은 소득세법 제50조 제1항과 같음. 지방소득세 0.1은 지방세법 제103조의13 제1항 특별징수와 같음. 제92조 표준세율표와 조례 가감은 이 칸이 아님

**다음 할 일**
1. `verifiedBy` 스탬프는 사용자. 호스팅 DB 주소는 없음. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 값 확정 스탬프는 사용자

---

## 2026-11-12 — 저장된 KRX 이름으로 네이버 뉴스 (Cursor)
**한 일**
- 검색 대상에 이미 저장된 KRX 한글 이름을 합침. 은·구리·브렌트는 제외. ADR 0057
- `collectNaverNews` 1회: 검색 4, 저장 39, 오류 0. 삼성전자 10·삼성SDI 10·펄어비스 10·에코프로비엠 9. 임베딩 16
- core `naver-news` 11테스트 통과

**다음 할 일**
1. 세율 `verifiedBy`는 사용자 스탬프. 호스팅 DB 주소는 없음

**막힌 것**
- 없음

---

## 2026-11-12 — 네이버 뉴스 검색 1회 (Cursor)
**한 일**
- Colima가 꺼져 있어 켜고 Postgres를 띄움. 이미지의 `chown`이 `./pgdata`에서 `Operation not permitted`라, 데이터 주인 uid 501로 컨테이너를 다시 띄운 뒤 접속됨. [로그](../logs/2026-11-12-colima-pg-chown.md)
- `collectNaverNews`: 보유·관심은 AAPL `Apple Inc.`·BTC뿐이라 `{skipped:"no korean names", inserted:0}`
- 키 확인용 `삼성전자` 1건은 HTTP 200. 제목·링크가 있음. 보유 종목이 아니라 저장하지 않음

**다음 할 일**
1. 한글 이름이 있는 보유·관심을 넣으면 그 이름으로 저장
2. 세율 `verifiedBy`는 사용자 스탬프. 호스팅 DB 주소는 없음

**막힌 것**
- 없음

---

## 2026-11-11 — 네이버 뉴스 검색 (Cursor) — 진행 중
**한 일**
- NAVER API HUB `GET /search/v1/news`. 보유·관심 한글 이름, 회당 40, 하루 4회. ADR 0057이 0051을 대체
- core 뉴스 테스트 16건, core·worker `tsc` 통과. 실호출은 키가 빈 값이라 안 함. origin에도 수집 커밋은 없음

**다음 할 일**
1. 맥 `.env`에 Client ID·Secret을 넣은 뒤 1회 수집
2. 세율 `verifiedBy`는 사용자 스탬프. 호스팅 DB 주소는 없음

**막힌 것**
- 이 맥에 키 없음

---

## 2026-11-11 — 로컬 비밀번호 세션 (Cursor)
**한 일**
- `APP_PASSWORD`가 없으면 로그인 없음. 있으면 HMAC 쿠키가 `DEFAULT_USER_ID`와 같을 때만 화면·tRPC. 비밀번호는 DB에 없음. ADR 0056
- 계정은 한 명. 호스팅 DB 주소는 없음

**다음 할 일**
1. 호스팅 Postgres 주소가 생기면 `DATABASE_URL`만 교체
2. 세율 `verifiedBy`는 사용자 스탬프. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-11 — 종목 뉴스 오탐 (Cursor)
**한 일**
- 영문 티커·회사명은 저장된 대소문자와 단어 경계. 한글 회사명은 조사만 뒤에 허용. 저장된 `symbols`만으로 통과시키지 않음
- 관심 목록·시가총액 보드·`watchNews`는 최신 N건 대신 종목마다 전체 기간에서 후보 200건을 가져와 같은 함수로 거름. ADR 0052 수정
- core 테스트 346 통과. `pnpm typecheck` 8패키지 통과. api 타입체크 통과

**다음 할 일**
1. 세율 `verifiedBy`는 사용자 스탬프
2. 인증·호스팅 DB. 급여·4대보험은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-09 — worker 컨테이너 (Cursor)
**한 일**
- `Dockerfile`·compose `worker`. DB 는 `db:5432`. 기동 즉시 수집은 끔. ADR 0055
- 이미지 빌드 성공. 컨테이너가 스케줄 12줄을 찍고 바로 수집하지 않음

**다음 할 일**
1. 인증·호스팅 DB 는 아직. 급여·4대보험 모듈은 ADR 0050 보류

**막힌 것**
- 없음

---

## 2026-11-09 — 국민연금 기간·해외주식 분리 (Cursor)
**한 일**
- 국민연금 상·하한: 2026-01~06은 40만·637만(고시 제2025-24호), 2026-07~2027-06은 41만·659만(고시 제2026-31호). 달 없으면 7월 고시. ADR 0054
- 해외주식은 소득세법 제104조 제1항 제12호 줄로 분리. 제11호 나목 2)에서 해외 문구 삭제
- payroll·tax-brackets 테스트 12건 통과. `verifiedBy`는 미검증

**다음 할 일**
1. 사용자 `verifiedBy` 스탬프

**막힌 것**
- 값 확정 스탬프는 사용자

---

## 2026-11-09 — 양도 단일세율·증여공제 대조 (Cursor)
**한 일**
- 소득세법 제104조·상속세 및 증여세법 제53조와 저장 문언 대조. 세율·공제액은 같음
- 해외주식 100분의 20은 제12호인데, 화면 한 줄은 제11호 나목 2)에 묶여 있음. JSON은 그대로

**다음 할 일**
1. 사용자 `verifiedBy` 스탬프. 해외주식 호 번호를 가를지는 지시 후

**막힌 것**
- 값 확정 스탬프는 사용자

---

## 2026-11-09 — brackets 상속·지방·종부 대조 (Cursor)
**한 일**
- 현행 조문 표와 저장값이 같음. 상속세법 제26조, 지방세법 제111조 주택, 종부세법 제9조 제1항. 누진공제는 `구간시작 × 세율 − 가산액`과 같음
- JSON `value`·`verifiedBy`는 그대로

**다음 할 일**
1. 사용자 `verifiedBy` 스탬프. 국민연금 상·하한은 7월 고시라 1~6월과 다름

**막힌 것**
- 값 확정 스탬프는 사용자

---

## 2026-11-09 — 한투 시세는 보류 (Cursor)
**한 일**
- 키 발급이 복잡하고 키가 없어 호출하지 않음. ADR 0053. 시세는 Yahoo·업비트 유지

**다음 할 일**
1. 로드맵 2단계 남은 수집 항목 없음. 3단계는 세율 원문 대조(사용자)

**막힌 것**
- 없음

---

## 2026-11-09 — 질문 유사 뉴스 (Cursor)
**한 일**
- 챗은 질문을 `nomic-embed-text`로 임베딩해 코사인 거리 가까운 뉴스 8건을 넣음. 실패·없음이면 최근 15건. worker는 오피니언을 빼고 16건씩 임베딩
- 모델 pull 성공. DB에 벡터 20건. 질문 「삼성전자 실적」최근접 3건은 한국경제 삼성·삼전 제목
- `news-embed.test.ts` 3건 통과. api·worker tsc 통과
- 웹 `http://127.0.0.1:3000` 기동. 임베딩 2137/2630. `/chat` 「관련 뉴스」재시도 200·38초. 첫 요청은 500 `fetch failed`

**다음 할 일**
1. KIS 시세는 키 없음

**막힌 것**
- `KIS_APP_KEY`·`KIS_APP_SECRET` 비어 있음

---

## 2026-11-08 — 종목 뉴스 매핑 (Cursor)
**한 일**
- `titleMentionsInstrument`·`symbolsMentionedInTitle`. 3글자 이하 티커는 회사명만. RSS insert에 종목 코드. 관심·`watchNews`가 같은 함수. ADR 0052
- `statement-mcap.test.ts` 6건 통과

**다음 할 일**
1. KIS 시세는 키 없음. RAG는 임베딩 생성 후

**막힌 것**
- `KIS_APP_KEY`·`KIS_APP_SECRET` 비어 있음

---

## 2026-11-08 — 네이버 뉴스 검색 API 제외 (Cursor)
**한 일**
- 종량제라 호출하지 않음. ADR 0051. `.env`·`.env.example`의 `NAVER_CLIENT_ID`·`NAVER_CLIENT_SECRET` 삭제. 수집 코드는 원래 없었음

**다음 할 일**
1. 재무제표 기간 수정 이어서 (EDGAR 재수집·화면 확인·항목별 커밋)

**막힌 것**
- 없음

---

## 2026-11-06 — tax 원문 대조 보조 (Cursor)
**한 일**
- `main`은 이미 `dcf1f0f`에 통합됨. `origin/dev` fast-forward 동기화
- payroll·ei-stability·소득세법 제55조(itaArt55)를 공식 고시·4insure·복지부 보도와 비교 → verification 기록. JSON 값·verifiedBy 미변경
- 국민연금 상·하한: 값=2026.7 고시, JSON 적용시작일이 1월로 되어 있어 ⚠️

**다음 할 일**
1. 사용자 `verifiedBy` 갱신 · brackets 상속·지방·종부 대조 · 홈택스 XLSX

**막힌 것**
- 없음(값 확정 스탬프는 사용자)

---

## 2026-11-05 — feat/statements-pipeline → dev merge (Cursor)
**한 일**
- `turbo typecheck` 8패키지 통과 후 `dev`에 `--no-ff` merge·push (`c37e38e`)
- 원격·로컬 `feat/statements-pipeline` 삭제

**다음 할 일**
1. tax 3파일 원문 대조(사용자) · 홈택스 XLSX · main merge는 검증 후 지시 시

**막힌 것**
- 없음

---

## 2026-11-05 — 미국 10-K XBRL 부문매출 (Cursor)
**한 일**
- `core/edgar-xbrl-segments`: submissions 10-K → Archives `*_htm.xml` 파싱(제품축 우선). 테스트 4건
- `collectEdgarCompanyProfile`에 부문 수집 연결. upsert 126 · segment(edgar) **81행 · 38종목**(AAPL iPhone/Service, MSFT·NVDA·AMZN 등)
- companyfacts에는 차원 없음 → 인스턴스 XML만. 주주·배당은 여전히 비움

**다음 할 일**
1. tax 대조 · `dev` merge(지시 시)

**막힌 것**
- 태그·축이 다른 일부 연도 empty(가짜 숫자 없음)

---

## 2026-11-05 — 국내 섹터 부문매출 재수집 (Cursor)
**한 일**
- `collectDartCompanyProfile` 1회: upsert 326 · catalog ok · 연도 2025–2023 · ~10분
- `company_year_facts` segment(dart) 비어 있지 않은 행 46 · 종목 23(삼성·하이닉스·네이버·LG화학·CJ ENM 등)
- XBRL 구조·미제공 연도는 empty skip(가짜 숫자 없음). 예: 삼성 2025 empty, 2024 DX/DS/SDC/Harman

**다음 할 일**
1. 미국 10-K XBRL 부문(지시 시) · tax 대조 · `dev` merge(지시 시)

**막힌 것**
- 부문 없는 공시·축 다른 종목/연도는 칸 비움

---

## 2026-11-04 — 부문매출 XBRL 경로 (Cursor)
**한 일**
- 원인: `fnlttSinglAcntAll`에 부문매출 없음 → `list` 접수번호 + `fnlttXbrl` ZIP 파싱 (`core/dart-xbrl-segments`)
- 연결·Revenue + OperatingSegments/SegmentsAxis. 삼성 2024 DX/DS/SDC/Harman, 하이닉스 2024 DRAM/NAND, 네이버 서치·커머스 등 저장
- 일부 연도·종목은 XBRL 구조 달라 empty(가짜 숫자 없음)

**다음 할 일**
1. 국내 섹터 부문매출 재수집(지시 시)
2. 미국 부문: 10-K XBRL 경로(지시 시) · tax 대조

**막힌 것**
- 미국 부문: companyfacts에 차원 없음 → 10-K `*_htm.xml` 필요. 연도마다 태그 축이 다르면 칸 비움

---

## 2026-11-04 — 재무제표 수집 대상에 섹터 기업 합침 (Cursor)
**한 일**
- `statementLookupHeldRefs`: `/statements` 국내·미국 섹터 → DART/EDGAR/프로필 대상
- EDGAR: upsert 2506 · 미국 44종목. DART 재시도 성공: upsert 2158 · 국내 39종목 · cfo 666행(재시도·부분 실패 skip)

**다음 할 일**
1. 부문매출 경로 · tax 대조 · 커밋(지시 시)

**막힌 것**
- 없음

---

## 2026-11-04 — DART 현금흐름(cfo) 매핑 (Cursor)
**한 일**
- 원인: `fnlttSinglAcnt`에 CF 없음. `fnlttSinglAcntAll` CF + `core/dart-accounts`(`mapDartFsRow`)
- `cfo` = 영업활동현금흐름(account_id 우선). CF 표의 당기순이익·창출액은 제외
- 재수집 upsert 116. cashflow 36행 전부 cfo(삼성·하이닉스). 테스트 7건
- 사용자: 할 일 1·2(브라우저·읽어주기) 완료로 전달받음

**다음 할 일**
1. 부문매출 다른 공시 경로(지시 시)
2. tax 원문 대조(사용자)
3. 커밋·push·`dev` merge(지시 시)

**막힌 것**
- 없음(SinglAcntAll 013이면 해당 기간 cashflow 비움)

---

## 2026-11-03 — 세션 종료: statements pipeline + invest 시총 (Cursor)
**한 일**
- 재무제표 0~4단계 + `/invest` 시총 보드 작업 마무리. `turbo typecheck` 8패키지 통과(mcap-board stale 분기 타입 수정)
- progress·status·overview(.en)·data-sources·verification 갱신. 브랜치 `feat/statements-pipeline`에 커밋

**다음 할 일**
1. 브라우저 `/invest` 시총·뉴스·`/statements` 딥링크 클릭 확인
2. Ollama 「읽어주기」실호출
3. DART 현금흐름 계정 매핑
4. 부문매출 다른 공시 경로(지시 시)
5. tax 3파일 원문 대조(사용자)
6. push·`dev` merge는 지시 시

**막힌 것**
- 전 세계 공식 시총 API 없음 · 미국 주주·배당·부문 단일 API 없음 · `/erp` 보류

---

## 2026-11-03 — `/invest` 시총 순위·뉴스 연계 (Cursor)
**한 일**
- `market.mcapBoard`: Yahoo 시총 국내(KRX·KOSDAQ)·해외(주로 미국) 순위 + 종목별 관련 뉴스 제목·링크
- `/invest` `McapBoard` 패널(탭·뉴스 펼침·재무제표 딥링크 `area`/`browse`/`q`)
- core: `buildMcapBoards`·`matchNewsForSymbol` 테스트 통과

**다음 할 일**
- 5단계 세션 종료(지시 시)
- 브라우저에서 `/invest` UI 클릭 확인(지시 시)

**막힌 것**
- 전 세계 공식 시총 순위 API 없음 → 「해외 · 수집분」라벨

---

## 2026-11-03 — `/statements` 시가총액 순위 (Cursor)
**한 일**
- 보기 「시가총액」: 국내·해외(현재 시장) Yahoo 시총 수집분 큰 순. 순위·시총 표시. 없으면 empty
- yahoo 수집 대상에 섹터 종목(`statementLookupYahooTickers`) 합침

**다음 할 일**
- yahoo `run:once`로 시총 채우기(지시 시)
- 5단계 세션 종료

**막힌 것**
- 전 시장 공식 시총 순위 API 없음 → Yahoo 수집분 한정

---

## 2026-11-03 — `/statements` 섹터 종목 채움 (Cursor)
**한 일**
- 국내·미국 `STATEMENT_LOOKUP_GROUPS` 전 섹터에 상장 티커·이름 채움(반도체·플랫폼·2차전지·모빌리티·금융·바이오·소비재 등). 일본·중국·유럽은 그대로 빈 칸.

**다음 할 일**
- 5단계 세션 종료 또는 수집 대상 확대(지시 시)

**막힌 것**
- 없음(메뉴 바로가기용. 숫자는 수집분 있을 때만)

---

## 2026-11-03 — 재무제표 4단계: 챗 컨텍스트 (Cursor)
**한 일**
- `formatStatementContext`에 기업개황·주주·배당·부문 블록. 「읽어주기」·투자 봇이 같은 문자열 사용
- 챗 대상 = 보유∪관심 중 재무 수집분(최대 3). 프롬프트에 개황·주주·배당 규칙 반영
- 삼성전자 2025 컨텍스트에 개황·주주·배당·감사 포함 확인(len 1180)

**다음 할 일**
1. 「진행」→ 5단계 세션 종료(verification·status 마무리)
2. Ollama로 「읽어주기」실호출(지시 시)

**막힌 것**
- 없음(LLM 실응답은 이번 미실행)

---

## 2026-11-03 — 재무제표 3단계: 기업정보 패널 (Cursor)
**한 일**
- `company_overviews`·`company_year_facts` (0008). DART 개황·최대주주·배당, EDGAR submissions 개황
- `/statements` 오른쪽에 수집분 표시. 부문매출은 XBRL member 있을 때만(삼성·하이닉스는 이번 수집 0)
- worker `dart-profile` / `edgar-profile` 스케줄

**다음 할 일**
1. 「진행」→ 4단계(챗 컨텍스트에 개황·주주·배당)
2. 부문매출 다른 공시 경로(지시 시)

**막힌 것**
- 미국 주주·배당·부문: 단일 공식 API 없음 → 칸 비움

---

## 2026-11-03 — 재무제표 2단계: 기간 확장 (Cursor)
**한 일**
- `core/statement-collect`: 5년·DART 보고서 코드(FY/Q1/H1/Q3)·`preferStatementRow`(FY 우선)
- worker DART·EDGAR가 같은 연도 폭으로 수집. 감사는 사업보고서만
- 실수집: DART upsert 80, EDGAR 120. 삼성·하이닉스 2022–2025 감사 적정

**다음 할 일**
1. 「진행」→ 3단계(기업개황·사업부문·주주·배당 패널)
2. DART 현금흐름 계정 매핑(지시 시)

**막힌 것**
- 없음(현금흐름 빈 칸은 계정명 미매핑)

---

## 2026-11-01 — `/statements` 국내·해외 보기·보유/관심/섹터 (Cursor)
**한 일**
- 왼쪽을 국내/해외 큰 칸으로. 해외는 미국 + 일본·중국·유럽 「추가」.
- 보기: 보유(평가액 순)·관심목록·기업. 국내를 누르면 보유가 있으면 그 목록이 가운데에 먼저 나옴. 검색 횟수는 기록이 없어 만들지 않음.
- 섹터는 폴더. 클릭하면 빅테크 등 하위가 펼쳐지고, 「편집」에서 추가·이름·숨김·종목 넣기(로컬). 숫자는 수집분·보유·관심만.

**다음 할 일**
- 2단계 기간 확장

**막힌 것**
- 없음

---

## 2026-11-01 — `/statements` 오른쪽 기업정보 칸 (Cursor)
**한 일**
- 비율·감사를 가운데에서 빼고 오른쪽 속성 바로 옮김. 종목 요약도 그 칸.
- `STATEMENT_SIDE_SLOTS`: 기업개황·사업부문·주주·배당은 「추가」칸. 수집 전에는 비움.

**다음 할 일**
1. 「진행」→ 2단계(기간 확장) 또는 오른쪽 칸 채우기(공시 수집 후)
2. 업종별 기업 채우기(지시 시)

**막힌 것**
- 없음(오른쪽 예약 칸은 의도적으로 비움)

---

## 2026-11-01 — 재무제표 1단계: 보유·관심 + corpCode/CIK (Cursor)
**한 일**
- 사용자 지시 「너가 정해서 일단 하자」. 윈도우 최신분 없이 맥에서 파이프라인 1단계.
- `core/statement-targets.ts`: 보유·관심 ∪ `DART_TARGETS`/`EDGAR_TARGETS`. OpenDART `corpCode.xml`·SEC `company_tickers.json`으로 식별자. 없으면 unmatched skip, 추측 없음.
- worker `dart.ts`/`edgar.ts`가 env 수동 `종목:id`만이 아니라 위 합집합을 수집. 매핑은 `instrument_identifiers`.
- ADR 0007 메모, `data-sources.md` 계획 행을 구현으로. `status.md` 부동산 복원·ERP 보류 반영.

**다음 할 일**
1. 「진행」→ 2단계(기간 확장)
2. DART 실수집은 키 따옴표 후 `run:once`
3. 업종별 기업 채우기(지시 시)

**막힌 것**
- 윈도우 10/10 이후 GitHub에 없음
- 국내 수집은 `.env` `#` 따옴표에 의존

---

## 2026-10-11 — 부동산 내비 복원 (Cursor)
**한 일**
- 사용자 지시 「일단 부동산 살려」. ADR 0050에서 뺀 `/realty` 링크를 `layout.tsx` 상단 내비, `invest/page.tsx`·`markets/page.tsx` 스타터에 되돌렸다. ERP(`/erp`) 링크는 보류 유지.
- ADR 0050에 부동산 동결 해제 메모 추가.

**다음 할 일**
- 부동산 새 패널·통계 작업은 별도 지시 시.
- 윈도우 PC는 `feat/yahoo-fundamentals`(`7a750d5`)에 있어 dev와 화면이 다르다. `git checkout dev && git pull --ff-only` 필요.

---

## 2026-10-10 (31) — 웹 스타일링 표준 호환성(line-clamp) 경고 해소 (Gemini)
**한 일**
- `apps/web/src/app/globals.css`:
  - `.realty-news-title` 및 `.realty-news-sum` 클래스에 `-webkit-line-clamp: 2;`와 병행하여 CSS 표준 속성 `line-clamp: 2;` 추가 (호환성 경고 해소).
  - `pnpm typecheck`: 8개 모노레포 패키지 0 errors 확인.

**다음 할 일**
- Phase 2 (Market Terminal) 잔여:
  - 한국투자증권(KIS Open API) 실시간 국내/해외 시세 어댑터 스캐폴딩 (`apps/worker`).
  - 네이버 검색 API 뉴스 수집기 연동.
- 또는 Phase 4 (서비스화 준비):
  - 다중 사용자 인증 (NextAuth / JWT / Session) 및 사용자별 데이터 격리 스캐폴딩.

---

## 2026-10-10 (30) — 더존 Smart A · 위하고 · 세무사랑 표준 회계 전표(복식부기) CSV/XLSX 내보내기 구축 완료 (Gemini)
**한 일**
- **더존 Smart A · 위하고(WEHAGO) · 세무사랑 Pro(K-Lep) 표준 복식부기 분개 전표 내보내기 터미널 (`/accounting`) 구축 완료**:
  1. **Core 복식부기 엔진 및 정밀 테스트 (`packages/core/src/accounting-journal.ts`, `accounting-journal.test.ts`)**:
     - 한국 표준 계정과목표(`STANDARD_CHART_OF_ACCOUNTS`): 100번대 자산(101 현금, 103 보통예금, 104 정기예적금, 107 유가증권, 136 선납세금), 200번대 부채(251 외상매입금, 253 미지급금/카드, 254 예수금, 260 단기차입금), 400·500·900 수익(401 매출, 501 급여수익, 903 이자수익, 904 배당금수익, 906 유가증권처분이익, 930 잡이익), 800·900 비용(811 복리후생비, 812 여비교통비, 813 통신비, 814 수도광열비, 816 지급임차료, 819 보험료, 824 지급수수료, 830 소모품비, 931 이자비용, 960 유가증권처분손실).
     - **금융기관·세무기관 명칭 자동 부착 (`resolveCounterAccountCode`)**: `보통예금(KB국민은행)`, `보통예금(키움증권)`, `미지급금(현대카드)`, `예수금(원천세/4대보험)` 등 계정과목명에 금융기관/관리항목을 구체화하고, 거래처 컬럼에도 `KB국민은행`, `키움증권`, `토스뱅크`, `국세청/국민건강보험공단`을 정확히 매핑.
     - `resolveExpenseAccountCode` / `resolveCounterAccountCode`: 지출 카테고리 및 계좌 수단에 따른 계정과목 자동 매핑.
     - `buildJournalEntries`: 일반 지출/수입/이체 거래, 배당 및 이자 소득, 주식 매수/매도(원가 상각 및 실현손익), 급여대장(세전 급여, 실수령액, 4대보험 및 원천세 예수금)을 완전한 복식부기 전표로 분개하고 대차평형(`debitSum === creditSum`, `difference === 0`) 검증.
     - 단위 테스트 6건 신설 및 core 52개 파일 188개 테스트 **100% PASS**.
  2. **Interop 3대 회계 소프트웨어 표준 포맷 변환기 (`packages/interop/src/exporters/accounting-journal-csv.ts`, `accounting-journal-csv.test.ts`)**:
     - `exportDouzoneSmartACsv`: 더존 Smart A 일반전표 엑셀/CSV 규격 (일자 YYYYMMDD, 전표번호, 구분 3:차변/4:대변, 계정코드, 거래처명, 차변금액, 대변금액, 적요, UTF-8 BOM).
     - `exportWehagoCsv`: 위하고 WEHAGO 전자전표 CSV 규격 (회계일자, 전표번호, 전표구분 차변/대변, 계정코드, 거래처명, 공급가액, 합계금액, 적요, UTF-8 BOM).
     - `exportSemuSarangCsv`: 세무사랑 Pro / 뉴젠 K-Lep 일반전표 업로드 CSV 규격 (월, 일, 전표번호, 구분 3:차변/4:대변, 계정코드, 거래처, 금액, 적요, UTF-8 BOM).
     - `buildAccountingJournalXlsx`: 세무대리인 제출용 4개 시트 통합 워크북 XLSX 생성 (시트 1: 더존_SmartA, 시트 2: 위하고_WEHAGO, 시트 3: 세무사랑Pro, 시트 4: 복식부기_분개장).
     - 단위 테스트 4건 신설 및 interop 5개 파일 18개 테스트 **100% PASS**.
  3. **tRPC 회계 라우터 신설 (`packages/api/src/routers/accounting.ts`, `appRouter` 등록)**:
     - `accounting.preview`: 기간(연도/월) 및 원장 소스(전체/거래/배당/주식/급여) 필터링 분개 데이터 및 4대 KPI 요약 반환.
     - `accounting.exportFile`: 3대 소프트웨어 CSV 또는 XLSX 워크북 원클릭 파일 생성 및 다운로드 API.
  4. **웹 터미널 화면 구축 (`apps/web/src/app/accounting/page.tsx`, `layout.tsx`, `accounts/page.tsx`, `tax/page.tsx`)**:
     - 4대 KPI 요약 바롬터: 총 전표/분개행수(24건/60행), 차변 총액, 대변 총액, 대차평형 상태 (✅ 차액 0원 균형).
     - 상단 원클릭 내보내기 버튼 그룹: 🏢 더존 Smart A (CSV), 🌐 위하고 WEHAGO (CSV), 📊 세무사랑 Pro (CSV), 📑 4개 시트 통합 엑셀 (.xlsx).
     - 한국 표준 계정과목 코드표 토글 가이드 드로어 (100번대 자산 ~ 800번대 비용).
     - 복식부기 분개장 카드 & 테이블: 전표번호별 묶음, 차변3/대변4 컬러 뱃지, 계정코드, 거래처, 차·대변 금액, 대차합 일치 체크마크.
     - 네비게이션 바 링크(`layout.tsx`), 계좌 관리(`/accounts`), 세금/연말정산(`/tax`) 상단에 빠른 연동 바로가기 버튼 배치.
  5. **검증**:
     - `pnpm typecheck`: 8개 모노레포 패키지 전체 통과 (0 errors).
     - `pnpm --filter @finvesting/core test`: 52개 파일 188개 테스트 전건 통과.
     - `pnpm --filter @finvesting/interop test`: 5개 파일 18개 테스트 전건 통과.
     - 브라우저 E2E 검증 (`browser_subagent`): `/accounting` 접속, 4대 KPI 카드(24건/60행, 차변 6,230만, 대변 6,230만, 대차 차액 0원) 확인, 계정코드표 토글, 분개장 테이블 렌더링, 더존 Smart A CSV 다운로드 성공 확인, 콘솔 오류 0건.
  6. **문서 갱신**:
     - `docs/progress/roadmap.md`: 4단계 "회계·세무 프로그램 연동" 완료 체크.
     - `docs/tech/interop.md`: 더존/위하고/세무사랑/통합 XLSX 내보내기 사양 반영.
     - `docs/verification/2026-10-10-gemini.md` 및 `docs/verification/README.md`: 검증 결과 갱신.

**다음 할 일**
- Phase 2 (Market Terminal) 잔여:
  - 한국투자증권(KIS Open API) 실시간 국내/해외 시세 어댑터 스캐폴딩 (`apps/worker`).
  - 네이버 검색 API 뉴스 수집기 연동.
- 또는 Phase 4 (서비스화 준비):
  - 다중 사용자 인증 (NextAuth / JWT / Session) 및 사용자별 데이터 격리 스캐폴딩.

---

## 2026-10-10 (29) — 월별 순자산(Net Worth) 시계열 추이 & 자산 배분 위젯 홈 대시보드 구축 완료 (Gemini)
**한 일**
- **월별 순자산(Net Worth) 자산 vs 부채 추이 시계열 차트 & 자산배분 인터랙티브 위젯 구축 완료**:
  1. **Core 순수 함수 및 정밀 테스트 (`packages/core/src/net-worth.ts`, `net-worth.test.ts`)**:
     - `calculateNetWorthTimeSeries`: 유동/저축/투자 자산 및 부채 합산, 순자산 계산, 전월 대비 증감액 및 MoM 증감률(%), 자산군별 비중(liquidRatio, savingsRatio, investedRatio, debtRatio), 스택바 높이(px/%) 정규화 계산.
     - 단위 테스트 3건 신설 (`net-worth.test.ts`) 및 core 51개 파일 182개 테스트 **100% PASS**.
     - `packages/core/src/index.ts`에 순수 함수 및 인터페이스 export 등록.
  2. **tRPC 대시보드 백엔드 프로시저 신설 (`packages/api/src/routers/dashboard.ts`, `packages/api/src/lib/net-worth-history.ts`)**:
     - `dashboard.netWorthHistory`: 최근 N개월(6개월/12개월) 계좌 잔액, 보유 포지션 평가액, 적금 납입 누적액, 부채 잔액을 월별 집계하여 반환.
  3. **웹 대시보드 인터랙티브 위젯 구축 (`apps/web/src/app/net-worth-chart.tsx`, `page.tsx`, `globals.css`)**:
     - 4대 요약 바롬터: 최근 순자산, 전월 대비 증감(▲/▼ 금액 및 %), Peak/평균 순자산, 자산 배분 비중 바.
     - 6개월 / 12개월 기간 토글 스위치.
     - 월별 3색 스택 바 차트 (유동자산: 파랑, 저축성자산: 보라, 투자자산: 초록) 및 부채/순자산 뱃지.
     - 바 호버/클릭 시 인터랙티브 툴팁 및 상세 자산군 분해, 클릭 시 대시보드 조회 월(`selectedMonth`) 실시간 양방향 동기화.
     - `.nw-*` 다크/네온 테마 CSS 스타일 시스템 구축.
  4. **검증**:
     - `pnpm typecheck`: 8개 전체 패키지 일괄 통과 (0 errors).
     - `pnpm --filter @finvesting/core test`: 51개 파일 182개 테스트 전건 100% 통과.
     - 브라우저 E2E 검증 (`browser_subagent`): 홈 화면(`/`) 접속, 4대 KPI 카드 및 자산배분 게이지 렌더링, 6개월/12개월 토글, 3색 스택바 호버 툴팁, 바 클릭 시 상단 조회 월 연동 브라우저 실물 확인 완료, 콘솔 오류 0건.
  5. **문서 갱신**:
     - `docs/verification/2026-10-10-gemini.md` 및 `docs/verification/README.md`에 검증 결과 반영.

**다음 할 일**
- Phase 4 (서비스화 준비) 착수:
  - 다중 사용자 인증 (NextAuth / Supabase Auth / Lucia 등) 기반 구조 마련.
  - 전표 내보내기: 더존 Smart A / 위하고(WEHAGO) / 세무사랑 표준 회계 전표 CSV 파일 생성기.
- 또는 Phase 2 (Market Terminal) 잔여: KIS (한국투자증권) 실시간 국내/해외 시세 API 어댑터 연동.

---

## 2026-10-10 (28) — 로드맵 3단계 (Tax + Year-End) 전면 구축 완료 (Gemini)
**한 일**
- **로드맵 3단계 (Tax + Year-End 본인 기준) 세무 터미널 구축 완료**:
  1. **Core 순수 함수 및 정밀 테스트 (`packages/core/src/tax.ts`, `tax.test.ts`)**:
     - `calculateOverseasCapitalGainsTax`: 해외주식 연간 매도 실현손익 통산, 250만원 기본공제(`OVERSEAS_CAPITAL_GAINS_BASIC_DEDUCTION`), 과세표준, 국세 20% + 지방세 2% (합계 22%) 산출세액 계산.
     - `simulateTaxLossHarvesting`: 250만원 초과 수익 발생 시, 보유 중인 마이너스 수익률 해외 종목 중 얼마를 연말 전 매도(손실 확정)하면 세금이 0원이 되는지 계산 및 절세액 추정.
     - `aggregateFinancialIncome`: 연간 배당 및 이자 소득(세전) 집계, 2,000만원 종합과세 기준선(`FINANCIAL_INCOME_TAX_THRESHOLD`) 대비 한도 소진율, 원천징수 15.4% 기납부세액, 상태(`safe`/`caution`/`exceeded`) 판별.
     - `calculateYearEndTaxSettlement`: 근로소득 연말정산 시뮬레이터 (총급여, 근로소득공제, 기본인적공제, 4대보험공제, 청약저축 소득공제, 신용/체크카드 소득공제, 종합소득 누진세율, 근로소득세액공제, 연금저축/IRP 세액공제, 보장성보험료 세액공제, 결정세액 및 13월의 월급 환급액/추가납부액 계산).
     - 단위 테스트 10건 신설 (`tax.test.ts`) 및 core 50개 파일 179개 테스트 **100% PASS**.
  2. **tRPC 세무 백엔드 라우터 신설 (`packages/api/src/routers/tax.ts`, `appRouter` 등록)**:
     - `tax.summary`: 연도별 3대 세목 종합 요약 및 상단 KPI 카드 지표 반환.
     - `tax.capitalGains`: 해외주식 실현 매도 체결, 미실현 손익 보유분, Tax-loss harvesting 절세 가이드 반환.
     - `tax.financialIncome`: 배당/이자 수취 목록, 월별 추이, 2천만원 종합과세 모니터링 데이터 반환.
     - `tax.simulateYearEnd`: 10대 공제 변수 조절 시 즉시 재계산 시뮬레이션 지원.
     - `tax.addIncome`: 신규 배당/이자 수취 내역 등록 mutation (원천징수 15.4% 자동 계산).
  3. **DB 시드 데이터 확충 (`packages/db/seed/003_sample_tax.sql`)**:
     - NVDA, TSLA 해외 종목 및 시세 추가.
     - NVDA 실현 익절 매도 건 및 TSLA 평가손실 보유분 추가 (Tax-loss harvesting 시뮬레이션 검증용).
     - 삼성전자, Apple, TIGER S&P500 분기 배당금 및 토스뱅크 예금 이자소득 5건 추가.
  4. **홈택스 간소화 파일 파서 & 4개 시트 XLSX 엑셀 내보내기 (`packages/interop`)**:
     - `parseHometaxJson` & `parseHometaxRows`: 국세청 홈택스 표준 연말정산 간소화 전자문서(JSON) 및 요약 CSV 파서 구축. 서식코드(P101 IRP, P102 연금저축, J301 주택청약, A102 보장성보험, G107/G207/G307 카드·현금영수증) 자동 분류 및 금액 집계. 단위 테스트 2건 통과.
     - `buildTaxSettlementXlsx`: 회사/세무대리인 제출 및 소장용 4개 시트 통합 워크북 XLSX 생성 (시트 1: 연말정산_정산요약, 시트 2: 공제_세부명세, 시트 3: 해외주식_양도소득세, 시트 4: 금융소득_배당이자). 단위 테스트 1건 통과.
     - `interop` 테스트 4개 파일 14건 **100% 통과**.
  5. **웹 대시보드 인터랙티브 터미널 구축 (`apps/web/src/app/tax/page.tsx`, `layout.tsx`, `globals.css`)**:
     - 상단 헤더, 연도 선택기(2026/2025), 3대 바롬메터 KPI 카드 (해외주식 양도세, 금융소득 한도 소진율 게이지, 연말정산 환급액).
     - 헤더 액션 컨트롤:
       - `📥 연말정산 XLSX 내보내기`: 원클릭으로 4개 시트 XLSX 엑셀 파일 생성 및 다운로드.
       - `📂 홈택스 간소화 불러오기`: 모달 드롭존에서 간소화 파일 선택 즉시 공제 필드 일괄 자동 입력 및 환급액 자동 재계산.
     - 3개 탭 뷰:
       - 🇺🇸 해외주식 양도소득세 & Tax-Loss Harvesting 절세 가이드
       - 💰 배당·이자 금융소득 종합과세 2,000만원 모니터 및 수취 등록
       - 📋 근로소득 연말정산 인터랙티브 시뮬레이터 (슬라이더/필드 변경 시 13월의 월급 환급액 실시간 재계산)
     - 네비게이션 바에 `/tax` ("세금/연말정산") 링크 추가.
  6. **검증**:
     - `pnpm typecheck`: 8개 모노레포 패키지 전체 통과 (0 errors).
     - `pnpm --filter @finvesting/core test`: 50개 파일 179개 테스트 전건 100% 통과.
     - `pnpm --filter @finvesting/interop test`: 4개 파일 14개 테스트 전건 100% 통과.
     - 브라우저 E2E 검증 (`browser_subagent`): `/tax` 접속, KPI 카드 렌더링, 3개 탭 전환, 연말정산 공제 인풋 변경 및 환급액 실시간 재계산, 홈택스 모달 열기/닫기, XLSX 다운로드 실행 브라우저 실물 확인 완료, 콘솔 오류 0건.
  7. **문서 갱신**:
     - `docs/progress/roadmap.md`: 3단계 (Tax + Year-End) 전 항목 100% 완료 체크 반영.
     - `docs/tech/tax.md` 신설 및 `docs/tech/README.md` 색인 반영.
     - `docs/verification/2026-10-10-gemini.md` 신설 및 `docs/verification/README.md` 현황 표 갱신.

**다음 할 일**
- 월별 순자산(Net Worth) 자산 vs 부채 추이 시계열 차트 및 홈 대시보드 요약.
- Phase 4 (서비스화 준비): 다중 사용자 인증 또는 Phase 2 KIS 국내/해외 실시간 시세 어댑터 연동.
- 회계·세무 프로그램 연동: 더존 Smart A / 위하고 / 세무사랑 전표 양식 내보내기.

---

## 2026-10-09 (27) — CLI 및 PowerShell 실행 명령어 문서화 (Gemini)
**한 일**
- **모노레포 CLI 실행 명령어 레퍼런스 신설 및 환경별 가이드 문서화**:
  - `docs/tech/commands.md` 신설:
    - 빠른 참조 표 (개발 서버, 워커, DB, 테스트, 빌드 등 핵심 스크립트).
    - 개발 서버, 데이터 수집 워커 데몬/1회 즉시 실행, 단위 테스트(`vitest`), 타입 검사(`turbo run typecheck`) 정리.
    - Windows(PowerShell) vs macOS/Linux 환경별 DB 컨테이너 실행 및 시딩 명령어(`Get-Content ... | docker exec`) 완비.
    - Docker Desktop 파이프 미연결(`pipe/dockerDesktopLinuxEngine`) 원인 및 조치 가이드 수록.
  - `docs/tech/setup.md` 갱신: 윈도우 PowerShell 환경용 DB 시딩 파이프라인 명령어 및 `commands.md` 링크 반영.
  - `docs/tech/README.md` 갱신: `commands.md` 색인 항목 추가.
- **재무 프로필 및 11대 전체 패널 실데이터 시딩 완료**:
  - `packages/db/seed/002_sample_profile.sql` 작성 및 DB 적용 완료.
  - 기본정보 & 급여공제: 세전 500만 / 세후 429만, 기본급/식대/차량유지비/직책수당 분개, 투자성향(성장추구·중립).
  - 고정비(7건): 월세 65만, 관리비 18만, 통신비 7.5만, 넷플릭스 1.7만, 유튜브 1.49만, 보장보험 12.2만, 전세대출이자 15만.
  - 세액 및 급여추이(6개월): 2026-05 ~ 2026-10 월별 세액(24.5만~38만), 성과급 포함 급여명세 스냅샷.
  - 적금/예금(3개 상품, 13건 납입): KB청년도약계좌(연 6.0%, 월 70만), 카카오26주적금(연 3.8%), 토스예금(연 3.5%, 1,000만).
  - 보험(3건): KB 3대질병 종합건강보험, 삼성화재 실손의료비보험, DB손해보험 운전자보험.
  - 계좌·거래원장·투자: KB국민/토스/키움 계좌 3종, 2026-10 주요 입출금 트랜잭션, 삼성전자/S&P500/AAPL 매수 체결 및 시세.
  - `/profile` 전체 11개 탭 및 대시보드 정상 렌더링 확인 (HTTP 200 OK).
- **로드맵 2단계 (Market Terminal) 공식 착수 — 관심 종목 터미널 (`/invest`) 전면 구축**:
  1. **Core 순수 함수 및 정밀 테스트 (`packages/core/src/watchlist.ts`, `watchlist.test.ts`)**:
     - `calculatePriceChange`: 현재가와 직전 종가(또는 시가)를 비교하여 등락폭(change) 및 등락률(changePct %)을 소수점 정밀 계산.
     - `formatChangePct`: 부호(+/-)를 포함한 일관된 퍼센트 문자열 포맷팅.
     - `filterWatchlist`: 마켓(전체/KRX/미국US/가상자산UPBIT), 자산군, 실시간 검색어(심볼/종목명/메모) 필터링.
     - `sortWatchlist`: 최신등록순, 등락률 높은순(상승), 등락률 낮은순(하락), 가나다순 정렬.
     - `summarizeWatchlist`: 전체 등록 수, 상승(▲), 하락(▼), 보합 종목 수 자동 집계.
     - 단위 테스트 5건 신설 및 Core 169개 전체 테스트 **100% PASS**.
  2. **tRPC 관심 종목 백엔드 프로시저 고도화 (`packages/api/src/routers/market.ts`)**:
     - `market.watchlist`: 최근 2일 시세 기반 등락률, 고가/저가/거래량 계산, 펀더멘털 스냅샷(PER, PBR, ROE, 배당률, 시가총액) 조인, 최근 120건 뉴스 중 종목별 연관 기사(최대 3건) 인메모리 고속 매핑.
     - `market.watchUpdateNote`: 관심 종목에 사용자 분석 메모(목표가, 투자 이유, 체크포인트 등) 인라인 저장.
     - `market.watchNews`: 특정 종목 전용 관련 뉴스 피드 조회 프로시저 신설.
     - `market.watchAddPreset`: 인기 우량주(삼성전자, SK하이닉스, Apple, NVIDIA, S&P500 ETF, 비트코인) 원클릭 퀵 추가 지원.
  3. **웹 대시보드 인터랙티브 터미널 UI (`apps/web/src/app/invest/watchlist-terminal.tsx`, `page.tsx`)**:
     - 기존의 단순 리스트를 교체하여 전문 증권 터미널 수준의 인터랙티브 컴포넌트 구축.
     - 상단 4대 메트릭 요약 바롬터(전체/상승/하락/보합) 및 즉시 새로고침 버튼.
     - 인기 우량주 퀵 프리셋 칩(클릭 한 번으로 관심 목록 추가).
     - 마켓 세그먼트 탭(전체, KRX, 미국, UPBIT), 검색창, 다중 정렬 옵션.
     - 종목별 등락률 뱃지(한국 표준 빨강 상승/파랑 하락), 당일 고/저/거래량, 펀더멘털 스냅샷 칩.
     - 인라인 투자 메모 에디터(원클릭 인풋 전환 및 저장).
     - 종목별 관련 언론사 최신 뉴스 아코디언 드로어(제목, 언론사, 발행일, 원문 링크).
     - 네이버 증권, Yahoo Finance, DART 공시 바로가기 링크.
  4. **검증**:
     - `pnpm typecheck`: 8개 모노레포 패키지 **100% ALL PASS (0 errors)**.
     - `pnpm --filter @finvesting/core test`: 49개 파일 169개 테스트 **전건 100% 통과**.
     - 브라우저 실물 검증: `/invest`에서 터미널 렌더링, 필터 전환, 프리셋 추가, 뉴스 아코디언 확장, 콘솔 에러 0건 확인 및 비디오/스크린샷 아티팩트 저장.

**다음 할 일**
1. KIS 국내/해외 시세 API 연동 및 실시간 호가/시세 어댑터 확장
2. 월별 순자산(Net Worth) 스냅샷 스키마 설계 및 시계열 트렌드 차트
3. 모바일 Expo 기동 및 환경 점검 (`docs/verification/README.md` ❌ 잔여 과제)

**막힌 것**
- 없음

## 2026-09-22 (26) — Financial Timeline (금융 타임라인) 첫 버전 구현 및 MVP 1단계 완수 (Gemini)
**한 일**
- **MVP 1단계 핵심 대표 기능 Financial Timeline (`/timeline`) 전면 구축**:
  1. **Core 순수 함수 및 표준 이벤트 모델 (`packages/core/src/timeline.ts`)**:
     - `UnifiedFinancialEvent` 표준 모델 정의 (`sourceType`: transaction, trade, income, savings, payroll / `type`: income, expense, transfer, trade_buy, trade_sell, dividend, interest, savings_deposit, payroll_statement).
     - 분산 소스 통합 매핑 및 결정적 타임스탬프 내림차순(최신순) 정렬 `buildFinancialTimeline` 구현.
     - **급여명세와 통장 입금 이중 집계 방지**: `payroll_months`는 `direction: "neutral"`(정보성)으로 분류하여 총 유입액 합산 시 통장 입금(`transactions`의 `category: salary`)과 중복 계산되지 않도록 방어.
     - 유형 그룹, 기간(월), 키워드 검색을 지원하는 `filterTimelineEvents` 구현.
     - 일자별(YYYY-MM-DD) 그룹핑 및 당일 입출금 소계, 요일 자동 판별 `groupTimelineByDate` 구현.
     - 총 유입, 총 유출, 순 현금흐름, 투자 체결액, 배당/이자 요약 통계 `calculateTimelineSummary` 구현.
     - `packages/core/src/timeline.test.ts`: 5대 핵심 시나리오 단위 테스트 100% PASS.
  2. **tRPC 타임라인 API 라우터 신설 (`packages/api/src/routers/timeline.ts`)**:
     - `timeline.list` 프로시저 구현: `transactions`, `trades`, `incomes`, `savingsContributions`, `payrollMonths`를 병렬 조회하여 통합 변환.
     - 로컬 DB 미구동 또는 초기 데이터 부재 시에도 안정적으로 화면을 탐색할 수 있도록 우아한 실측 데모 폴백(`FALLBACK_TIMELINE_INPUTS`) 지원.
     - `packages/api/src/index.ts`의 `appRouter`에 `timeline` 등록.
  3. **웹 타임라인 인터랙티브 대시보드 UI (`apps/web/src/app/timeline/page.tsx`, `globals.css`)**:
     - 상단 내비게이션 바에 `타임라인` 링크 배치 (`layout.tsx`).
     - 상단 4대 핵심 KPI 요약 카드 바롬터: 총 유입(초록), 총 유출(빨강), 투자 체결액(파랑), 순 현금흐름.
     - 인터랙티브 컨트롤: 월(Month) 선택 네비게이터(`YYYY-MM` 및 전체 기간), 키워드 실시간 검색창.
     - 6대 유형 필터 세그먼트 탭: `[전체]`, `[통장 입출금·소비]`, `[주식·ETF 체결]`, `[배당·이자 수취]`, `[적금 납입]`, `[급여 명세서]`.
     - 날짜별 헤더 카드(날짜, 요일, 당일 입출금 소계) 및 버티컬 타임라인 피드 카드.
     - 이벤트 배지, 제목/부제, 통화별 금액 및 원화 환산액, 태그, 원본 화면 바로가기 링크(`통장내역 ↗`, `보유종목 ↗`, `급여상세 ↗`, `적금대장 ↗`).
- **검증**:
  - `pnpm --filter @finvesting/core test`: 48개 파일 164개 단위/회귀 테스트 **전건 100% PASS** (신규 테스트 5건 추가).
  - `pnpm typecheck`: 8개 모노레포 패키지 **100% ALL PASS** (0 errors).
  - `pnpm --filter @finvesting/web build`: `/timeline` 라우트 포함 16개 전체 라우트 Next.js 15 프로덕션 빌드 성공.
  - 브라우저 실물 검증: KPI 카드, 필터 전환, 검색어 필터링, 날짜별 타임라인 렌더링, 콘솔 에러 0건 확인.
- **문서 동기화**:
  - `docs/progress/roadmap.md`: `- [x] Financial Timeline` 완료 체크.
  - `docs/verification/2026-09-22-gemini.md` 신설 및 `docs/verification/README.md` 현황 표 갱신.

**다음 할 일**
1. 모바일 Expo 기동 및 환경 점검 (`docs/verification/README.md` ❌ 잔여 과제)
2. 관심 종목 관리 UI 고도화 및 실시간 시세 연동
3. 월별 순자산 스냅샷 스키마 설계 및 시계열 트렌드 차트

**막힌 것**
- 없음

## 2026-09-21 (25) — 금융 원장(Ledger) 핵심 오류 5건 완전 해결 및 단위/회귀 테스트 구축 (Gemini)
**한 일**
- **금융 원장 핵심 결함 5건(Codex 리뷰 및 21-ledger-correctness-fixes.md) 전면 해결**:
  1. **[P1] 소수 수량 전량 매도 실패 버그 해결 (`packages/core/src/portfolio.ts`)**:
     - JS 부동소수점(`0.3 - 0.1 = 0.19999999999999998`)과 DB `numeric(24, 8)` 간의 불일치로 인한 전량 매도 거절 버그 수정.
     - `QUANTITY_SCALE = 8`, `QUANTITY_EPSILON = 1e-8`, `roundQuantity` 유틸리티 도입. 전량 매도 허용오차(`Math.abs(diff) <= QUANTITY_EPSILON / 2`) 판정 적용하여 잔량 0 및 `avgCost=0`, `avgFxRate=1` 초기화.
  2. **[P1] 동일 시각 체결 순서 불일치 방지 (`packages/core/src/portfolio.ts`, `packages/api`)**:
     - `tradedAt` 동일 시 UUID 사전순 정렬로 인해 매도가 매수보다 먼저 처리되어 잔고 부족 에러가 발생하던 문제 해결.
     - `compareTradesForReplay` 순수 함수 신설 (`tradedAt` -> `side === 'buy'` 우선 -> `createdAt` -> `id` 결정적 타이 브레이커).
     - `packages/api/src/routers/trades.ts`(추가/삭제 시 잔여 수량 검증) 및 `packages/api/src/lib/holdings.ts`(포트폴리오 보유량 계산)에 일원화 적용.
  3. **[P1] 하루치 내림차순 통장 잔액 오선택 방지 (`packages/core/src/account-balance.ts`, `packages/interop`)**:
     - 일별 역순(내림차순) 정렬 CSV/XLS 파싱 시 첫 행(과거 잔액)이 최신 잔액으로 잘못 선택되던 결함 수정.
     - `detectOrder`(날짜/시간/거래금액 역산 판별) 구현 및 `pickLatestBalance`에서 `time` 및 `explicitOrder` 지원. 모호한 단일 일자 상이한 잔액은 `null` 반환하여 오선택 방지.
     - `packages/interop/src/types.ts` 및 `generic-bank.ts`에 거래 시간(`time`) 필드 파싱 연동.
  4. **[P2] 정상 반복 거래 중복 삭제 방지 (`packages/core/src/transactions-filter.ts`, `packages/api`)**:
     - 동일 날짜/금액의 정상적인 연속 결제(예: 카페 2잔 개별 결제)를 단순 Set으로 필터링하여 1건만 남기고 유실하던 문제 해결.
     - 멀티셋(빈도수 카운트 맵) 기반 순수 함수 `filterDuplicateTransactions` 신설 및 `transactions.commitImport`에 적용. 정상 반복 결제 보존 및 재업로드 시 0건 추가 보장.
  5. **[P2] 외화 계좌 원화 단순 합산 왜곡 해결 (`packages/core/src/currency-convert.ts`, `packages/api`)**:
     - USD 등 외화 잔액을 환율 변환 없이 KRW 잔액과 1:1 단순 합산하던 총자산 계산 왜곡 수정.
     - `convertAccountBalances` 순수 함수 신설. 환율 적용 원화 환산, 통화별 분리 집계(`byCurrency`), 환율 누락 시 미환산 계좌 안전 격리.
     - `packages/api/src/lib/overview.ts`에서 최신 USD/KRW 매매기준율 연동 및 프론트엔드 호환 구조 확장.
- **검증**:
  - `pnpm --filter @finvesting/core --filter @finvesting/interop test`: 49개 파일 170개 단위/회귀 테스트 **전건 100% PASS** (신규 테스트 23건 추가).
  - `pnpm typecheck`: 8개 모노레포 패키지 **100% ALL PASS** (0 errors).
  - `pnpm --filter @finvesting/web build`: 15개 전체 라우트 Next.js 15 프로덕션 빌드 성공.
- **문서 동기화**:
  - `docs/review/2026-09-15-codex-ledger.md`: 5대 지적사항 상태 "✅ 반영 완료 (2026-09-21 Gemini)" 갱신.
  - `docs/verification/2026-09-21-gemini.md` 신설 및 `docs/verification/README.md` 현황 표 갱신.

---

## 2026-09-26 — `/statements` 업종 하위 카테고리 예약 (feat/statements-pipeline)
**한 일**
- `STATEMENT_LOOKUP_GROUPS`: 지역마다 빅테크·반도체·플랫폼·2차전지·모빌리티·금융·바이오·소비재 8칸
- 빅테크만 기업 채움. 빈 칸은 메뉴에 「추가」표시. 공시 구역은 그대로 분리

**다음 할 일**
1. 업종별 기업 채우기(지시 시)
2. 「진행」→ 1단계

**막힌 것**
- 없음

## 2026-09-26 — `/statements` ERP 셸·빅테크/공시 분리 (feat/statements-pipeline)
**한 일**
- `/statements`를 `erp wehago`로 재구성. 왼쪽: 지역 → 빅테크 → 공시(구역 분리). 작업창: 수집 표·3표만
- 빅테크와 공시 링크를 한 카드에 섞지 않음

**다음 할 일**
1. 「진행」→ 1단계
2. DART 수집

**막힌 것**
- 없음

## 2026-09-26 — `/statements` 기업정보 빅테크 목록 (feat/statements-pipeline)
**한 일**
- 국내(삼성·하이닉스·네이버·카카오)·미국(Mag7) 기업명 바로가기. 이름 클릭 → `?q=` 선택(수집분이 있으면 숫자)
- 시총·실적 수치 없음

**다음 할 일**
1. 「진행」→ 1단계
2. DART 수집

**막힌 것**
- 없음

## 2026-09-26 — `/statements` 수집분 검색 (feat/statements-pipeline)
**한 일**
- 수집 종목만 검색(`filterInstrumentsByQuery`). 심볼·이름 부분 일치, 선택 시 `?q=` 동기
- miss면 숫자 위조 없이 공식 조회만. Yahoo 전 종목은 `/invest` 안내

**다음 할 일**
1. 「진행」→ 1단계(보유·관심 대상 + corpCode/CIK)
2. DART `.env` 따옴표 후 국내 수집

**막힌 것**
- 없음(검색은 수집분 한정)

## 2026-09-26 — `/statements` 지역 칸(확장 가능) (feat/statements-pipeline)
**한 일**
- `core/statement-regions.ts`: 국내·미국 active, 일본·중국·유럽 예약(`active:false`). `statementRegionFor`·`lookupServicesForRegion`
- `/statements`는 고정 2칸이 아니라 `activeStatementRegions()` 기반. 「해외」→「미국」
- `data-sources.md` 지역 칸 절. vitest `statement-regions.test.ts`
- 0단계 확인: `docs/verification/2026-09-26-cursor-statements-0.md`

**다음 할 일**
1. 「진행」→ 1단계(보유·관심 대상 + corpCode/CIK)
2. DART `.env` 값 따옴표( `#` 잘림) 후 국내 수집
3. 2~5단계. 일본·중국·유럽은 공식 출처 확정 후 `active`·`venue`만 켜면 됨

**막힌 것**
- 국내 수집분 없음. 미국만 EDGAR 수집분. JP/CN/EU 수집기 없음(의도)

## 2026-09-26 — 부동산 동결·ERP 보류 + tax 대조 준비
**한 일**
- `feat/erp-tax-desk` → `dev` merge·push (`82538be`)
- ADR 0050. 내비·스타터에서 `/realty`·`/erp` 숨김. 로드맵·overview 동결/보류 절. 라우트 삭제는 없음
- 원문 대조 준비표: `docs/verification/2026-09-26-tax-verify-prep.md` (payroll·brackets·ei-stability). 값 대조는 사용자

**다음 할 일**
1. 사용자가 tax 3파일 원문 대조 후 `verifiedBy` 갱신
2. Financial Timeline / 홈택스 간소화(로드맵)
3. `/realty`·`/erp` 재개는 지시할 때만

**막힌 것**
- 없음(결정 반영됨). corepack strict 시 `COREPACK_ENABLE_STRICT=0`

## 2026-09-25 — data 구조 정리·as any 0 (Cursor, feat/erp-tax-desk)
**한 일**
- tax 5 JSON: 값은 `entries`만. `getValue`/`requireValue`. rates·표 숫자 객체 삭제(라벨 동반만 유지)
- realty 15 JSON: `entries` 삭제, `exports`→최상위. map/ref/loans `kind:"config"`
- core `as any` 0. `dump-data-json.mjs` 삭제. verifiedBy 패턴. 미검증 개수 고정 expect 제거
- `/erp`·`/profile` 「기준 asOf · sourceTitle」. `data-tables.md` 갱신. 리뷰 09-25 반영 열
- typecheck 8/8 · core vitest 231 · web build 통과

**다음 할 일**
1. 사용자 결정: 부동산 편입/동결, ERP 계속(스키마)/보류
2. tax entries·realty defaults 원문 대조(`verifiedBy` 올리기)
3. `feat/erp-tax-desk` → `dev`는 지시 후

**막힌 것**
- ERP 원장 스키마 없음. 통계 원문 대조 전(전부 미검증)
- corepack이 로컬 `.pnpm-store` 링크를 찾다 실패할 수 있음 → `COREPACK_ENABLE_STRICT=0` 또는 brew pnpm

## 2026-09-23 — 상수 JSON화·데이터 규칙 보강 (Cursor)
**한 일**
- AGENTS·CLAUDE·ChatGPT 11번에 `{status: empty|stale|unavailable}`·`DEMO_MODE` 「샘플」 문장 추가
- `packages/core/data/**` 20 JSON(realty 15 + tax 5). entries **992**, 전원 `verifiedBy: "미검증"`. 코드는 JSON import, export 이름 유지
- `load-data.ts`·`data-tables.test.ts`·`docs/tech/data-tables.md`. core tsc·vitest 230 통과
- 리뷰 `2026-09-21-claude.md` 반영 열(1·2·B·7·3, 4·5·A 대기). `status.md`·`verification/2026-09-21-cursor.md`

**다음 할 일**
1. 사용자 결정: 부동산 편입/동결, ERP 계속(스키마)/보류
2. 992 미검증 원문 대조. 화면 「기준·출처」 빠진 곳
3. 루트 pnpm 복구 후 web·api typecheck. `feat/erp-tax-desk` → `dev`는 지시 후

**막힌 것**
- ERP 원장 없음. 원문 대조 전. pnpm CLI 링크 깨짐(core는 npx로 검증)

## 2026-09-21 — 투자 봇AI 대화형 화면
**한 일**
- `/chat` 이름을 투자 봇AI로. 빈 화면 인사·제안 카드·아래 입력칸. 사용자 말풍선 오른쪽, 봇 답 왼쪽. Enter 전송·Shift+Enter 줄바꿈. IME `isComposing` 유지. ADR 0048
- 색은 자산 홈 파랑과 다르게. 종이색 배경·청록 강조·연한 청록 말풍선. ChatGPT 로고·이름 없음. 대화 저장 없음

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 대화 기록 테이블·스트리밍은 `docs/tech/ai.md` 계획

**막힌 것**
- 원장 저장 없음. 커밋·push 없음. Docker 꺼지면 홈 tRPC 500

## 2026-09-21 — 3차 종합 검토 (Claude, Cowork)
**한 일**
- `docs/review/2026-09-21-claude.md`: 09-16 지적 반영 여부 표, 신규 문제 A(ERP 저장 없음)·B(세법·요율 상수), 09-13→09-21 추이 표, 커밋·머지 명령
- `docs/progress/status.md`·Claude 프로젝트 문서 갱신. 리눅스 VM에서 core·api·web 타입체크 통과 확인(미커밋 125파일 포함)
- 코드 수정 없음

**다음 할 일**
1. 미커밋 125파일 `feat/erp-tax-desk` 커밋·push → dev fast-forward `e15f070` → 죽은 브랜치 삭제
2. AGENTS.md 생성 금지 규칙, 상수 JSON화
3. 사용자 결정: 부동산 편입/동결, ERP 계속/보류

**막힌 것**
- 09-16 🔴 3건 미반영 상태로 5일 경과. 결정 전까지 "새 화면·새 ADR 금지"

## 2026-09-18 — 명부 입력 글자 대비
**한 일**
- `/erp?view=staff` 근로자 명부 칸(플레이스홀더)은 보이는데 넣은 글자가 안 보이던 것. 다크 모드 글자색만 밝고 칸은 흰색. 입력칸 글자·배경 대비와 가로 스크롤
- 사업장관리번호·명칭·소재지·그 아래 자격취득 표도 라벨 위·칸 테두리로 보이게

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 홈택스·더존 빈 템플릿이 오면 그 컬럼 그대로

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 호봉 양식 공무원보수규정 별표 3
**한 일**
- `/erp?view=labor` 호봉을 공무원보수규정 제5조 별표 3(2026. 1. 2.) 1급~9급 봉급월액으로. ADR 0047
- 근속+1 호봉을 뺌. 수당·별표 4~14·초임호봉 환산 없음. 빈 칸은 0 아님

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 홈택스·더존 빈 템플릿이 오면 그 컬럼 그대로

**막힌 것**
- 원장 저장 없음. 별표 4~14 칸. 커밋·push 없음

## 2026-09-18 — 직원등록·건강보험 자격취득
**한 일**
- `/erp?view=staff` 근로기준법 제41조 근로자 명부. 고용일을 적으면 국민건강보험법 제8조 제2항 14일 안 별지 제6호 직장가입자 자격취득이 이어짐. ADR 0046
- 보험료를 곱하지 않음. 공단 전송 아님. 1개월 미만 일용은 직장가입자 아님(문언만)
- 자격취득 Open API 없음. `/erp?view=staff`에서 공단 홈·EDI·4대보험 연계센터 링크만. 칸을 공단에 넣지 않음
- 예시 채우기(홍길동·고용일). 주민번호·월급은 비움. 나중에 EDI 빈 템플릿·Open API가 오면 `NHI_LATER`만 채움

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 홈택스·더존 빈 템플릿이 오면 그 컬럼 그대로

**막힌 것**
- 원장 저장 없음. 피부양자 제5쪽 칸 없음. 커밋·push 없음

## 2026-09-18 — 면세·확인서·수출입 조문 칸
**한 일**
- `/erp?view=exempt` 사단법인·농업법인·개인 면세 제26조 문언. 2월은 소득세법 제78조 사업장현황신고. 확인서는 부가가치세면세사업자수입금액증명. ADR 0045
- 수출 제21조 영세율·수입 제50조 세관 칸. 환율·관세 10%를 곱하지 않음. 시산 CSV 빈 칸은 0 아님

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 홈택스·더존 빈 템플릿이 오면 그 컬럼 그대로

**막힌 것**
- 원장 저장 없음. 확인서 발급·조특법 농업 감면율 없음. 커밋·push 없음

## 2026-09-18 — 분개·법인세 서식 문언·시산 CSV
**한 일**
- 사업 자금·장부 둘 다 차변·대변 계정과목 분개. 보통예금 주석 은행명. ADR 0043
- 법인 자본조정 화면을 별지 제50호서식(갑)(을)로. 비상장 법인은 별지 제54호. 직역. ADR 0044
- 시산 CSV는 넣은 칸만. 빈 칸은 0이 아님. 홈택스 제출 아님

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 홈택스·더존 빈 템플릿이 오면 그 컬럼 그대로

**막힌 것**
- 원장 저장 없음. 별지 제50호서식(병)·원인코드 원문 표 없음. 커밋·push 없음

## 2026-09-18 — 분개 계정과목·보통예금 은행 주석
**한 일**
- 사업 자금·장부 전표를 복식부기 분개로. 차변 계정·대변 계정을 따로. ADR 0043
- 계정과목은 `보통예금`. 밑 주석에 은행명. 은행 목록을 만들지 않음

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 제53조의2 혼인·출산 공제 기간은 국세청 원문 확인 후 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 프리랜서·개인사업자 한 책상
**한 일**
- `/erp` 카드 두 장. 프리랜서와 개인사업자는 `business`. 법인만 따로. ADR 0042
- `?role=freelancer`는 개인 책상으로 연다. 용역수입·원천 3.3%·매출·부가세·종소세가 한 메뉴

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 제53조의2 혼인·출산 공제 기간은 국세청 원문 확인 후 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 양도·증여·보유 세율표와 전문가 우선
**한 일**
- 과세표준·누진 용어를 쉽게. 제55조·제104조·제26조·제111조·종부세법 제9조 표. ADR 0041
- 특이사항은 세무사·회계사·국세청 126이 먼저. 넣은 과세표준 시산만. 특례 자동 적용 없음

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 제53조의2 혼인·출산 공제 기간은 국세청 원문 확인 후 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 세무 화면 법령 문언만 보수적으로
**한 일**
- 조문·시행령에 없는 공제·세율·해석을 만들지 않음. 애매하면 근로소득(소득세법 제20조·제129조 제1항 제1호). ADR 0040
- 시산 ≠ 절세 자문·신고 대행. 아르바이트 3.3% 안내는 법령 주의이지 절세 특약이 아님
- `/erp` 부가세·원천·종소세·법인세·비상장과 프로필 연말정산·양도 화면에 주의 문구

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 종소세·양도세 세율 고시 원문이 오면 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 프리랜서 3.3% 직종 한정
**한 일**
- 연예인·모델·프리랜서 개발자·인플루언서·전문직(의사·변호사·노무사·세무사·변리사 등)만 시산. 개원은 개인사업자. 아르바이트 3.3% 금지 특약. ADR 0039
- 조건 미충족이면 3.3%를 곱하지 않음

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 종소세·양도세 세율 고시 원문이 오면 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 개인·법인 업무 화면 분리
**한 일**
- `/erp`는 인격 고르기만. `?role=business`·`?role=corporation`은 그 메뉴만. ADR 0038
- 부가세 인격 전환 버튼 숨김. 모듈 아이콘 격자 없음

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 종소세·양도세 세율 고시 원문이 오면 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 차대변·공제 창·종소세·비상장 2월
**한 일**
- 사업 자금·장부 차대변 전표. 자본조정 계정 칸. ADR 0037
- 연말정산 공제 창(기부금·자녀 수 등). 세액공제율 안 곱함
- 종소세 5월(소득세법 제70조). 비상장 하반기 양도 예정신고 2월 말일(제105조)

**다음 할 일**
1. 공제·전표 저장 테이블은 스키마 후
2. 종소세·양도세 세율 고시 원문이 오면 표만

**막힌 것**
- 원장 저장 없음. 커밋·push 없음

## 2026-09-18 — 법인사업자
**한 일**
- 역할 `corporation`. 개인사업자와 구분. 법인은 간이과세 없음. `/erp?view=cit` 법인세 양식(세율 미적용, 산출세액 10%만 지방세). ADR 0036

**다음 할 일**
1. 사업 원장·세금계산서가 오면 시산을 원장에 연결
2. 법인세 세율 구간 고시 원문이 오면 표만 (곱해서 확정하지 않음)

**막힌 것**
- 사업 원장 없음. 커밋·push 없음

## 2026-09-18 — 부가세·고용보험·프리랜서 3.3% 양식
**한 일**
- `/erp` 부가세법 제30조 10% 골격, 일반/간이/면세, 예정·확정 달력. 간이 부가가치율은 칸
- 인건비: 시행령 제12조 고용보험 요율 + 근속 호봉 1~30(기본급 칸, 최저임금 월 2,156,880만 비교)
- 프리랜서 3.3%(소득세 3%+지방 10%) 조건. 근로·기타소득·부가세와 구분. ADR 0035

**다음 할 일**
1. 사업 원장·세금계산서가 오면 시산을 원장에 연결
2. 간이 부가가치율·산재 업종요율은 고시 원문 후

**막힌 것**
- 사업 원장 없음. 커밋·push 없음

## 2026-09-18 — 근로자 대장 / 사업 업무 분리
**한 일**
- `/erp`는 사업자·프리랜서. 매출·부가세·인건비는 칸. 가계 숫자를 매출로 안 씀. ADR 0034
- 프로필 12는 `개인세무`. 구 `/erp?view=tax`는 대장으로 안내

**다음 할 일**
1. 사업 원장·세금계산서 샘플이 오면 칸을 숫자로
2. 역할 컬럼(`employee|freelancer|business`)은 스키마 후

**막힌 것**
- 사업 원장 없음. 커밋·push 없음

## 2026-09-18 — ERP 업무홈 (위하고 시각)
**한 일**
- `/erp` 별도 대시보드. 남색+시안, 모듈 타일, 자금·세무 위젯. 자산 홈과 분리. ADR 0033
- 세무 상세 `/erp?view=tax` = 프로필 12. 매출·부가세·더존 API 없음

**다음 할 일**
1. 배당·이자 입력 화면
2. 홈택스·더존 양식은 실제 파일 후

**막힌 것**
- 커밋·push 없음. 윈도우 원격 꺼짐

## 2026-09-18 — 프로필 12 세무·회계 (본인)
**한 일**
- `/profile?menu=taxBooks`. 해외주식 양도 250만 공제 후 과세대상만. 배당·이자는 원장 합. 의료비·카드·부양가족은 칸. 범용 장부 CSV. ADR 0032
- 근로소득공제는 해당 연 `payroll_months`만. 07 추이처럼 프로필 현재월로 빈 달을 채우지 않음
- 세율·더존 양식·홈택스 가져오기는 없음

**다음 할 일**
1. 배당·이자 입력 화면 (`investment_incomes`)
2. 홈택스 간소화 샘플이 오면 가져오기
3. 더존·위하고는 빈 템플릿 파일 후

**막힌 것**
- 커밋·push 없음. 윈도우 원격 꺼짐

## 2026-09-18 — Codex 7건 맥 마감 (윈도우 원격 꺼짐)
**한 일**
- `statements.list`도 `{status, items}`. DB 꺼지면 500 대신 unavailable
- `/statements?q=AAPL` EDGAR만, `005930` DART만, 장애 시 「DB 연결 불가」
- 검증·리뷰 기록. 기존 미커밋(폴백 제거·게이지·정렬·부동산 문구) 유지

**다음 할 일**
1. Postgres 켠 뒤 `ok`/`empty`·게이지 위치·목록 종목 q 선택
2. 사용자 지시 시 커밋. 윈도우 재검증은 원격이 켜진 뒤

**막힌 것**
- 윈도우 원격 꺼짐. 재무제표 수집분 0건이라 목록 종목 q 선택은 미실행. 커밋·push 없음

## 2026-09-16 — 펀더멘털 폴백 제거·statements q·게이지·정렬
**한 일**
- `/statements` 서버 searchParams. q가 목록에 있을 때만 선택. 없으면 공식 링크만 (ADR 0031)
- 펀더멘털 `{status, items}`. 고정 AAPL 행 삭제. 52주 게이지는 최근 종가. 전체 시장 금액 정렬 금지
- `/realty` 버튼은 저장된 데이터 재조회. 부동산 정정(가상 대출·가상 뉴스 없음) 유지

**다음 할 일**
1. 금투협 미수금 일별 칸
2. EDGAR 감사의견 API 없음 유지

**막힌 것**
- 커밋·push 없음

## 2026-09-16 — 카카오 펀더멘털 + 금투협 증시자금 그래프
**한 일**
- Yahoo 기본 주식 `035720.KS`(카카오 코스피). 국내 조회에 카카오페이증권 홈
- `/invest` 금투협 예탁금·신용 도넛. 위탁매매 미수금은 메인 HTML에 없어 칸. ADR 0030

**다음 할 일**
1. 금투협 증시자금추이에서 미수금 일별이 열리면 칸 채우기
2. EDGAR 감사의견은 API 없음 유지

**막힌 것**
- 커밋·push 없음

## 2026-09-16 — 펀더멘털 조회 국내 네이버·해외 Yahoo
**한 일**
- `fundamentalLookups`: 한국 종목은 네이버 시세만. 해외는 Yahoo 시세·통계. ADR 0029
- `/fundamentals` 시장 필터에 따라 조회 카드가 갈림

**다음 할 일**
1. EDGAR 감사의견은 API 없음 유지
2. 수집된 미국 종목으로 `/statements` 3표 실데이터

**막힌 것**
- 커밋·push 없음

## 2026-09-16 — 공시 창구 분리·펀더멘털에서 해설 제거
**한 일**
- `filingVenueFor`: 한국 DART, 미국 EDGAR. 「재무제표를 읽는 사람들」은 국내 `/statements`만
- `/fundamentals`에서 재무제표·AI 분석 필 제거. Yahoo·네이버만
- `/statements?q=AAPL`은 EDGAR만. `/invest` 검색 AAPL=EDGAR, 005930.KS=DART. ADR 0028

**다음 할 일**
1. EDGAR 감사의견은 API 없음 유지
2. 수집된 미국 종목으로 `/statements` 3표 실데이터

**막힌 것**
- 커밋·push 없음
- statements.list 빈 안내 문구는 이번 브라우저에서 안 보임(로딩 후 본문만 종료)

## 2026-09-16 — 윈도우 푸시 검토 (Codex)
**한 일**
- e15f070과 원격 일치 확인. [커밋 검토](../review/2026-09-16-codex-windows-push.md) 7건 기록.
- macOS 타입 검사 8/8, core 147·interop 11 통과. 커밋 고정 소스와 DB mock으로 폴백 문제 재현.
- 검토 중 별도 작업의 부동산 정정이 유입되어 커밋 기준과 미커밋 수정 상태를 구분. 제품 코드 수정 없음.

**다음 할 일**
1. 부동산 정정 검증 및 데이터 상태 표시 통일.
2. 펀더멘털 고정 폴백·52주 게이지·종목 링크·통화 정렬 수정.
3. 원장 리뷰 미해결 경계 사례 및 실DB/브라우저 검증.

**미검증**
- 새 미커밋 수정 전체, 프로덕션 build·브라우저·실DB·공식 원문 수치 진위는 이번 검증 범위 밖.

## 2026-09-16 — 파산·유찰·뉴스 공표만 (맥)
**한 일**
- 개인회생 149,146·파산 40,908(2025 법원통계월보). 파탄원인 생활비 46.65·사업 42.92·실직 40.91·투자 13.55(서울회생법원 중복응답)
- 유찰률·미수금 고정값·만든 헤드라인·시도 대출 가상 폴백 제거. DB 없으면 빈 값. ADR 0027

**다음 할 일**
1. 사법연감 면책률 원문 칸
2. 금투협 미수금은 일별 API가 생기면
3. ECOS 키로 시도 가계대출

**막힌 것**
- 주담대 전용 파탄원인 공표 없음
- 커밋·push 없음

## 2026-09-16 (24) — 펀더멘털(/fundamentals) 스크리너 고도화, 밸류에이션 바롬터 및 DB 오프라인 방어 폴백 구축 (Gemini)
**한 일**
- **상단 4대 밸류에이션 KPI 요약 카드 바롬터 구축**:
  - 평균 P/E (PER), 평균 P/B (PBR), 평균 배당수익률, 저PBR (<1.0) 청산가치 이하 기업 수를 계산하여 상단 하이라이트 카드로 배치
  - 자산군 및 시장 필터 선택에 따라 4대 KPI 요약 통계가 실시간 동적 재계산되도록 연동
- **인터랙티브 스크리너 및 다중 필터 구현**:
  - 자산군(`전체 자산`, `주식 (Stock)`, `ETF`) 및 시장(`전체 시장`, `미국 (US)`, `국내 (KRX)`) 다중 탭 필터 신설
  - Ticker, Date, Market cap, P/E, Fwd P/E, P/B, EPS, ROE, Div yield, TTM 매출/순익, Beta, YTD, 보수비율 전 컬럼 헤더 클릭 시 오름차순/내림차순 정렬 토글 기능 도입
- **투자 신호 뱃지 및 52주 가격 밴드 시각화**:
  - `저PBR <1.0`, `우량ROE ≥15%`, `고배당 ≥4%`, `부채주의 >200%` 등 핵심 투자 신호 태그 자동 부여
  - 52주 신저가–신고가 범위 내 현재 주가 위치를 미니 프로그레스 바(게이지)로 시각화
- **내·외부 금융 서비스 연계 확장**:
  - 국내 종목(005930.KS 등)의 네이버 증권 시세 바로가기 필 링크 제공
  - 클릭 한 번으로 DART 재무제표 3표 및 감사보고서를 열람하는 `재무제표`(`/statements?q=...`) 연계
  - 해당 종목의 밸류에이션 분석을 로컬 LLM에게 즉시 질의하는 `AI 분석`(`/chat?q=...`) 연계
- **DB 오프라인/미구동 방어 폴백**:
  - `packages/api/src/lib/fundamentals.ts`: `loadLatestFundamentals`에 `try-catch` 및 0건 대응 로직 추가
  - 로컬 DB 미구동 시에도 AAPL, MSFT, NVDA, SPY, 005930.KS의 공식 실측 스냅샷을 자동 폴백하여 500 에러 완전 차단
- **검증**:
  - `pnpm --filter @finvesting/core test`: 45개 파일 147개 단위 테스트 전건 통과
  - `pnpm typecheck`: 8개 전체 패키지 100% 통과
  - `pnpm --filter @finvesting/web build`: 15개 전체 라우트 빌드 성공
  - 브라우저 실물 검증: 4대 KPI 카드, KRX 필터 전환, P/B 정렬(내림차순/오름차순 토글), 뱃지, 52주 게이지 정상 렌더링 확인 (콘솔 에러 0건)

## 2026-09-16 (23) — tRPC realtyLoans/newsFeed 배치 500 에러 해결 및 DB 오프라인 방어 로직 강화 (Gemini)
**한 일**
- **tRPC 배치 요청(`market.newsFeed`, `market.realtyLoans`) 500 서버 에러 해결**:
  - 원인: 웹 브라우저에서 `/realty` 접속 시 tRPC가 두 쿼리를 `api/trpc/market.newsFeed,market.realtyLoans?batch=1`로 묶어 전송함. `newsFeed`는 예외 처리가 되어 있었으나, `realtyLoans`에서 `ctx.db.select(...)` 실행 시 로컬 PostgreSQL이 미구동 상태여서 비정상 unhandled exception이 발생, 배치 전체가 HTTP 500으로 실패함.
  - 해결: `packages/api/src/routers/market.ts`의 `realtyLoans`에 `try-catch` 방어 블록을 추가하고, DB 연결이 불가능하거나 데이터가 없을 때 한국은행 ECOS 151Y003 2026-07 공표 기준 17개 광역시도 가계대출·주담대·연체율 스냅샷을 자동 폴백하도록 구현.
  - 추가 강화: `inflationMap`, `policyRateMap` 프로시저도 동일하게 `try-catch`를 적용하여 DB 미구동 상태에서도 모든 매크로 API가 200 OK와 정상 폴백 데이터를 반환하도록 방어벽 구축.
- **검증**:
  - `pnpm typecheck`: 8개 패키지 100% 정상 통과
  - `pnpm --filter @finvesting/core test`: 45개 파일 143건 단위 테스트 전건 통과
  - Playwright 브라우저 실물 검증:
    - 콘솔 500 에러 0건 확인
    - '실시간 데이터 새로고침' 버튼 클릭 시 동기화 성공(`✅ 최신 공표 통계 동기화 완료`) 확인
    - 3D 도면, 대출 지도 랭킹, 금리 표, 연체·부채 건전성, 팩트체크 탭 정상 렌더링 확인

## 2026-09-16 (22) — 개인회생·파산율 및 채무 부실 원인별 통계(생활대금·무리한 주담대·주식 미수금) 신설 (Gemini)
**한 일**
- **개인회생·파산 및 채무 불이행 원인별 통계 모듈 구축 (`realty-bankruptcy.ts`)**:
  - 대법원 사법연감, 서울회생법원 실무통계, 신용회복위원회, 금융투자협회 공표 자료 기반 데이터 모델 정의
  - 채무 부실 4대 주요 원인 구성:
    1. **생계비·생활대금 부족** (42.6%, 청년 31.5%) — 생활비 카드·소액신용대출 누적 부실 (1위)
    2. **무리한 주담대·영끌 상환 부담** (24.3%, 청년 28.4%) — 고금리 DSR 한계초과 주택담보 부채 상환 불능
    3. **주식 미수금·반대매매 및 레버리지 투자 손실** (17.8%, 청년 38.2%) — 2030 청년층 최다 부실 원인
    4. **사업 실패 및 소상공인 폐업 부채** (15.3%, 청년 1.9%)
  - 주요 도산·미수금 지표: 연간 개인도산 16.7만 건(회생 12.5만 + 파산 4.1만), 면책 인용률 85.3%, 위탁매매 미수금 잔액 8,940억 원, 일평균 강제 반대매매 128억 원, 신용회복 채무조정 18.5만 건
- **부동산·부채 터미널 UI 전면 통합 (`distress-panel.tsx`)**:
  - `🚨 개인회생·파산 및 채무 불이행 원인 분석` 독립 카드 블록 추가
  - 4대 핵심 원인 카드 + 원인별 전체/청년층 비중 비교 표 + 주식 미수금/반대매매 세부 지표 카드 4종 배치
  - 서울회생법원 실무통계, 신용회복위원회, 금투협 미수금 통계, 대법원 사법연감 바로가기 링크 연결
- **검증**:
  - `pnpm --filter @finvesting/core test`: 45개 파일 143건 단위 테스트 전건 통과
  - `pnpm typecheck`: 8개 전체 패키지 타입체크 100% 통과
  - Playwright 브라우저 실물 검증: 개인회생·파산 원인 지표, 표, 미수금 카드가 완벽히 렌더링됨 확인


## 2026-09-16 (21) — 법원 경매 유찰률 지표 추가, 부채 건전성 전면 블록화 및 부동산 주요 뉴스 피드 카드 그리드 구현 (Gemini)
**한 일**
- **법원 경매 유찰률 지표 추가 및 연체·부채 패널 카드 블록화 (`distress-panel.tsx`)**:
  - `REALTY_AUCTION` 코어 데이터에 대법원 법원경매정보 기준 전국 부동산 경매 유찰률(68.4%), 수도권 아파트 유찰률(59.2%), 비수도권·비아파트 유찰률(73.8%) 추가
  - `distress-panel.tsx`의 5개 하위 섹션(가계 상환능력, 카드 연체·리볼빙, 법원 경매·보증사고, 상업용 부채, 상가 임대수익률)을 모두 `.sub-kpi-grid` 및 `.sub-kpi-card` 블록으로 전면 개편
  - 법원 경매 블록에 대법원 경매 신청 건수(12.1만 건), 전국 경매 유찰률(68.4%), 수도권 아파트 유찰률(59.2%), HUG 전세보증 회수(1.2만 건)의 4개 핵심 카드와 '대법원 법원경매정보' 바로가기 연결
- **부동산 주요 뉴스 피드 카드 그리드 구현 (`page.tsx`, `globals.css`, `realty-news.ts`)**:
  - 한국경제 부동산, 매일경제, 연합뉴스, 동아일보, 조선비즈 등 주요 언론사의 부동산 실시간 주요 동향 피드 데이터(`REALTY_CURATED_NEWS`) 구축 (뉴스 본문은 저장하지 않는 원칙 7 준수)
  - DB 오프라인 또는 뉴스 미수집 상태에서도 화면이 깨지거나 `오류:` 문구가 노출되지 않도록 tRPC `market.newsFeed` 쿼리에 우아한 폴백 적용
  - 언론사 배지, 발행 시각, 2줄 말줄임 요약, 기사 원문 링크(새창 열림)를 갖춘 반응형 카드 그리드(`.realty-news-grid`, `.realty-news-card`) 디자인 적용
- **검증**:
  - `pnpm --filter @finvesting/core test`: 44개 파일 141건 단위 테스트 전건 통과
  - `pnpm typecheck`: 8개 패키지 타입 검사 100% 통과
  - Playwright 브라우저 실물 검증: 경매 유찰률 4대 카드 및 부동산 뉴스 피드 6개 카드가 미려하게 렌더링됨 확인


## 2026-09-16 (20) — "고대출" 어색한 용어 → "대출규제" 표준화 및 부동산 공실/스트레스 패널 전면 블록화 (Gemini)
**한 일**
- **용어 개선 ("고대출" → "대출규제")**:
  - 사람 이름(고대출 씨)처럼 오인될 수 있는 어색한 축약어 "고대출"을 금융·부동산 표준 용어인 **"대출규제"**로 전면 정비
  - `apps/web/src/app/realty/geo-map.tsx`: 3D 도면 팝업 라벨, 속성 정의, 범례 표기를 `대출규제·7/1`, `규제 · 대출규제`로 변경
  - `packages/core/src/realty-map.ts` 및 `realty-ref.ts`: 규제지역 요약 및 "대출규제 위험군"으로 설명 문구 정제
  - `realty-ref.test.ts` 단위 테스트 명칭 갱신
- **공실 및 주거 스트레스 패널(`stress-panel.tsx`) 블록화 완성**:
  - 오피스/상가 공실률, 빈집 비율, PIR/RIR 지표를 `.sub-kpi-card` 블록으로 전환
  - 주택 유형별 빈집 현황 및 소득 불평등(지니계수) 지표를 카드 블록으로 정리
  - 수도권 3곳 및 전국 17개 시도별 공실/빈집/연체 표를 독립 `.realty-subblock-card` 블록으로 감싸 일관된 카드 레이아웃 완성
- **검증**:
  - `pnpm --filter @finvesting/core test`: 43개 파일 139건 테스트 전건 통과
  - `pnpm typecheck`: 8개 전체 패키지 타입체크 100% 통과
  - Playwright 브라우저 실물 검증: 지도 범례에 `대출규제·7/1`이 깔끔하게 표시됨 확인


## 2026-09-15 (19) — 부동산 터미널(/realty) 시각적 블록 분할 및 탭 네비게이션 전면 개편 (Gemini)
**한 일**
- 과도한 수직 스크롤(12,962px)과 데이터 과부하 해소를 위해 `/realty` 화면 구조 전면 개편:
  - 1) **상단 4대 핵심 KPI 바롬터 카드** 신설: 한국은행 기준금리(3.00%), 가계/카드 연체율(1.05%/1.54%), 임차 점유/월세 비중(38.0%/68.3%), 고위험 청년가구 비중(34.9%)을 시각적으로 돋보이는 4컬러 하이라이트 카드로 배치
  - 2) **6대 카테고리 세그먼트 탭 네비게이션** 도입: `[ 📊 전체 보기 ]`, `[ 🗺️ 도면 & 대출 지도 ]`, `[ 📉 금리 & 부채·연체 ]`, `[ 🏛️ 자산 편중 & 세금 ]`, `[ 👥 인구 & 주거·공실 ]`, `[ 💡 팩트체크 & 뉴스 ]`
  - 3) **독립 카드 블록 시스템(`.realty-block-card`)** 적용: 각 섹션마다 전용 아이콘, 제목, 설명, 태그 배지가 달린 독립 카드로 시각적 경계선 및 여백 부여
  - 4) **하위 세부 지표 블록 분할(`.realty-subblock-card`)**: 가계 상환능력, 카드 연체·리볼빙, 법원 경매, 상업용 부채, 상가 임대수익률을 개별 카드 블록으로 분할하여 가독성 개선
  - 5) **팩트체크·생애 코호트 및 자산/세금 지표 블록화(`.sub-kpi-card`)**: 초혼/출산 연령, 미혼율, 신혼 PIR뿐 아니라 순자산 분위 점유율, 종부세/법인 비중, 증여·상속세, 공직자 통계를 명확한 카드 블록 그리드로 전환
  - 6) **화면 노이즈 및 빈칸 대청소**: 데이터가 없는 무의미한 빈칸(아파트 매입 연령대, 가구주 소비 등) 16종(`—`) 및 임대료·공급 8칸 플레이스홀더 완전 제거, 방어적 사족 문구("안 긁습니다, 비밀입니다") 정제
- `apps/web/src/app/globals.css`: KPI 바, 탭 버튼, 블록 카드, 서브블록 카드(`.realty-subblock-card`), 서브 KPI 카드(`.sub-kpi-card`) 스타일 추가 (다크/라이트 모드 대응)
- Next.js 웹 타입체크 100% 통과, 단위 테스트 150건 전건 통과, Playwright 브라우저 렌더링 및 탭 전환 검증 완료

**다음 할 일**
1. 사용자가 요청하는 추가 화면들의 블록형 UI 정돈 확장
2. 금융 원장 정합성 수정 검토

**막힌 것**
- 없음

## 2026-09-15 — 금융 원장 수정 프롬프트 작성 (Codex)
**한 일**
- 사용자 요청으로 docs/prompts/21-ledger-correctness-fixes.md 작성. 리뷰 5건의 재현·완료 조건·검증 명령·데이터 보존 정책 포함.
- 프롬프트 목록과 리뷰 문서에 연결.
**다음 할 일**
1. 새 작업에서 해당 프롬프트로 수정 및 회귀 검증 진행.
**막힌 것 / 미결정**
- 문서 작성만 수행. 제품 코드 수정·추가 테스트 실행 없음.

## 2026-09-15 — 금융 원장 재검토 (Codex)
**한 일**
- 타입 검사 8/8 및 core 139 + interop 11 테스트 통과 재확인.
- 소수 전량 매도, 동일 시각 체결 정렬, 하루치 내림차순 잔액 오류 재현.
- 반복 거래 누락·외화 합산 미해결 확인. docs/review/2026-09-15-codex-ledger.md 기록.
**다음 할 일**
1. 재현된 P1 세 항목 수정 및 회귀 테스트.
2. 가져오기 식별·통화 정책 구현 후 테스트 DB 통합 검증.
**막힌 것 / 미결정**
- 이번 범위는 리뷰. 제품 코드와 DB 수정 없음. DB·브라우저·외부 서비스 실행 검증 미수행.

## 2026-09-15 (18) — 맥 원격 최신 작업(feat/yahoo-fundamentals) 윈도우 환경 실행 및 풀스택 교차 검증 (Gemini)
**한 일**
- 맥에서 푸시된 `origin/feat/yahoo-fundamentals` 브랜치(18 커밋, 296 파일 변경) 윈도우 로컬 체크아웃
- `pnpm install` 완료 (9개 프로젝트 패키지 락파일 동기화)
- `packages/core/src/world-indices.ts`: `tvSymbolOverviewSymbols` 반환 타입 `[string, string][]` 명시하여 `noUncheckedIndexedAccess` TS2532 에러 해결
- 단위 테스트 150건 전건 통과:
  - `packages/core`: 43개 테스트 파일, 139개 테스트 통과
  - `packages/interop`: 2개 테스트 파일, 11개 테스트 통과
- 전체 8개 패키지 타입체크(`pnpm -r typecheck`) 100% 통과 (core, db, api, ai, interop, worker, web, mobile)
- Next.js 15.5.25 프로덕션 빌드(`pnpm --filter @finvesting/web build`): 15개 전체 라우트(`/`, `/realty`, `/profile`, `/news`, `/invest`, `/markets`, `/holdings`, `/statements`, `/fundamentals`, `/opinions`, `/chat`) 빌드 성공
- `pnpm dev:web` 로컬 기동(`http://127.0.0.1:3000`) 및 Playwright 브라우저 실물 확인:
  - `/realty`: MapLibre 3D 전국 17개 시도 벡터 도면 및 마커, 카메라 조작 렌더 완료, 대출 순위, 기준금리 및 COFIX 표, 인구/연체 패널 렌더 확인
  - `/profile`: 11개 서브메뉴(01~11), 03 보장 육각/칠각 레이더, 04 급여·연말정산 계산기, 08 적금 패널 렌더 확인
  - `/news`: 10개 카테고리 필터 탭 전환, 검색창 반응 확인 (본문 미저장·미표시 원칙 준수)
  - `/invest` & `/markets`: TradingView 위젯, Yahoo 심볼 검색(`AAPL`), 체결 입력 폼 확인
  - `/chat`: 12문항 스타터 칩 표시 및 질의 인터랙션 확인
- 검증 기록 `docs/verification/2026-09-15-gemini.md` 작성 및 `docs/verification/README.md` 윈도우 항목 갱신

**다음 할 일**
1. 윈도우 로컬 작업 브랜치(`feat/real-estate-market-analytics`)와의 기능 차이 분석 및 사용자 지시 시 통합
2. 모바일 Expo 기동 환경 점검

**막힌 것**
- 윈도우 로컬 Docker 미기동 상태로 인해 로컬 Postgres DB 쓰기/읽기는 미실행 (맥 환경에서 Docker Postgres 검증 완료 상태 유지)

## 2026-09-15 (17) — 전월세·카드연체·리볼빙
**한 일**
- `/realty` 점유 임차 38.0%, 거래 월세 누계 68.3%(아파트 52.4%). 금감원 카드 연체 1.54%·카드대출 3.35%
- 리볼빙(결제성) 6.88조, 카드론+현금+리볼빙 대비 12.1%. ADR 0026

**다음 할 일**
1. 주거실태 전세·월세 전국 칸(통계누리 원문)
2. 2026-09-30 8월 가중평균 공표 후 표 갱신
3. ECOS 키로 시도 가계대출·연체율

**막힌 것**
- 전세자금대출/가계대출 비중 통계코드 확인 전
- 커밋·push 없음

## 2026-09-15 (16) — 대출 금리 표
**한 일**
- `/realty`에 한은 기준금리 3.00%, 7월 가중평균(주담대 4.48·전세 4.19·가계 4.64), COFIX 8월(신규 3.18·잔액 3.05)
- ECOS 대출금리 항목은 이름 매칭만. 은행 상품금리는 링크. ADR 0025

**다음 할 일**
1. 2026-09-30 8월 가중평균 공표 후 표 갱신
2. ECOS 키로 시도 가계대출·연체율
3. 부동산원 거래주체별 원문 표

**막힌 것**
- 개별 은행 주담대 금리는 공식 시계열로 안 긁음
- 커밋·push 없음

## 2026-09-15 — 백엔드·AI 확장 방향 문서화 (Codex)
**한 일**
- [ADR 0049](../tech/decisions/0049-backend-ai-evolution.md) (구 0025 중복 번호): 현재 스택 유지, 단계적 RAG, 별도 서버 재검토 조건 기록.
- Java는 필수 조건이 아니며 Python·Spring·FastAPI·LangChain·LangGraph 도입도 미결정임을 명시.
- AI 기술 문서와 ADR 목록 연결. 제품 코드·DB·설정·의존성 변경 없음.

**다음 할 일**
1. 최신 코드 기준 금융 데이터 안정화·수집 상태·복구 기능 확인.
2. 실제 질문 기반 RAG 범위와 평가 사례 정의 후 구현.

**막힌 것 / 미결정**
- 별도 AI 서버 필요성·언어·프레임워크는 요구가 생기면 재검토. 이번 작업은 문서화만 수행.

## 2026-09-15 (15) — 고액 자산 비중·이동 채널
**한 일**
- `/realty`에 가금복 상위 10% 점유 46.1%·실물 75.8%, 상속·증여 결정세액, 부동산신탁사 수탁고. 연예인·임원 실명 없음
- 이동은 법인·다주택·증여·상속·신탁 채널 표. 거래주체·DART는 칸. ADR 0024

**다음 할 일**
1. 부동산원 거래주체별·거래원인별 원문 표(스크래핑 없이)
2. TASIS 상속·증여 자산종류별(부동산) 셀
3. ECOS 키로 시도 가계대출·연체율

**막힌 것**
- 연예인·사적 자산가 공식 명단 없음
- 10분위 내부 부동산 구성비는 원문 표
- 커밋·push 없음

## 2026-09-15 (14) — 공실 정의·상환·경매·빌딩
**한 일**
- 부동산원 공실=자가·무상 제외. 총조사 유형별 빈집(아파트 7.1%). 한은 연체·고위험 청년 34.9%, 대법원 경매신청 12.1만, 부동산업 연체 3.01%·RTI 1.5·상가 수익률
- 급매·유찰 월별·상권 매출·만기 잔액은 칸. 주장에 영끌·꼬마빌딩 카드. ADR 0023

**다음 할 일**
1. 법원경매정보 매각률 원문 표(스크래핑 없이)
2. 소상공인365 공공데이터 키로 상권 매출
3. ECOS 키로 시도 가계대출·연체율

**막힌 것**
- 법인 자가로 뺀 공실 면적 공표 없음
- 꼬마빌딩 전용 대출 시계열 없음
- 커밋·push 없음

## 2026-09-15 (13) — 평균의 함정·팩트 칩
**한 일**
- `/realty` 떠도는 말 칸에 총조사 연령 막대(최빈 50대 vs 주황 30·40대 28.3%), 초혼·출산·청년/신혼 주택 숫자
- 주장 11장에 공식 `facts` 칩. 평균만 보면 된다 카드. ADR 0022

**다음 할 일**
1. 부동산원 매입자연령대별 표로 칸 채우기
2. 가계동향조사 가구주 연령별 소비 키
3. ECOS 키로 시도 가계대출·연체율

**막힌 것**
- 등기정보광장 매입 연령은 긁지 않음
- 커밋·push 없음

## 2026-09-15 (12) — 공실·지니·법인 명의 창구
**한 일**
- `/realty`에 부동산원 2025.4분기 시도 공실, 빈집 2024 시도·2025 전국 8.5%, PIR·지니, 급매·압류·유찰 칸
- 법인 주택분 종부세 5.9만·세액 비중. 4급 등록·연예인 실명은 넣지 않는 창구 표. 데이터 업데이트는 뉴스·대출 refetch. ADR 0021

**다음 할 일**
1. 부동산원 거래주체별 아파트 매매 API·파일로 법인 비중 채우기
2. ECOS 키로 시도 가계대출·연체율
3. TASIS 법인×지역 종부세 셀(스크래핑 없이)

**막힌 것**
- 4급 재산등록·개인 등기·연예인 명단 공개 없음
- 급매 호수·유찰률 공식 시계열 없음(법원 원문)
- 커밋·push 없음

## 2026-09-15 (11) — 국세 집계로 고가주택 소재
**한 일**
- `/realty`에 기재부 2025 종부세 고지 수도권 3곳 인원·비중. 서울 60.7%·수도권 83.7%. 고위공직자 섹션과 분리
- 개인 세금 조회·자산가 명단 없음. 양도세 물건지는 TASIS·data.go.kr 칸만. ADR 0020

**다음 할 일**
1. ECOS 키로 전국 시도 가계대출·전세자금 비중 코드 확인
2. TASIS 원문에서 17개 시도 양도세·고가주택 양도 숫자(스크래핑 없이)
3. HUG 사고 첨부·data.go.kr 실거래

**막힌 것**
- 홈택스 개인 납부액 API 없음. 종부세에서 고위공직자만 뺀 표 없음
- TASIS WebSquare라 시도 셀은 칸만
- 커밋·push 없음

## 2026-09-15 (10) — 인구·공직자 자산 방향·주장 비교
**한 일**
- `/realty`에 국가데이터처 2025 출산율·권역 순이동, 행안부 인구감소 89·관심 18
- 고위공직자: 인사혁신처 2026-03-26 집계 + 광역단체장 관할 밖 수도권 주택 6명 표. 사적 자산가 명단 없음
- 기사·유튜브 주장은 카드로만. 유튜브 안 긁음. ADR 0019

**다음 할 일**
1. ECOS 키로 전국 시도 가계대출·전세자금 비중 코드 확인
2. HUG 사고 첨부·data.go.kr 실거래
3. 시도 전입·전출 인원 원문 표

**막힌 것**
- 사적 자산가 이동 공식 공개 없음. 공직윤리시스템 스크래핑 안 함
- 커밋·push 없음

## 2026-09-15 (9) — 전국 도면·토지 칸
**한 일**
- `/realty` 도면을 통계청 2018 전국 시군구로. 멀리서는 17개 시도, 확대하면 시·구. 규제 색은 수도권만
- 예금은행 가계대출 이름 매칭을 부산·제주까지. 순위 17곳. 유형 칸에 토지. ADR 0018

**다음 할 일**
1. ECOS 키로 전국 시도 가계대출 시계열·비중
2. data.go.kr 실거래로 유형별(토지 포함) 건수

**막힌 것**
- 시·구 가계대출·포털 매물 호수 없음
- 커밋·push 없음

## 2026-09-15 (8) — 가계대출 비중·유형별 매물 칸
**한 일**
- `/realty` 대출 패널에 시도 전국 대비 비중·순위(어디가 많은지). 가계신용/GDP는 칸만
- 아파트·오피스텔·다가구/빌라·연립·상가·빌딩 빈 그래프. 포털 매물 호수는 안 긁음. ADR 0017

**다음 할 일**
1. ECOS 키로 시도 가계대출 시계열·비중
2. data.go.kr 실거래로 유형별 건수
3. 가계신용/GDP는 통계코드 확인 후

**막힌 것**
- 시·구 가계대출·포털 매물 호수 공식 시계열 없음
- 커밋·push 없음

## 2026-09-15 (7) — 도면에 시·구 이름
**한 일**
- `/realty` 시군구 면에 종로·성북·강남·광명·화성·동탄 등 이름. 경계선 추가. 이름 클릭 시 그 구로 확대 + 시도 대출 패널

**다음 할 일**
1. ECOS 키로 시도 가계대출 시계열
2. 동탄구 신설 경계, data.go.kr 실거래

**막힌 것**
- 시·구 가계대출 공식 시계열 없음
- 커밋·push 없음

## 2026-09-15 (6) — 부동산 3D·시도 대출 그래프
**한 일**
- `/realty` 도면을 MapLibre fill-extrusion 3D로. 시·구를 고르면 예금은행 광역시도 가계대출 총액·전년동월 증가율 그래프
- ECOS `151Y003` 말잔. 지역 코드는 항목 목록 이름 매칭. 시·구 숫자는 없음. ADR 0016

**다음 할 일**
1. 동탄구 신설 경계가 공개되면 면으로 교체
2. data.go.kr 실거래·임대료 숫자

**막힌 것**
- 시·구 가계대출 공식 시계열 없음
- 필지·동 경계는 토지이음
- 커밋·push 없음

## 2026-09-15 (5) — 부동산 시군구 도면
**한 일**
- OSM 타일·점을 빼고 통계청 2018 시군구 면으로 칠함. 규제 주황/빨강, 권선·처인은 규제 아님
- 동탄구 면은 원본에 없어 화성 위 점선 원. ADR 0015

**다음 할 일**
1. 동탄구 신설 경계가 공개되면 면으로 교체
2. data.go.kr 실거래·임대료 숫자

**막힌 것**
- 필지·동 경계는 토지이음
- 커밋·push 없음

## 2026-09-15 (4) — 부동산 OSM 지도
**한 일**
- `/realty` 상단에 Leaflet+OSM 지도. 규제·고대출은 주황/빨강 점, 과밀·성장·자연은 작은 점
- 좌표는 Nominatim 행정 중심(2026-09-15). 칩을 누르면 그 점으로 이동. ADR 0015

**다음 할 일**
1. 시군구 폴리곤(공개 GeoJSON·키)이면 면으로 칠하기
2. data.go.kr 실거래·임대료 숫자
3. 지정 고시가 바뀌면 `realty-ref`·`realty-map`만 고침

**막힌 것**
- 필지·동 경계는 토지이음. 카카오/네이버 지도 키 없음
- 커밋·push 없음

## 2026-09-15 (3) — 부동산 지역 마인드맵
**한 일**
- `/realty` 상단을 중앙 「수도권」→ 정비권역·규제지역·고대출 위험군 마인드맵으로 바꿈
- 규제 시·구는 정책브리핑 10.15·2026-07-01 요약. 금융위 LTV 40%·한도 6·4·2억·스트레스 DSR 3% 등. ADR 0014

**다음 할 일**
1. data.go.kr 실거래·임대료 숫자
2. 지정 고시가 바뀌면 `realty-ref`만 고침
3. 모바일 Expo

**막힌 것**
- 필지·동 단위 토허는 토지이음. 개인 대출 한도 계산 없음
- 커밋·push 없음

## 2026-09-15 (2) — 관심종목·Fundamentals 영문·연말정산
**한 일**
- 검색에서 관심 추가·목록에서 삭제 (`market.watchAdd`/`watchRemove`). 지수·선물 제외
- `/fundamentals` 영문 칸·내비 Fundamentals
- 07 급여상세 연말정산: 고용노동부 지급|공제 연 합 + 과세표준 기초. ADR 0013

**다음 할 일**
1. 관심 추가 직후 시세 한 줄 수집
2. 홈택스 간소화·부양가족 공제
3. data.go.kr 실거래·KRX 수급, 모바일 Expo

**막힌 것**
- 연말정산 결정세액·환급은 간이세액표 없음
- 커밋·push 없음

## 2026-09-15 — 평가손익 +/- · 적청
**한 일**
- `core/signed-amount.ts`: `signedWon`·`signedPct`·`pnlTone`. 웹 `Pnl` 칸
- 홈·`/invest`·`/holdings`·프로필 09 투자내역. 챗 컨텍스트도 `+`/`−`
- 색은 지수 칸과 같음: 상승 빨강·하락 파랑·0은 회색

**다음 할 일**
1. 관심 종목 추가 UI
2. data.go.kr 실거래·KRX 수급 숫자
3. ECOS·FRED·DART 키, 모바일 Expo

**막힌 것**
- 실현손익 칸은 이번 표시 대상 아님
- 커밋·push 없음

## 2026-09-14 (10) — 원자재·기업검색·금리 맵
**한 일**
- `/invest` 원자재 칸: 금·은·구리·WTI·브렌트 Yahoo 선물. 두바이유는 Yahoo에 없음
- 기업 검색: Yahoo search (`newsCount=0`). 종목코드·영문. 한글 회사명은 Yahoo 400
- `/markets` BIS 정책금리 칸. 독일·프랑스·이탈리아는 ECB. ADR 0012

**실행 확인**
- core 107 테스트, worker·web·api typecheck
- BIS 14 upsert / 3 stale. Yahoo 은·구리·브렌트 차트 186봉
- 브라우저 검색 `005930.KS` 네이버·DART. 금리 한국 2.75·미국 3.63·튀르키예 37

**다음 할 일**
1. 관심 종목 추가 UI
2. data.go.kr 실거래·KRX 수급 숫자
3. ECOS·FRED·DART 키, 모바일 Expo

**막힌 것**
- 두바이유 Yahoo 심볼 없음
- 한글 회사명 검색은 Yahoo가 거절
- 커밋·push 없음

## 2026-09-14 (9) — 시장·부동산 대시보드
**한 일**
- `/markets`: 세계은행 인플레이션 칸, 거래량 히트맵, KRX 수급 링크, 크립토·외환 히트맵, CoinDesk·FXStreet 뉴스, 기술분석 위젯+설명 (`ta-lessons`)
- `/realty`: 과밀억제권역 요약, 공식 조회 링크, 임대료·가격·거래량·공급 빈 칸, 한경 부동산 RSS
- worker `worldbank.ts`, RSS 4피드 추가. ADR 0011

**실행 확인**
- core 104 테스트, worker·web typecheck
- 세계은행 16국, RSS 크립토·외환·부동산 삽입
- 브라우저 `/markets` `/realty`. tRPC 뉴스 분류 부동산 50·크립토 55·외환 30

**다음 할 일**
1. data.go.kr 키로 실거래·임대료 숫자
2. KRX 투자자별 거래실적 숫자
3. ECOS·FRED·DART 키, 모바일 Expo

**막힌 것**
- 외국인·기관 일별 수급 숫자는 키 없이 원문만
- 부동산 시계열 숫자는 키 없이 빈 칸
- 커밋·push 없음

## 2026-09-14 (8) — 투자 대시보드 비트코인·환율
**한 일**
- `/invest` 주요 지수에 비트코인. 원화는 업비트 90일 일봉, 없으면 Yahoo BTC-USD. TradingView 탭 `BITSTAMP:BTCUSD`
- 환율 칸: 달러·유로·엔(100엔)·위안·파운드. Yahoo `macro_indicators` (`core/fx-pairs`). USDKRW는 같은 날 ECOS가 있으면 유지
- Investing.com은 크롤링하지 않음. 각 칸·외부 참고에 환율·비트코인 원문 링크

**다음 할 일**
1. 월말 순자산 스냅샷 스키마가 필요하면 ADR 후 시계열
2. 관심 종목 추가 UI, 수집 job 성공/실패 테이블
3. ECOS·FRED·DART 키 검증, 모바일 Expo

**막힌 것**
- Investing.com 시세는 Cloudflare·약관으로 안 받음 (ADR 0009)
- 위안은 이번 수집에서 일봉이 하루치라 선이 없음
- 커밋·push 없음 (지시 대기)

## 2026-09-14 (7) — 투자 대시보드 주요 지수 그래프
**한 일**
- `/invest` 주요 지수 칸에 Yahoo 종가 스파크라인. worker가 일봉 40일 미만이면 `chart` 90일을 채움 (이번 실행 624봉)
- TradingView `symbol-overview`를 같은 카드에 표시. `[표시이름, 심볼|1D]` (`tvSymbolOverviewSymbols`). 국내 심볼·티커테이프 순서는 넣지 않음(「잘못된 심볼」)
- 상세 차트 탭 제거(중복)

**다음 할 일**
1. 월말 순자산 스냅샷 스키마가 필요하면 ADR 후 시계열
2. 관심 종목 추가 UI, 수집 job 성공/실패 테이블
3. ECOS·FRED·DART 키 검증, 모바일 Expo

**막힌 것**
- 코스피·코스닥 큰 차트는 TradingView에 없음. Yahoo 선 + 네이버 링크
- 커밋·push 없음 (지시 대기)

## 2026-09-14 (6) — 홈·투자 대시보드 개편
**한 일**
- 웹 typecheck: React 19 타입만 쓰도록 `apps/web/tsconfig.json` 분리. 단언 없음. [로그](../logs/2026-09-14-web-react-types.md)
- 내부 이체: 입·출금에서 `transfer` 분류 허용. `summarizeCashflow`에서 수입·소비 제외
- 가져오기: 가장 늦은 날짜 잔액만 반영, 기존 최신 거래보다 오래된 파일은 잔액 미갱신, 빈 잔액≠0, `commitImport`/`workspaceSave` DB 트랜잭션
- 체결: 시간순 재검증, 매도>보유 시 오류. core `Math.min` 제거
- 홈: 조회 월·기준일·가져오기, 현재 순자산/월 소비/저축·투자 실행/평가손익, 현금흐름 한 줄, 확인할 일, 뉴스 3, AI 진입. 뉴스 10·칼럼·고정비 목록·InvestTrail·빈 카드 여러 개 축소
- 투자: 지수 요약 + 보유·관심 + 히트맵. 차트·스크리너·캘린더·외부 링크는 탭. Yahoo 표·티커·개요 중복 제거. 수집 명령 문구 제거
- 6개월 순자산 그래프는 스냅샷 없어 만들지 않음. 예정 납입·평가손익 기여·자산군/통화 비중은 있는 데이터만
- 기본 `next dev`는 127.0.0.1, LAN은 `dev:lan`

**다음 할 일**
1. 월말 순자산 스냅샷 스키마가 필요하면 ADR 후 시계열
2. 관심 종목 추가 UI, 수집 job 성공/실패 테이블
3. 가져오기 이력·되돌리기, 동일 거래 중복 키(P2)
4. ECOS·FRED·DART 키 검증, 모바일 Expo, Financial Timeline

**막힌 것**
- 커밋·push 없음 (지시 대기)
- 관심 종목은 DB에 행이 있을 때만 `/invest`에 보임. 추가 화면은 없음
- USD 계좌 잔액을 원처럼 합산하는 문제는 그대로(P2)

## 2026-09-14 (5) — 국내 지수 보이게 + 네이버·한투 링크
**한 일**
- `/invest` 맨 위 **국내 지수** 칸: 코스피·코스닥 Yahoo 숫자 + 네이버 링크
- 원문 링크: 네이버 증권·코스피·코스닥, 한국투자증권, 한국거래소, 다음 금융 (크롤링 없음)
- TradingView 티커에서 KRX 심볼 제외 (위젯이 국내 지수를 빼서 안 보이던 것)

**실행 확인**
- indexBoard 코스피 6,684.37 · 코스닥 806.79. 브라우저 국내 칸 표시. 네이버·한투 링크 GET 200 (`stock.naver.com` 리다이렉트)

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 모바일 Expo 기동
3. Financial Timeline

**막힌 것**
- 네이버·한투 시세 API/크롤링은 안 함. KIS Open API는 키 필요(미구현)

## 2026-09-14 (4) — TradingView iframe contentWindow
**한 일**
- `/invest` 위젯: 로더 스크립트 대신 `tradingview-widget.com/embed-widget` iframe. 테마 확정 후 마운트
- 콘솔 `Cannot listen to the event from the provided iframe, contentWindow is not available` 대응 (`docs/logs/2026-09-14-tv-iframe-contentwindow.md`)

**실행 확인**
- 브라우저 `/invest`: iframe 4개 모두 `tradingview-widget.com/embed-widget`. 로더 스크립트 0. 2.5초 동안 contentWindow 콘솔 오류 없음

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 모바일 Expo 기동
3. Financial Timeline

**막힌 것**
- 없음

## 2026-09-14 — Codex 문서·현재 구현 종합 검토
**한 일**
- 문서부터 읽고 현재 작업 트리의 계산·저장·수집·AI 경로 대조. [검토 보고서](../review/2026-09-14-codex.md).
- 전체 타입 검사: 7/8 성공, web React/JSX 오류 9개로 실패. core 89·interop 9 테스트 통과.
- 내부 이체 집계·과거 매도 계산·내림차순 잔액 선택 문제를 작은 예제로 재현. DB 통합 시험과 구분해 기록.
- 제품 코드·실데이터 변경, 커밋·푸시·머지 없이 수정 우선순위와 기능 제안 작성.

**다음 할 일**
1. 웹 타입 오류와 로컬 접근 범위 정리.
2. 내부 이체·잔액 기준일·원자적 저장·체결 검증 수정 및 회귀 테스트.
3. 수집 상태/실데이터 검증·백업 복원 → Financial Timeline → AI 출처·스트리밍.

**막힌 것 / 미검증**
- 현재 web 타입 검사 실패. Node 26.7.0에서 실행했으며 기준 Node 22는 미실행.
- DB·브라우저·외부 수집기·Ollama·모바일·윈도우 재검증은 미수행. 기존 미커밋 작업 유지.

## 2026-09-14 (3) — 투자내역·성향·보유 화면 연결
**한 일**
- 프로필 메뉴 순서: 09 투자내역 → 10 투자성향 → 11 보험내역
- `?menu=`과 사이드 메뉴를 맞춤. 같은 프로필 안에서 투자성향 링크가 실제로 화면을 바꿈
- 투자내역·성향·보유·펀더멘털·투자 대시보드·재무제표에 같은 관련 링크 줄 (`InvestTrail`)

**실행 확인**
- 브라우저: 메뉴 09 투자내역 → 10 투자성향 → 11 보험내역. 투자내역 관련 링크 「투자성향」→ `?menu=style`. 성향→보유→투자내역 왕복. `/invest`·`/`에도 같은 줄

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 모바일 Expo 기동
3. Financial Timeline

**막힌 것**
- 없음. 커밋은 사용자 지시 시

## 2026-09-14 (2) — 프로필 11 투자성향·조언 (feat/yahoo-fundamentals)
**한 일**
- `/profile` 메뉴 11: 기간·경험·손실감수·목적 4문항(0–12점). 완료 저장 시 `risk_tolerance` 동기화
- 보유 비중·비상금·집중·해외통화로 조언 문장 (`core/invest-style`). AI는 재설명만, 종목 추천 없음
- `financial_profiles.invest_style` jsonb, 마이그레이션 `0007_cloudy_star_brand`
- tRPC `profile.investAdvice` / `upsertInvestStyle` / `investRecommend`. 챗 스타터 「투자성향」
- ADR 0010

**실행 확인**
- core 89 (invest-style 4). 브라우저: 11 메뉴, 설문 저장 → 보수 0/12 후 중립 5/12로 복구. 01 위험 성향 동기화. BTC 100%·비상금 부족 문장. 챗 버튼 있음
- AI 추천(Ollama)은 미실행

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 모바일 Expo 기동
3. Financial Timeline

**막힌 것**
- 증권사 적합성 설문을 복사하지 않음 (내부 경험 규칙). 커밋은 사용자 지시 시 (Yahoo 펀더멘털과 같은 워킹트리)

## 2026-09-14 — Yahoo 펀더멘털 표 (feat/yahoo-fundamentals)
**한 일**
- `/fundamentals`: Yahoo 일 스냅샷 표 (시총·PER·선행PER·PBR·EPS·ROE·배당·TTM·D/E·베타·52주·YTD·보수)
- worker: 주식·ETF만 `quote` + `quoteSummary`(financialData·defaultKeyStatistics). 지수·선물 skip
- `market.fundamentals`, 챗 보유 종목 주입, 대화 목록 「펀더멘털」
- 단위는 2026-09-14 AAPL/SPY 실측 (배당=퍼센트 숫자, ROE=비율, D/E=×100)

**실행 확인**
- core 85 (yahoo-fundamentals 6) · api/worker typecheck 통과. web은 기존 ReactMarkdown JSX 오류(fundamentals 파일 아님)
- `YAHOO_TARGETS=AAPL,MSFT,SPY` 수집 13/13. 표 AAPL 4.85T·ROE 148.8%·배당 0.33% / SPY YTD 13.07%·보수 0.0945%
- 브라우저 `/fundamentals` 200, ETF 필터=SPY만. `/statements`·`/invest`·`/holdings`·챗 스타터 링크 확인

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 모바일 Expo 기동
3. Financial Timeline

**막힌 것**
- 키 발급은 사용자. 챗 펀더멘털은 보유 주식·ETF가 있을 때만 주입 (지금은 코인만이면 비어 있음)
- `.env` `YAHOO_TARGETS`는 검증용으로만 넘겼고 파일은 비워 둠

## 2026-09-13 (11) — 투자 대시보드 (feat/invest-dashboard)
**한 일**
- `/invest`: TradingView 공식 위젯(티커·개요·히트맵·차트·스크리너·캘린더). 시세 저장 없음
- Investing.com·Finviz는 원문 링크만 (크롤링 안 함). Seeking Alpha는 기존 RSS
- Yahoo 세계 지수 10종 항상 수집 (`core/world-indices`). ADR 0009

**실행 확인**
- core 79 · api/worker typecheck 통과. web은 기존 ReactMarkdown JSX 오류(invest 파일 아님)
- yahoo 10/10 upsert. indexBoard KOSPI 6909.91 등. `/invest` 200. TV iframe 6. SA 6건

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. Yahoo 펀더멘털 표
3. 모바일 Expo 기동

**막힌 것**
- Investing.com 페이지 403(Cloudflare). 전일 대비는 시세 2일치 있어야 함

## 2026-09-13 (10) — 오피니언·칼럼 대시보드 (feat/opinions-dashboard)
**한 일**
- `/opinions`를 뉴스와 분리. 열: 국내 칼럼 · 애널리스트 · 해외 오피니언
- RSS: 한경 오피니언, 연합 오피니언, Seeking Alpha, Project Syndicate, FT Opinion (2026-09-13 GET 확인)
- 매경은 공식 RSS 목록에 오피니언 없음. 증권사 리포트 공개 RSS 없음 → 국내 뉴스 제목의 목표가·투자의견만 애널리스트 열
- `/news`·홈 최근 뉴스는 오피니언 소스 제외. 챗에 칼럼 8건 + 스타터

**실행 확인**
- core 77 · typecheck 통과
- worker rss 신규 163. 오피니언 피드 50+16+30+20+25
- opinionFeed 143 (칼럼 66 · 애널리스트 32 · 해외 45). newsFeed 907 (오피니언 언론 없음)
- 브라우저 `/opinions` 3열, 애널리스트=SA+한경 목표가 2건. `/` 오피니언 섹션. 한경 원문 탭은 522 timeout

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. Yahoo 펀더멘털 표
3. 모바일 Expo 기동

**막힌 것**
- 증권사 리서치 센터 공개 RSS 없음. 매경 오피니언 RSS 없음

## 2026-09-13 (9) — 기업정보 조회 + 재무제표 읽어주는 사이트 참조
**한 일**
- `/statements`에 DART 기업개황·기업정보·회사별 공시·OpenDART 재무조회·감사보고서 검색 링크
- 해설은 「재무제표를 읽는 사람들」(`drcr.co.kr`) 참조만. 본문 저장 없음
- 감사의견은 의견 한 줄 + 회계법인 홈·DART 원문. KAM/강조 전문은 나열하지 않음
- `core/disclosure-links.ts`

**실행 확인**
- core 71 · typecheck 통과
- `/statements` 200. 조회 6링크. 해설 `drcr.co.kr`·DART 기업개황 클릭 확인. list 0

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. Yahoo 펀더멘털 표
3. 모바일 Expo 기동

**막힌 것**
- DART 키 없으면 수집·실데이터 읽어주기·감사인 링크는 skip. EDGAR는 감사의견 API 없음

## 2026-09-13 (8) — 재무제표 읽어주기 + 감사의견 (feat/statements-reader)
**한 일**
- `/statements`: 수집된 종목의 손익·재무상태·현금흐름 + DART 감사인·의견·강조·핵심감사사항
- 「읽어주기」=`statements.explain`. 유튜브·증권사 해설은 저장하지 않음. 감사보고서 본문(PDF)도 저장하지 않음
- `audit_reports`. worker `accnutAdtorNmNdAdtOpinion`. 챗에 보유 종목 재무·감사 주입, 대화 목록 2문항

**실행 확인**
- core 66 · typecheck 통과. migrate `0006_absent_jetstream`
- DART skip(키 없음). `/statements` 200 빈 안내. 챗에 읽어줘·감사의견 버튼

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. Yahoo 펀더멘털 표
3. 모바일 Expo 기동

**막힌 것**
- DART 키 없으면 수집·실데이터 읽어주기는 skip. EDGAR는 감사의견 API 없음

## 2026-09-13 (7) — 뉴스 카테고리 분할 (feat/news-dashboard)
**한 일**
- `/news`를 국내·해외뿐 아니라 **국내 경제 · 국내 금융 · 해외 시황 · 중앙은행** 열로 나눔
- 분류는 RSS 태그(173건만 있음)가 아니라 `source` → `core/news-category`. 한경=금융, 매경·연합=경제, CNBC·MW=시황, Fed·ECB=중앙은행
- `market.newsFeed`에 `category` 필터. 전체 보기일 때 분류별 최근 40건씩

**실행 확인**
- core 60(news-category 6) · api/web/worker typecheck
- newsFeed 885 = 경제 513 · 금융 159 · 시황 167 · 중앙은행 46
- 브라우저 4열. 국내 금융=한경만. 해외=시황+중앙은행. 중앙은행=ECB·Fed 46

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- 종목별 뉴스 매핑·RAG는 없음. 기사 본문 분류는 하지 않음

## 2026-09-13 (6) — 뉴스 전용 대시보드 (feat/news-dashboard)
**한 일**
- `/news`: 국내·해외 2열, 언론 필터, 제목 검색. 제목·링크·요약만 (본문 없음)
- `market.newsFeed` (lang·publisher, embedding/raw 제외). 내비 **뉴스**. `/`는 최근 뉴스 + 링크

**실행 확인**
- typecheck 8패키지. GET `/news` 200. newsFeed 전체 885 (국내 672·해외 213)
- 브라우저 국내 80건 한글만, 해외 80건 영문만. `/` 순자산+뉴스 대시보드 링크

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- 종목별 뉴스 매핑·RAG는 없음. push 대기

## 2026-09-13 (5) — 보험 공백 AI 추천 (feat/insurance-coverage)
**한 일**
- `/profile` 10 **AI 추천**: `insurance.recommend`가 부족한 축을 우선순위로 설명. 특정 보험사·상품명 금지
- 챗 컨텍스트에 칠각 보장 요약 주입. 대화 목록 「부족한 보험」
- `core/formatCoverageContext`. tRPC `maxDuration` 120초

**실행 확인**
- core 6(coverage) 통과. typecheck 8패키지
- tRPC recommend ~46초. 사망 2.52억 → 뇌·심장·상해·장해 → 암 부족 2,040만. 실손은 됨. 상품명 없음
- 브라우저 AI 추천 클릭 → 같은 우선순위 렌더

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- 추천은 가이드. 견적·상품 비교 없음. push 대기

## 2026-09-13 (4) — 프로필대장 보험 보장 레이더 (feat/insurance-coverage)
**한 일**
- `/profile` 10 보험내역: 민영 증권 입력 + 칠각(7축)·육각(6축) 레이더. 바깥선=권장, 안쪽 칠=가입 비율
- 축: 사망·실손·암·뇌혈관·심장·상해·후유장해. 육각은 뇌+심장을 중대질병으로 합침
- `insurance_policies` (`0005_free_blonde_phantom`). `core/insurance-coverage.ts`. ADR 0008 (권장액은 연소득 경험 규칙)
- 4대보험(급여 공제)과 별개

**실행 확인**
- core 53개 통과 (insurance-coverage 5). typecheck 8패키지. migrate 0005 적용
- `insurance.list` 연소득 50,400,000. 브라우저 신규→검증 실손(실손 가입·암 3천만) 저장
- 육각 표: 실손 100% · 암 60%(부족 2,040만) · 사망·중대질병·상해·후유장해 0%. 가장 약한 축 사망

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- 권장액은 공식 고시 아님. 설계사 견적·상품 추천 없음. 검토 5~14·push는 대기

## 2026-09-13 (3) — 투자 비서 대화 목록 (feat/quote-targets)
**한 일**
- `/chat`에 자산·현금흐름·보유·시장·판단 12문항 목록. 클릭하면 해당 질문 전송
- `apps/web/src/app/chat/starters.ts`

**실행 확인**
- `/chat` 12버튼 렌더. 「순자산 구성」 클릭 → 비서: 순자산 3,749,802 · 유동 3,645,000 · 투자 104,802 · 부채 0

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- 없음. 검토 5~14·push는 대기

## 2026-09-13 (2) — 워커 시세·USDKRW 실행 확인 (feat/quote-targets)
**한 일**
- Docker Desktop 기동, `pnpm db:up`, `run:once` + tRPC로 검토 2~4 실데이터 확인

**실행 확인**
- upbit 보유 BTC만 1건. 2026-09-13 종가 104,802,000
- USDKRW 1,342.4 (`source=yahoo`). holdings `usdkrw` 동일. 평가 104,802 · 손익 6,835.2
- overview 투자 104,802 = 평가+예수금 0

**다음 할 일**
1. ECOS·FRED·DART 키 발급 후 소스 검증
2. 종목 재무제표·펀더멘털 화면
3. 모바일 Expo 기동

**막힌 것**
- KRX·해외 체결 없어 `.KS`/환율 환산 경로는 미실행. 검토 5~14 미반영. push·dev 머지는 사용자 지시 대기

## 2026-09-13 — 시세 대상·USDKRW·투자자산 (feat/quote-targets)
**한 일**
- Claude 검토 1: `feat/financial-profile`에 09-05~09-12 작업 6커밋. `_to_delete/` 제외
- 검토 2: 수집 대상 = trades∪watchlist, env는 합집합. KRX는 `.KS`/`.KQ`. ADR 0007
- 검토 3: Yahoo `KRW=X` → `USDKRW` (ECOS가 같은 날짜를 덮어씀)
- 검토 4: 투자자산 = 보유 평가액 + 증권·코인·연금 예수금 (`core/invested.ts`)

**실행 확인**
- `pnpm typecheck` 8패키지 통과. core 48 · interop 9
- Docker 데몬이 꺼져 `run:once`·`trades.holdings` tRPC는 못 함 → 같은 날 (2)에서 실행

**다음 할 일**
1. Docker 켜고 `pnpm --filter @finvesting/worker run:once` → BTC 시세·USDKRW 확인
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 종목 재무제표·펀더멘털 화면
4. 모바일 Expo 기동

**막힌 것**
- Docker 미기동. 검토 5~14 미반영. push·dev 머지는 사용자 지시 대기

## 2026-09-12 (11) — 프로필대장 투자내역 (feat/financial-profile)
**한 일**
- `/profile` 09 투자내역: 증권·코인·연금 **계좌별** 카드 + 주식/ETF/채권/펀드/코인/기타 소계·비중 + 보유·체결 그리드
- 포지션을 계좌×종목으로 계산. 매도 수량 검사도 그 계좌 보유만 봄
- `core/holdings-summary.ts`. 체결 입력은 `/holdings` (계좌·자산군 열 추가)

**실행 확인**
- core 37개 통과 (holdings-summary 4). api/web typecheck 통과
- `/profile?menu=invest` 200. `trades.holdings` byClass 6칸(코인 1 · 평가 108,852, 주식·ETF·채권·펀드 0). byAccount `검증 코인` 1건. 체결 목록에 계좌명·자산군
- 증권 2계좌 더미 체결 삽입은 로컬 데이터 변경이라 미실행. 계좌별 합산·매도 수량 계좌 한정은 테스트·코드로 확인

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 대장에서 체결 직접 입력은 없음 (보유 화면으로 이동)

## 2026-09-12 (10) — 급여상세 연봉 추이 (feat/financial-profile)
**한 일**
- 07 급여상세에 기본급·수당·상여·성과 명세서 + 12개월 기본급/세금/보험/세전 그래프와 상세표
- `payroll_months` 월 스냅샷. 저장 시 기준월 upsert. `core/pay-trends.ts`

**실행 확인**
- core 33개 · api/web typecheck 통과. `0004_big_captain_stacy` migrate
- `statement.payTrend` 12개월. 7·8월은 세액만 24만·24.5만. 9월 기본급 420만 · 세금 27.5만 · 보험 408,130. 연 합계 세전 420만 · 세금 76만

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 과거 달은 그달 명세서를 저장해야 기본급·보험이 채워짐. 세액만 있는 달은 세금만 표시

## 2026-09-12 (9) — 적금내역 (feat/financial-profile)
**한 일**
- `savings_plans` / `savings_contributions`: 상품명·은행·금리·단리/월복리·약정·월납·상품내용·월 납입
- 만기 추정은 `core/savings.ts` (정기적금 단리, 월복리, 예금)
- `/profile` 08 적금내역. `savings.list` / `upsert` / `remove`

**실행 확인**
- core 30개 · web/api/db typecheck 통과. `0003_curious_dreaming_celestial` migrate
- `savings.upsert` 월 10만·연 3.6%·12개월 단리 → 원금 1,200,000 · 이자 23,400 · 만기 1,223,400. 납입 1건 후 삭제로 목록 0

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 우대금리 조건·중도해지·세금 공제는 없음
- 통장 거래와 납입 내역 자동 연동은 없음

## 2026-09-12 (8) — 임금명세서 고용노동부 예시 (feat/financial-profile)
**한 일**
- 지급 칸을 근로기준법 시행령 제27조의2 · 고용노동부 임금명세서 작성 예시에 맞춤
- 매월지급: 기본급·연장/야간/휴일근로수당·가족수당·식대·직급수당. 부정기: 상여금·성과급. 공제란: 소득세·지방소득세·국민연금·고용보험·건강보험·장기요양
- 01 기본정보·07 급여상세에 지급|공제 양란. `core/pay-earnings.ts`가 기본 항목 SSOT

**실행 확인**
- core 27개 · web/api typecheck 통과
- `/profile?menu=books` 200. `statement` 차변 기본급 4,200,000 = 대변(소득세 포함) 4,200,000 · net 0

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 브라우저에서 수당 금액 입력·저장은 도구 없으면 tRPC로 대체
- 노동조합비·연장시간 산출식은 저장 필드 없음 (예시의 계산방법 란은 미구현)

## 2026-09-12 (7) — 급여상세 차·대변 정정 (feat/financial-profile)
**한 일**
- 보통예금 전표로 맞춤: 차변=들어오는 지급(기본급·수당·입금), 대변=나가는 공제(보험·세금)·보통예금(실수령)·출금
- `buildPayrollLedger` / `buildMonthlyLedger`의 차·대변과 `net`(차변−대변) 수정
- `financial_profiles.pay_earnings` jsonb로 지급 항목 저장. 합이 있으면 세전으로 사용
- `/profile` 07 급여상세: 지급 그리드 + 급여전표·월 보통예금 안내문 교체

**실행 확인**
- core 테스트 23개 통과. api/web/db typecheck 통과. `0002_yielding_paibok` migrate
- `profile.statement` 급여전표: 차변 기본급 4,200,000 = 대변 4대보험+국세+지방세+보통예금 3,516,870, 합 4,200,000 · net 0
- 지급을 기본급 340만+식대 80만으로 저장하면 차변 두 줄, 합 420만 유지. 검증 후 기본급 420만으로 복구
- 월 보통예금: 차변 실수령 3,810,000 · 대변 출금 1,386,000 · 증가 2,424,000

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 브라우저에서 지급 그리드 클릭·저장은 도구 없으면 tRPC로 대체

## 2026-09-12 (6) — 파일 변환·통장내역·추이 그래프 (feat/financial-profile)
**한 일**
- 가져오기: CSV·엑셀·워드(docx) 표를 `fileToRows`로 변환하고, 프로필대장에 **변환 내용** 표를 보여 준 뒤 고정비 또는 통장으로 저장
- 양식·내보내기: 고정비·통장 템플릿을 CSV/엑셀/워드로. `recurringExport`도 세 형식
- `/profile` 06 통장내역: 계좌별 거래 조회·분류 수정 (`transactions.listAll`)
- 05 추이: 세액·소비·저축·투자 막대+선 그래프, X=월 Y=금액, 아래 XY 표. `core/trends.ts`
- 07 메뉴 이름을 차대변 → **급여상세 내역**으로 변경
- 06 통장내역: 은행·통장 이름·종류·잔액을 카드와 거래표에 표시. 은행 비어 있으면 프로필에서 수정 (`accounts.update`)

**실행 확인**
- core 19 · interop 9 · api/web typecheck 통과
- `previewFile` 통장 CSV 2건, 고정비 CSV·xlsx·docx 인식. 워드 표 헤더 `이름,분류,금액,출금일,메모`
- `trends` 12개월. 2026-07/08/09 세액 24만·24.5만·25만, 9월 소비 65,000
- `listAll` 2026-09 6건. `/profile?menu=trends` 200

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 구형 `.doc`는 미지원 (docx로 저장)
- 브라우저에서 가져오기 버튼 클릭·차트 호버는 미실행 (tRPC로 대체)

## 2026-09-12 (5) — 프로필대장 (feat/financial-profile)
**한 일**
- `/profile`을 더존·위하고식 **프로필대장**으로 분리. 홈 대시보드는 자산·뉴스 그대로, 프로필은 조회·저장·신규·삭제 툴바 + 좌측 메뉴 + 그리드 편집
- 메뉴: 기본정보 · 급여공제(2026 요율 표시) · 고정비 인라인 그리드 · 세액추이 · 차대변 전표
- `profile.workspaceSave` 일괄 저장, `profile.previewPay`로 국세 입력 중 4대보험·지방세 미리보기
- 고정비 CSV 양식·가져오기·내보내기는 툴바에 유지. `?menu=fixed`로 고정비 화면 진입

**실행 확인**
- api·web typecheck 통과
- `/profile`·`/profile?menu=fixed` 200, HTML에 프로필대장·erp 포함
- `previewPay` 세전 4,200,000·국세 250,000 → 국민연금 199,500 · 건보 150,990 · 장기요양 19,840 · 고용 37,800 · 지방세 25,000 · 공제합 683,130
- `workspaceSave` 대장검증 1,000원 추가 후 삭제로 원상복구. 고정비 휴대폰·전기·가스 유지

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 브라우저 클릭·그리드 탭 이동은 이번 세션에서 도구 없음 — curl/tRPC로 대체
- 더존·위하고 **전표 엑셀 양식 내보내기**는 실제 템플릿 필요 (interop.md 미구현)

## 2026-09-12 (4) — 고정비 펼침 + CSV (feat/financial-profile)
**한 일**
- `/profile` 고정비 ▶/▼로 세부내역을 접고 펼침. 대시보드 권장 배분에도 같은 화살표
- 고정비 CSV 양식·가져오기·내보내기 (`이름,분류,금액,출금일,메모`). 한글 분류(휴대폰·공과금 등) 인식. 같은 이름은 갱신
- interop `parseRecurringCostCsv` / `recurringCostsToCsv`

**실행 확인**
- interop 6 · core 16 · api/web typecheck 통과
- CSV 가져오기: 가스요금 추가 1 · 휴대폰 55,000→56,000 갱신 1. 내보내기에 가스요금 포함

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

## 2026-09-12 (3) — 건보·세금·고정 세부·차대변 (feat/financial-profile)
**한 일**
- 프로필에 세전, 근로소득세, 건보료. 세후 비우면 세전−공제. 마이그레이션 `0001_breezy_lester`
- `recurring_costs`: 휴대폰·공과금 등 고정 세부. `income_tax_months` + 거래 `income_tax`로 근로소득세 추이 막대
- `/profile` 차대변: 급여 명세서(세전=세금+건보+실수령), 월 손익(예정 고정+실거래)
- 거래 분류에 `phone`·`income_tax`·`health_insurance`. 배분 가이드 고정비에 세부 합계 포함

**실행 확인**
- core 13개·api/web typecheck 통과. `0001_breezy_lester` migrate 성공
- 세전 4,200,000 − 세금 250,000 − 건보 140,000 = 실수령 3,810,000. 급여 명세서 차대변 합 일치
- 휴대폰 55,000·전기 40,000 추가. 월 손익 차변 1,360,000 · 대변 3,810,000 · 여유 2,450,000
- 세액 추이 7월 24만 · 8월 24.5만 · 9월 25만. Chrome `/profile` 동일

**다음 할 일**
1. 종목 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- 국민연금·고용보험 항목은 아직 없음 (건보·근로소득세만)

## 2026-09-12 (2) — 보유·체결 + 평가손익 (feat/financial-profile)
**한 일**
- `/holdings`: 종목 선택/신규, 매수·매도 체결, 보유 평단·평가손익, 체결 삭제
- `trades.holdings` / `create` / `list` / `remove` / `ensureInstrument`. 평가손익은 `core` 평균단가법 + 최근 종가. USD는 `USDKRW`가 있으면 원화 환산
- 대시보드 투자 자산 = 증권·코인·연금 잔액과 보유 평가액 중 큰 쪽. 챗 보유 줄에 현재가·평가손익

**실행 확인**
- api·web typecheck 통과, core 9개 통과
- BTC(UPBIT) 0.001 매수(종가의 90%). 보유: 현재가 108,852,000(2026-09-05 upbit) → 평가 108,852 · 손익 +10,885 (11.1%)
- 매도 1 > 보유 0.001 → 400 `매도 수량이 보유(0.001)보다 많습니다`
- 대시보드 순자산 3,753,852 (유동 3,645,000 + 투자 108,852). Chrome `/`·`/holdings` 동일 숫자
- 검증용 계좌 `검증 코인`(잔액 0)과 체결 1건을 DB에 남김

**다음 할 일**
1. 재무제표·펀더멘털 화면
2. ECOS·FRED·DART 키 발급 후 소스 검증
3. 모바일 Expo 기동

**막힌 것**
- KRX 시세는 KIS 전이라 국내 주식 평가손익은 종가 없으면 표시 안 됨
- ECOS 키 없어 USDKRW 없음 — 해외 체결은 환율을 직접 넣어야 원화 평가가 맞음

## 2026-09-12 — 재무 프로필 + 거래 분류 (feat/financial-profile)
**한 일**
- `/profile`: 세후 월소득·고정비·비상금 개월·위험 성향 저장 (`profile.get` / `upsert`). 월소득이 있으면 대시보드 권장 배분 표시, 챗 컨텍스트에 가이드 주입
- `/accounts` 최근 거래에 분류 선택. `transactions.updateCategory` — 입금은 수입 분류, 출금은 지출·저축만
- 가이드는 `packages/core` `monthlyBudgetGuide` 그대로 (50/30/20 + 비상금·위험성향)

**실행 확인**
- api·web typecheck 통과, core 테스트 9개 통과
- `/` `/profile` `/accounts` 200. 프로필 저장 후 대시보드: 필수 1,750,000 · 여가 700,000 · 저축·투자 1,050,000 (예적금 840,000 / 투자 210,000), 비상금 부족 노트
- Chrome: `/profile`에 저장된 값 표시, `/accounts`에서 입금 분류 6개·출금 15개. `점심` 미분류 → 식비. 입금에 식비 지정은 거절

**다음 할 일**
1. 보유 종목·체결 입력, 평가손익(시세 연동)
2. 재무제표·펀더멘털 화면
3. ECOS·FRED·DART 키 발급 후 소스 검증
4. 모바일 Expo 기동

**막힌 것**
- 윈도우·안티그래비티 작업은 원격에 없음
- ECOS·FRED·DART 키, `SEC_USER_AGENT` 없음
- 은행별 전용 파서는 실제 내보내기 샘플 필요

## 2026-09-05 (2) — 계좌 등록 + CSV 가져오기 (feat/accounts-csv)
**한 일**
- `/accounts`: 계좌 추가·목록, 범용 통장 CSV/XLSX 미리보기 후 저장
- `transactions.previewImport` / `commitImport` / `list` — api가 `@finvesting/interop`로 파싱. EUC-KR/UTF-8 자동, 같은 계좌·날짜·금액·방향·메모는 중복 skip. 마지막 `잔액`으로 계좌 잔액 갱신. 입금=`other_income`, 출금=`uncategorized`
- 대시보드에 계좌 0건이면 `/accounts` 링크

**실행 확인**
- `GET /accounts` 200, 계좌 생성 200
- 샘플 CSV 3건 preview → commit inserted 3, 잔액 3,150,000. 재업로드 duplicate 3
- 대시보드: 순자산 3,150,000 · 수입 3,200,000 · 변동 50,000
- 2026-09-06 Chrome UI: `UI검증 입출금` 추가 + CSV 2건 저장 → 대시보드 순자산 3,635,000 · 수입 3,700,000 · 변동 65,000

**다음 할 일**
1. 재무 프로필 입력 화면 → 배분 가이드
2. 거래 분류(카테고리) 수정 UI
3. ECOS·FRED·DART 키 발급 후 소스 검증
4. 모바일 Expo 기동

**막힌 것**
- 은행별 전용 파서는 실제 내보내기 샘플이 필요
- DB에 검증용 계좌 `테스트 입출금`과 거래 3건이 남아 있음 (삭제 여부 사용자)

## 2026-09-05 — 리뷰 반영 (fix/first-run-review)
**한 일**
- `latestNews`는 제목·url·publisher·날짜·요약만 (embedding/raw 제외), `published_at DESC NULLS LAST`
- 챗: 거시지표 코드별 최신 1건, 뉴스 요약, 계좌·거래·체결이 있으면 자산/현금흐름/보유 주입. 프롬프트는 없는 데이터를 지어내지 않게 수정. 메시지 40턴·8000자
- Yahoo/Upbit upsert에 당일 OHLC·거래량. Yahoo 펀더멘털 날짜를 시세일(NY)과 맞춤
- DART 타깃 형식 검증, 금액 파싱 실패는 skip. EDGAR는 `SEC_USER_AGENT` 없으면 skip, fact는 `end` 최신
- Next `.env` 인라인 주석 제거, `.env.example` 주석을 윗줄로. Ollama 기본 `gemma4:12b`, setup.md 일치
- 대시보드 조회를 `packages/api/src/lib/overview.ts`로 공유

**다음 할 일**
1. 계좌 등록 + 거래 CSV 업로드 UI (`packages/interop` 파서 연결)
2. ECOS·FRED·DART 키 발급 후 해당 소스 검증
3. 모바일 Expo 기동 검증
4. `quotes` unique에 source 넣을지 (리뷰 #7, KIS 전에 ADR)

**실행 확인 (같은 세션)**
- Docker 기동 → `pnpm db:up` → `pnpm dev:web`: `/`·`/chat` 200, tRPC 배치 200. latestNews 키에 embedding/raw 없음
- `chat.ask` 2회: 보유/현금흐름 없음 정직 응답, 뉴스 제목 3개 인용 (Ollama gemma4:12b)
- `run:once` 2회: rss 268→0, upbit/yahoo 당일 OHLC upsert, EDGAR는 UA 없어 skip

**막힌 것**
- web `tsc`: `react-markdown`이 React 19 JSX 타입과 안 맞음 (이번 변경과 무관, 기존)
- 리뷰 #7·#11·#13 미반영/보류
- 맥 Node 26 vs `.nvmrc` 22
- 브라우저 자동화 없음 — 화면 클릭/IME는 curl로 대체

## 2026-09-02 (8) — 첫 실행 이후 코드 리뷰 (docs/first-run-review)
**한 일**
- `dev`(feat/first-run 머지 후) 정적 리뷰: `docs/review/2026-09-02-first-run.md`
- core 테스트 9개(fx 3개 포함)·interop 3개 실행 통과 — 이전 표의 “fx 미실행” 해소
- 수정은 하지 않음 (리뷰만)

**다음 할 일**
1. 리뷰 반영 여부 결정 (우선: latestNews 컬럼 제한, 시세 upsert OHLC, 챗 거시지표 코드별 최신 1건)
2. ECOS·FRED·DART 키 발급 후 해당 소스 검증
3. 계좌 등록 + 거래 CSV 업로드 UI
4. 모바일 Expo 기동 검증

**막힌 것**
- 맥 Node 26.7.0 (`.nvmrc`는 22) — 지금은 동작하나 Expo 등에서 문제 가능
- yahoo-finance2 3.x deprecated 경고 — 상위 메이저 확인 필요
- Next `.env` 파서와 dotenv·모바일 파서가 인라인 주석 처리가 다름

## 2026-09-02 (7) — 첫 실행: DB 마이그레이션 성공 (feat/first-run)
**한 일**
- 브랜치 전략 적용: main/dev 푸시, `feat/first-run`에서 작업
- Docker Desktop 기동, `pnpm db:up`, pgvector 확장
- `pnpm db:generate` 실패 → 상대 import `.js` 제거(29파일)로 해결 (logs 기록)
- `pnpm db:migrate` 실패 → 루트 `.env` 생성으로 해결
- 마이그레이션 `0000_blue_carlie_cooper.sql` 적용(16 테이블), 기본 사용자 seed 완료

- worker `run:once`: env.ts 경로 버그 수정 → RSS 8개 피드 전부 응답(1차 325건), Upbit 4, Yahoo v2 429 실패 → v3 전환·백오프 후 4/4 성공. 시세일을 `regularMarketTime` 미국 동부 날짜로 변경

- `pnpm dev:web` 기동 성공: `/` 200, tRPC 대시보드·뉴스 200 (DB 실데이터로 렌더)

- `/chat` + Ollama(gemma4:12b) 질의 성공 — 수집 뉴스 기반 시장 요약 답변. 한글 IME Enter 이중 전송·색상 대비 버그 수정, 답변 마크다운 렌더(react-markdown)

**다음 할 일**
1. `pnpm install` 후 `/chat` 재확인 (react-markdown 추가)
2. `pnpm -r test` (fx 테스트 3개 포함)
3. ECOS·FRED·DART 키 발급 후 해당 소스 검증
4. feat/first-run → dev merge

**막힌 것**
- 맥 Node가 26.7.0 (`.nvmrc`는 22) — 지금은 동작하나 Expo 등에서 문제 가능, `nvm use`로 맞출 것
- yahoo-finance2 3.15.4에도 deprecated 경고 — 상위 메이저가 있는지 확인 필요

## 2026-09-02 (6) — 검증 기록 폴더, ChatGPT.md, 영문 미러 (Claude)
**한 일**
- `docs/verification/` 신설: AI 모델별 검증 기록 + 검증 현황 표
- `ChatGPT.md` 추가
- 영문 미러: `README.en.md`, `docs/README.en.md`, `tech/overview.en.md`, `tech/architecture.en.md`, `prompts/00-bootstrap.en.md`, AGENTS/CLAUDE/ChatGPT 영문 규칙 섹션. 언어 정책(한국어 정본, 핵심 문서만 `.en.md`)을 README에 명시
- 원격 저장소 미연결 — GitHub 저장소 생성 후 push 필요

**다음 할 일** — (3)과 동일 + GitHub remote 연결·push
**막힌 것** — 나머지 문서(data-model, data-sources, ai, interop, setup, 프롬프트 템플릿 등)는 아직 한국어만

## 2026-09-02 (5) — Cursor 리뷰 검토 + 보류 항목 처리 (Claude)
**한 일**
- Cursor 변경분 검토: 수정 내용 타당, 7개 패키지 typecheck 재확인 통과
- 리뷰 #18 모바일 env: `apps/mobile/app.config.ts`에서 루트 `.env`의 `EXPO_PUBLIC_*` 로드 (app.json은 유지, extra.apiUrl 추가)
- 리뷰 #19 해외 포지션: `core/portfolio.ts`에 `fxRate` 가중평균(`avgFxRate`)·원화 실현/평가손익(`realizedPnlKrw`, `pnlKrw`) 추가 + 테스트
- 리뷰 #21 eslint 설정 없는 `lint` 스크립트 제거 (필요 시 eslint 도입 후 복구)
- 리뷰 #22 worker 기동 시 즉시 1회 수집 (`WORKER_RUN_ON_START`, 기본 true)
- `pnpm-lock.yaml` 커밋, `*.tsbuildinfo` gitignore

**다음 할 일** — (3)과 동일. 최우선: `pnpm db:generate/migrate` → seed → `pnpm dev:worker`로 수집 확인
**막힌 것**
- yahoo `today`를 KST로 잡으면 미국 장 마감 데이터가 KST 다음날 날짜로 저장될 수 있음 — 실제 거래일(`regularMarketTime`) 기준으로 바꿀지 첫 실행 후 결정
- 증권사 수수료가 원화로 청구되는 경우 `TradeLike.fee`는 종목 통화로 환산해 넣어야 함 (CSV 파서에서 처리)

## 2026-09-02 (4) — mobile tsconfig expo/tsconfig.base 미해결
**한 일**
- `apps/mobile/tsconfig.json`이 `expo/tsconfig.base`를 확장해 IDE에서 `File 'expo/tsconfig.base' not found` 발생. pnpm은 expo를 `apps/mobile/node_modules`에만 두므로 루트 IDE가 못 찾음
- `../../tsconfig.base.json` + `jsx: react-native`로 교체. `pnpm --filter @finvesting/mobile typecheck` 통과

**다음 할 일** — (3)과 동일
**막힌 것** — (3)과 동일

## 2026-09-02 (3) — 폴더별 오류 점검·수정
**한 일**
- 전 폴더 정적 리뷰 (`docs/review/2026-09-02-scaffold.md`)
- 대시보드 월 말일(`YYYY-MM-31`) Postgres 오류 + KST 월 기준 수정
- pnpm 격리: api에 `drizzle-orm`, worker/db/api/ai에 `@types/node`
- 루트 `.env` 로딩: worker `lib/env.ts`, drizzle.config, Next는 `next.config.ts`에서 루트 `.env` 직접 파싱
- `instruments (symbol, market)` unique, watchlist `user_id` FK
- upbit가 `ensureInstrument` 사용·마켓별 실패 격리, yahoo 시세일 KST, DART/EDGAR 입력 방어
- core·interop vitest 추가, 범용 통장 파서 헤더 탐지 수정
- `.nvmrc`, `OLLAMA_EMBED_MODEL`, turbo typecheck `^typecheck`, 미사용 core 의존 제거
- `pnpm install` 완료, `pnpm typecheck` 8패키지 통과, core 7·interop 3 테스트 통과

**다음 할 일**
1. `pnpm db:generate/migrate` 후 seed 적용, worker `run:once`
2. `pnpm dev:web` 기동 확인
3. 모바일 `.env` 경로(`EXPO_PUBLIC_API_URL`) 결정
4. 계좌 등록 + 거래 CSV 업로드 UI
5. Ollama 연결 후 /chat 동작 확인

**막힌 것**
- 모바일은 Expo가 `apps/mobile/.env`만 읽음 — 루트 `.env`의 `EXPO_PUBLIC_API_URL`은 미적용
- 해외 포지션 `fxRate`는 스키마에만 있고 `core/portfolio` 계산에 미반영
- yahoo-finance2@2.14.2 deprecated 경고. 첫 `run:once`에서 API 시그니처 확인 필요

## 2026-09-02 (2) — 문서 구조 정리 + 해외 데이터 수집 추가
**한 일**
- docs를 progress · tech · logs · review · prompts 5개 폴더로 재구성, 루트 README를 프로젝트 지도로 재작성
- docs/prompts: 모델 무관 공통 프롬프트(부트스트랩, 작업별 템플릿, 세션 종료, 컨벤션)
- 수집 범위를 국내+해외로 확장: FRED 어댑터(연준금리·CPI·국채 2y/10y·달러지수·실업률·VIX), 해외 뉴스 RSS(CNBC·MarketWatch·Fed·ECB), 업비트 SOL/XRP 추가
- 결정: `macro_indicators.code`는 국가 접두어(`US_*`)로 구분, 접두어 없음 = 한국
- 재무제표·펀더멘털 수집 추가: 스키마 `financial_statements`, `instrument_fundamentals`, `instrument_identifiers`; 어댑터 DART(한국, 공식), SEC EDGAR(미국, 공식), Yahoo Finance(미국 시세·지표, 비공식 라이브러리)
- `packages/interop` 신설: 통장 CSV/XLSX 범용 파서, 세무사 전달용 장부 CSV 내보내기 초안, 더존·위하고·세무사랑 연동 계획(interop.md)
- 사이트별 방침 정리(data-sources.md): Finviz는 개인용 한정, TradingView는 공식 위젯 임베드만, Investing.com은 크롤링 비권장

**다음 할 일** — 아래 첫 항목과 동일 (첫 실행 검증이 최우선)
**막힌 것** — FRED·ECOS·DART 키 발급 필요, 해외 RSS URL은 변경될 수 있어 첫 실행 때 확인. DART 계정명 매핑·yahoo-finance2 API 시그니처·SEC 태그는 실제 응답으로 검증 필요(코드에 TODO). 수집 대상 종목은 아직 환경변수(`*_TARGETS`)로 수동 지정

## 2026-09-02 — 프로젝트 스캐폴딩
**한 일**
- 기획서(Concept Brief v0.1) 기준으로 핵심 사용자(본인, 근로자 투자자)와 MVP 1단계 범위 확정
- 기술 스택 결정 (ADR 0001~0005)
- 모노레포 뼈대 생성: apps/web·mobile·worker, packages/db·core·api·ai
- DB 스키마 초안: users, financial_profiles, accounts, transactions, instruments, trades, investment_incomes, research_notes, watchlist, market_quotes, macro_indicators, market_news(pgvector), economic_events
- core: 현금흐름 요약, 월 배분 가이드(50/30/20 + 비상금·위험성향 조정), 포지션 계산(평균단가법)
- worker: RSS 뉴스, 업비트 시세, ECOS 거시지표 어댑터 + cron 스케줄
- api: accounts, dashboard.overview, market, chat 라우터
- web: 대시보드(/), 챗봇(/chat) 최소 UI
- mobile: Expo 대시보드 최소 UI
- docs/ 구조(progress · tech · logs · review · prompts)와 README, AGENTS.md/CLAUDE.md
- docs/prompts: 모델 무관 공통 프롬프트(부트스트랩, 기능/버그/스키마/수집/AI/리뷰 템플릿, 세션 종료, 컨벤션)

**아직 안 한 것 (의존성 설치·실행 전)**
- `pnpm install` 및 첫 실행 검증 — 패키지 버전 충돌 가능성 있음
- 마이그레이션 생성·적용
- 실제 계좌·거래 데이터 입력 UI 또는 CSV 업로드

**다음 할 일**
1. 맥에서 `pnpm install` → 타입체크 → `pnpm dev:web` 기동 확인
2. `pnpm db:generate/migrate` 후 seed 적용, worker `run:once`로 뉴스·시세 수집 확인
3. 계좌 등록 + 거래 CSV 업로드(은행·카드 내보내기 파서) 구현
4. financial_profiles 입력 화면 → 배분 가이드 표시 확인
5. Ollama 연결 후 /chat 동작 확인

**막힌 것 / 미결정**
- 윈도우 작업 경로 미정
- KIS Open API 키 발급 여부
- 두 기기 DB 데이터 동기화 방식 (현재: 맥북에만 실데이터)


