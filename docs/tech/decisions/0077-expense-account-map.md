# 0077. 비용계정 매핑 CRUD·AI 예시

- 상태: 채택
- 날짜: 2026-12-04
- 브랜치: `feat/expense-account-map`

## 배경
회계전표 지출 분개는 `resolveExpenseAccountCode` 하드코드만 썼다. 사업장(인격)마다 판관비 항목이 다르고, 사용자가 키워드→비용계정 매핑을 고칠 수 있어야 한다. 비즈니스는 전문용어, 일반은 같은 API를 쉬운 말로(패널은 기본 닫힘) CRUD한다.

이 기능은 새 테이블·법인 인격을 쓰므로 ERP 후속에 가깝다. ADR 0050 ERP 보류에 대해 **2026-12-04 사용자 지시로 비용계정 매핑만 재개**했다. 그 밖 ERP 원장·EDI는 보류.

## 결정
1. 테이블 `expense_account_maps`(userId, businessRole personal|business|corporation, matchKey, accountCode, accountName, sort, source seed|user|ai).
2. 분개 시 유저 맵 우선, 없으면 코드표 기반 fallback(`resolveExpenseAccountCode`). 맵 매칭 순서는 적요 → 가맹점 → 분류 → 한글 분류(구체적인 것부터, 2026-12-06 리뷰 W4).
3. 계정과목표는 `packages/core/data/accounting/chart-douzone.json`(source·checkedAt·verifiedBy). 판관비 코드는 더존 Smart A 확인 전 기존 값 유지. `verifiedBy`가 비어 있으면 더존·위하고·세무사랑 내보내기 버튼 위에 "계정 코드가 아직 확인되지 않았습니다" 경고(막지는 않음, 엑셀은 경고 없음).
4. 인격별 시드(2026-12-06 리뷰 W2로 정리): personal은 빈 시드(가계 지출은 하드코드 fallback). business/corporation은 구독·클라우드→지급수수료 등 사업 키만. 「기타」 키는 어느 인격에도 없다. 개인사업 식비·외식 없음. 법인 「접대」는 접대비 코드를 더존으로 확인하기 전까지 매핑하지 않는다(fallback). AI는 예시 JSON만·20초 제한·「추가」로 저장. 예시 거래는 `packages/db/seed/004_accounting_role_examples.sql` — **데모 사용자(…00d1) 전용**, 실제 사용자 데이터는 바꾸지 않음.
5. UI는 `/accounting` 패널(기본 닫힘). 일반 「더 보기」에는 넣지 않음(ADR 0074).
6. 손익·현금흐름 커스텀·투자 차트 도구는 후속 단계.

## 결과
- API `expenseMap.*`, core `chart-of-accounts`·`expense-account-map`, 마이그레이션 `0010_expense_account_maps`.
- 금액·절세 조언은 AI에 넣지 않음(ADR 0040).

## 변경 (2026-12-07)
- 사용자에게 더존 「계정과목및적요등록」 파일이 없어 사용자 지시로 **전산회계 교재 표준 3자리 코드**를 쓴다. 출처는 한국세무사회 「2022 KcLep 활용 NCS 교육교재 — 회계」 PDF, 판관비 813은 더존 Amaranth10 법인조정연동 설명서(81300 접대비)와도 일치.
- 고친 코드: 통신비 813→814, 수도광열비 814→815, 세금과공과 815→817, 지급임차료 816→819, 보험료 819→821, 지급수수료 824→831, 도서인쇄비 831→826, 이자비용 931→951, 단기매매증권처분손실 960→958, 잡손실 990→980, 이자수익 903→901, 배당금수익 904→903. 813=기업업무추진비(구 접대비) 추가.
- 결정 4의 「접대 매핑 안 함」은 풀었다. business·corporation 「접대」→813.
- `verifiedBy`가 채워져 결정 3의 경고 대신 「전산회계 표준 계정코드, 회사 코드표가 우선」 안내를 띄운다. 회사가 계정을 바꾼 경우는 사용자가 비용계정 매핑에서 고친다.
