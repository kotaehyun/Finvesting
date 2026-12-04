# 0077. 비용계정 매핑 CRUD·AI 예시

- 상태: 채택
- 날짜: 2026-12-04
- 브랜치: `feat/expense-account-map`

## 배경
회계전표 지출 분개는 `resolveExpenseAccountCode` 하드코드만 썼다. 사업장(인격)마다 판관비 항목이 다르고, 사용자가 키워드→비용계정 매핑을 고칠 수 있어야 한다. 비즈니스는 전문용어, 일반은 같은 API를 쉬운 말로(패널은 기본 닫힘) CRUD한다.

이 기능은 새 테이블·법인 인격을 쓰므로 ERP 후속에 가깝다. ADR 0050 ERP 보류에 대해 **2026-12-04 사용자 지시로 비용계정 매핑만 재개**했다. 그 밖 ERP 원장·EDI는 보류.

## 결정
1. 테이블 `expense_account_maps`(userId, businessRole personal|business|corporation, matchKey, accountCode, accountName, sort, source seed|user|ai).
2. 분개 시 유저 맵 우선, 없으면 코드표 기반 fallback(`resolveExpenseAccountCode`).
3. 계정과목표는 `packages/core/data/accounting/chart-douzone.json`(source·checkedAt·verifiedBy). 판관비 코드는 더존 Smart A 확인 전 기존 값 유지.
4. 인격별 시드는 txn_category·적요 키를 채움. personal=가계(구독→통신비), business/corporation=사업(구독·클라우드→지급수수료). 법인 「접대」는 더존 확인 전 복리후생비. AI는 예시 JSON만·20초 제한·「추가」로 저장. 로컬 예시 거래는 `packages/db/seed/004_accounting_role_examples.sql`.
5. UI는 `/accounting` 패널(기본 닫힘). 일반 「더 보기」에는 넣지 않음(ADR 0074).
6. 손익·현금흐름 커스텀·투자 차트 도구는 후속 단계.

## 결과
- API `expenseMap.*`, core `chart-of-accounts`·`expense-account-map`, 마이그레이션 `0010_expense_account_maps`.
- 금액·절세 조언은 AI에 넣지 않음(ADR 0040).
