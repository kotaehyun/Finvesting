# 2026-12-10 — `/statements` 배당 카드 React key 중복

## 증상
콘솔: `Encountered two children with the same key, 주식배당수익률(%)-` (`statements-view.tsx` 배당 카드).

## 원인
OpenDART `alotMatter` 응답에 같은 항목명·같은 주식 종류 행이 두 번 오는 회사가 있다(맥 DB: 삼성생명 032830 2023·2024 — 주식배당수익률·현금배당수익률·주당 현금배당금 등). key가 `항목명-주식종류`라 겹침.

## 해결
배당·주주·사업부문 카드 key에 순번을 붙임(`${i}-…`). 공시 원본 행은 그대로 보여 준다(합치거나 지우지 않음).
