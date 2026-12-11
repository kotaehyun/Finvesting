# 2026-12-10 — Cursor (리뷰 12-10 오후 T1~T4, `fix/review-1210-pm`)

- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Docker `finvesting-db`, `pnpm dev:web`(3000)
- 기준: `origin/dev` 9a19ad6에서 브랜치 생성. push·merge 안 함
- 리뷰 원문: `docs/review/2026-12-10-claude-2.md`·`2026-12-09-claude-2.md`가 이 맥에 없음(작업 폴더·Spotlight·git 전체 기록 검색). 사용자 지시문(T1~T4)을 기준으로 반영

## 반영 표

| 항목 | 내용 | 커밋 |
|---|---|---|
| 0 | 리뷰 원문 커밋·README 표 | ❌ 못 함(파일 없음) |
| T1 | `isKsicFinanceIndustry`에서 64992 제외. `dartSegmentNamesFallback`: 64~66(지주 제외)=finance, 64992=holding(공시 보고부문 멤버·라벨에 은행/Bank 있을 때만 이름 저장) | `5228ec4` |
| T2 | `market.realtyPrices`에 `rebAsOf`·`kbAsOf`. 머리말은 부동산원 기준월, KB는 「참고 · KB」 칸에만. 끝월 다르면 「광역 표는 {reb}까지, KB 참고는 {kb}까지」 | `5d53723` |
| T3 | 금융 테마 구성 기업 실측 → 64~66 아닌 회사(카카오·현대차) 발견 → 금융 `segmentKeywords` 은행·보험·증권 | `427976b` |
| T4 | `codeSystemOf`: edgar만 sic, 그 외(null 포함) ksic. 주석에 이유 | `a43d5db` |

## 확인함 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| typecheck | `pnpm typecheck` | 8개 성공 |
| test | `pnpm -r --if-present test` | core 562, interop 18 통과 |
| T1 단위 | core 테스트 | 64992 비금융 지주(부문 Revenue 없음, 은행 부문 없음) → `[]` / 64992 금융지주(은행 부문) → 이름만 / 6411 은행 → 이름만(은행 이름 없어도) |
| T1 실제 공시 | OpenDART `fnlttXbrl` 2025 사업보고서, holding 모드 | 에코프로(00536541) 전지재료사업·기타사업 금액 그대로. KB·신한·하나·우리 → 부문 이름만(금액 null) |
| T1 DB SELECT | 64992 중 금액 전부 null인 segment 행 | 4행: 신한지주·우리금융지주·하나금융지주·KB금융(모두 2025, 금융지주). **비금융 지주 행 없음 → 지울 행 없음**(삭제 SQL 미실행) |
| T2 API | `market.realtyPrices` | asOf 2026-11-01, rebAsOf 2026-10-01, kbAsOf 2026-11-01 |
| T2 화면 | `/realty` 집값 탭 | 머리말 「부동산원 기준 2026-10」, 아래 「광역 표는 2026-10까지, KB 참고는 2026-11까지」, KB 칸 「기준 2026-11」 |
| T3 고치기 전 | worker 임시 스크립트(core `matchThemesForCompany`, 최신 연도 사업부문) | 카카오 63120 「비금융업」⊃「금융」, 현대자동차 30121 「금융」⊃「금융」, KB금융 64992 「증권부문」, 신한지주 64992 「은행 부문」, 하나금융지주 64992 「은행부문」, 우리금융지주 64992 「은행」, 삼성생명 65110 업종 651, DB손해보험 65121 업종 651 |
| T3 고친 뒤 | 같은 스크립트 | KB금융·신한지주·하나금융지주·우리금융지주·삼성생명·DB손해보험(6곳, 모두 KSIC 64~66) |
| T4 | DB `company_overviews.source` | dart 40, edgar 45(null 없음). 코드·주석만 바꿈 |
| 화면 4조합 | 브라우저, 일반·비즈니스 × 라이트·다크(CDP `prefers-color-scheme`) | `/realty` 집값 탭·`/flows` 모두 네 조합 표시·오류 없음. `/flows` 금융 카드에 카카오·현대차 없음 |

## 2026-12-11 추가 (리뷰 12-11 U2·U3)

| 항목 | 방법 | 결과 |
|---|---|---|
| U3 리뷰 원문 | `docs/review/2026-12-09-claude-2.md`·`2026-12-10-claude-2.md`·`2026-12-11-claude.md` 커밋, README 표 3줄 | 0번 「못 함」 해소 |
| U2 수집 대상 | `collectDartCompanyProfile`(보유+`DART_TARGETS`+국내 섹터 조회 목록 → `resolveDartTargets`) 12-10 실행 결과 unmatched 0, 저장된 DART 개황 40곳 = 수집 대상. 맥 DB `company_overviews` source=dart, industry_code 64992 | 5곳: 에코프로·KB금융·신한지주·하나금융지주·우리금융지주. 증권·보험 중심 지주 없음 → 판별식은 그대로, 주석만 추가 |

## 못 함

- 리뷰 원문 두 파일 커밋·README 표 추가(파일 없음). 윈도우에서 받아 다시 넣어야 함
- T1 「금융지주 corp_code 목록을 data 파일로」 방식은 쓰지 않음(XBRL 보고부문 은행/Bank 판별 방식 선택)
- 수집기 재실행 안 함(T1은 저장된 데이터에 영향 없음: 비금융 지주 null 행이 원래 없음)
- `/flows` 급등·시총 기준일이 2026-11-27(시세 수집도 멈춤). 이번 범위 밖
