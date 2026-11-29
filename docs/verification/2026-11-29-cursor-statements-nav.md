# 2026-11-29 — Cursor (재무제표 내비 정리)
- 환경: 맥, `feat/statements-nav-clean`. web `3210`. Chrome headless.
- 범위: 일반 모드 `/statements` 왼쪽 내비가 전역 `button` 파란 채움으로 전부 파랗던 것.

## 검증됨
| 항목 | 방법 | 결과 |
|---|---|---|
| 일반 다크 내비 | headless 계산 스타일 | 국내 on=`--user`+accent 글자, 해외=`--bg`. 폴더 투명. 기업 on만 강조 |
| 비즈니스 다크 | headless | `.statements-nav` 존재, 페이지 로드 |

## 검증 못 함
- 라이트 모드 스크린샷
- 섹터 편집·공시 펼침 클릭 매트릭스
