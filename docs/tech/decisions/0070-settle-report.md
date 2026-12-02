# 0070. 결산 화면은 `/settle` 한 장에 월·연과 세전 흐름을 둔다

- 상태: 채택
- 날짜: 2026-11-30

## 배경
뱅크샐러드·Monarch식 월간 결산과, 세전 급여부터 그리는 현금흐름이 필요하다. 계산 재료(`summarizeCashflow`·`resolvePay`·이상지출)는 이미 있다.

## 결정
- 일반 「거래 흐름」·비즈니스 「장부」 메뉴에 **결산** → `/settle`.
- N1(요약·전월·분류·이상지출·순자산·다가오는 것)과 N2(세전 흐름)를 **한 화면**.
- 순수 계산은 `packages/core/src/settle-report.ts`. 원장·프로필만. 외부 평균 비교 금지.
- 차트 라이브러리 없이 SVG. 흐름 링크 곡선은 데이터 함수 이후에 보강.

## 결과
`settle.report` tRPC, `/settle` 페이지. core `buildSettleSummary`·`buildGrossFlowLinks`·`aggregateSettleYear` 구현됨.

## 후속 (2026-12-02 R3)
- 흐름에 `other_income`·`unrecorded_pay` 노드. 고정비에서 `income_tax`·`health_insurance` 제외(왼쪽 원천과 중복).
- 연간은 12달 급여(명세 우선, 없으면 프로필)×원장 합. 급여 근거 없으면 `unavailable`.
- `status: "todo"` 제거. 개발용 화면 문구 삭제.
