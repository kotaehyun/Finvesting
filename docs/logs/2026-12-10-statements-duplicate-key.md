# 2026-12-10 — `/statements` 배당 카드 React key 중복

## 증상
콘솔: `Encountered two children with the same key, 주식배당수익률(%)-` (`statements-view.tsx` 배당 카드).

## 원인
OpenDART `alotMatter` 응답에 주식종류(`stock_knd`) 없이 같은 항목이 「값 있는 행 + 전부 빈 행」으로 두 번 오는 회사가 있다(맥 DB: 삼성생명 032830 — 현금배당수익률·주당 현금배당금; 042700·105560·204320·326030 — 빈 행끼리 중복). key가 `항목명-주식종류`라 겹침.

## 해결
- core `dedupeDividendRows`: 같은 항목명·주식종류에 값 있는 행이 있으면 빈 행을 빼고, 완전히 같은 행은 하나만. 값이 다른 행은 둘 다 둔다. `parseDartDividends`(수집)와 API `statements.ts`(이미 저장된 행)에서 적용.
- 배당·주주·사업부문 카드 key에 순번도 붙임(`${i}-…`).
