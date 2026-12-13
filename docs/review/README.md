# review — 코드 리뷰 기록

리뷰할 때마다 파일 하나: `YYYY-MM-DD-대상.md` (예: `2026-09-10-worker-rss.md`)
AI 도구가 리뷰하면 반드시 여기에 남기고, 반영 여부를 표시한다.

## 형식
```
# 대상 (파일/패키지/기능)
- 날짜:
- 리뷰어: 사람 / Claude / Cursor / ...
- 범위: 어떤 파일·커밋

## 발견한 문제
| # | 심각도(높음/중간/낮음) | 위치 | 내용 | 반영 |
|---|---|---|---|---|

## 개선 제안
- ...

## 잘된 점
- ...
```

## 목록
| 날짜 | 대상 | 리뷰어 | 반영 |
|---|---|---|---|
| 2026-12-13 | [fix/quotes-stale-v1 검토·다음 할 일](./2026-12-13-claude.md) | Claude | W1·W2·A1·A2·부동산 일반 모드를 dev `c604724`에 머지. W3 미반영 |
| 2026-12-11 | [fix/quotes-stale 검토(V1~V4)](./2026-12-11-claude-2.md) | Claude | V1·V2·V4 반영(`5379f69`, `fix/quotes-stale-v1`). V2 정정 실행은 사용자. V3 유지 |
| 2026-12-11 | [fix/review-1210-pm T1~T4 검토](./2026-12-11-claude.md) | Claude | U2 주석·U3 원문 커밋 반영(`fix/review-1210-pm`). U1 시세 멈춤은 `fix/quotes-stale` |
| 2026-12-10 | [맥 dev 82c310c..9a19ad6 재검토](./2026-12-10-claude-2.md) | Claude | T1~T4 반영(`5228ec4`·`5d53723`·`427976b`·`a43d5db`) |
| 2026-12-09 | [오후 검토: 급등·대표·내가 고른 대표](./2026-12-09-claude-2.md) | Claude | S1은 `fix/quotes-stale-v1`. S2·S4는 `fix/flows-surging-quality`(미머지). S3·S5는 12-10 맥 DB 확인으로 일부 해소 |
| 2026-12-08 | [오후 재검토: Y·Z 반영분·목표 화면 ADR 0080](./2026-12-08-claude-2.md) | Claude | Q1·Q2·G1~G6 반영(`fix/review-1208-pm`). Q1 SQL 실행은 사용자. Q3 유지 |
| 2026-12-08 | [순자산·집값·계정 코드표·AI 비서 ADR 0078·0079](./2026-12-08-claude.md) | Claude | Y1~Y6·Z1·Z2 반영(`3f1af1e`). Z1 SQL은 claude-2 Q1 수정 후 사용자 실행 |
| 2026-12-07 | [윈도우 집값 브랜치(ADR 0072)·순자산 추이 계산](./2026-12-07-claude.md) | Claude | 반영 (N1~N4·S1 dev, K1~K6 `feat/realty-prices` → dev `be03234`) |
| 2026-12-06 | [0077 머지분·미머지 브랜치(V·J) 충돌](./2026-12-06-claude.md) | Claude | W1~W6·X1~X4 ✅ (`edaa488`, X3·X4는 대화 기록으로 확인) |
| 2026-12-04 | [V·J·M: CSV·전표·비용매핑](./2026-12-04-claude.md) | Claude | M은 dev. V·J·M3은 `fix/review-1206`에 재적용해 dev 머지(`edaa488`, 원래 브랜치는 `archive/`). 더존 코드표는 사용자 확인 대기 |
| 2026-12-03 | [오후 dev 머지분: ADR 0073~0076·statements toast](./2026-12-03-claude-2.md) | Claude | 코드 반영 완료(`chore/p10-dedupe-forms`). B5 잔여·브라우저 실측 남음 |
| 2026-12-03 | [일반 모드 단순화 ADR 0074: P1~P11](./2026-12-03-claude.md) | Claude | P1~P10 반영. 잔여 A1~A4는 claude-2 |
| 2026-12-02 | [연말정산 what-if·결산·달력: R1~R6](./2026-12-02-claude.md) | Claude | R1·R3~R6 반영. R2는 ADR 번호 규칙(AGENTS.md 10) |
| 2026-11-30 | [유사 서비스 비교 N1~N12](./2026-11-30-benchmark-claude.md) | Claude | N3·N4·N5(`feat/goals-n5`, ADR 0080) 반영 |
| 2026-11-26 | [맥 작업 B1~B5](./2026-11-26-mac-claude.md) | Claude | B1 반영 |
| 2026-11-23 | [UI/UX 통합 U1~U11](./2026-11-23-uiux-claude.md) | Claude | 일반·비즈 분리(ADR 0067)로 이어짐 |
| 2026-11-22 | [세션 A·B 반영 검토: N1~N6](./2026-11-22-claude.md) | Claude | N1-b·N2·N3·N4 세션 C 반영. N1 재수집·N5는 남음 |
| 2026-11-22 | [맥 현황·다음 작업](./2026-11-22-mac-claude.md) | Claude | 참고 |
| 2026-11-19 | [11-19 종합](./2026-11-19-claude.md) | Claude | 세션 A·B로 일부 반영 |
| 2026-11-19 | [윈도우 정리](./2026-11-19-windows-claude.md) | Claude | 보관 태그 등 사용자 |
| 2026-11-20 | [급여 요율·로그인 키: 저장이 고시 밖 달을 무시](./2026-11-20-payroll-session.md) | Cursor | 1~3 반영. 낮음 4~6은 그대로 |
| 2026-11-20 | [재무제표 기간·시장: EDGAR 부분 덮어쓰기](./2026-11-20-statements-period.md) | Cursor | 1 반영. DART 재수집은 미반영 |
| 2026-09-26 | [동결·보류 반영 검토: 🔴 0, 남은 것은 tax 대조·EDGAR 첫 수집](./2026-09-26-claude.md) | Claude (Cowork) | 문제 없음. 순서 5개 |
| 2026-09-25 | [상수 JSON화 검토: entries 복제본·as any 121·web tsc 실패](./2026-09-25-claude.md) | Claude (Cowork) | 1~8 Cursor 반영 (`feat/erp-tax-desk`). 사용자 결정(부동산·ERP) 대기 |
| 2026-09-21 | [프롬프트 반영 검토: 1·2단계 완료, 3단계 미착수, 봇AI 화면 규칙 위반](./2026-09-21-claude-2.md) | Claude (Cowork) | 0~2·3(JSON)·세션종료 Cursor 반영. 사용자 결정 2건 대기 |
| 2026-09-21 | [3차 종합: 09-16 지적 미반영·ERP 저장 없음·세법 상수](./2026-09-21-claude.md) | Claude (Cowork) | 1·2·B·7·3 구조 반영. 4·5·A 사용자 결정 대기 |
| 2026-09-18 | [Codex 7건 맥 반영](./2026-09-18-grok-codex-followup.md) | Grok | 7건 미커밋 반영. 윈도우 재검증 없음 |
| 2026-09-16 | 09-13 이후 3일 변화: 브랜치·가상 통계·범위(부동산)·문서 프로세스 | Claude (Cowork) | 미반영 (1~9 우선순위 표) |
| 2026-09-16 | [윈도우 푸시 e15f070 검토](./2026-09-16-codex-windows-push.md) | Codex | 7건 보고, 별도 미커밋 정정과 구분 |
| 2026-09-14 | 홈·투자 대시보드 구현 후 | Grok | [기록](./2026-09-14-grok-dashboards.md). Codex P1 중 타입·이체·잔액·트랜잭션·체결·dev 바인딩 반영. P2 미반영 |
| 2026-09-14 | 문서·현재 작업 트리 종합 ([보고서](./2026-09-14-codex.md)) | Codex | P1 일부 반영(홈·투자 세션). P2·수집 시간대 미반영 |
| 2026-09-13 | feat/financial-profile 작업 트리 + 현황·기획 종합 | Claude (Cowork) | 1~4 반영 (`feat/quote-targets`). 5~14 미반영 |
| 2026-09-02 | feat/first-run 머지 후 dev | Cursor (Grok) | 1–6, 8–10, 12 반영. 7·11 보류, 13 크롤러 예정 |
| 2026-09-02 | 스캐폴딩 전 폴더 | Cursor (검토: Claude) | 1–19, 21–23 반영, 20 보류(cheerio 크롤러 예정) |
| 2026-09-15 | 금융 원장 재검토 | Codex | [기록](./2026-09-15-codex-ledger.md). P1 3건 재현, 기존 P2 2건 미해결 |
