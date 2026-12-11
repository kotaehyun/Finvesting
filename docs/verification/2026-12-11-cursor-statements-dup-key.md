# 2026-12-11 — Cursor (fix/statements-dup-key 화면 확인)
- 환경: 맥북, Docker `finvesting-db`, Next 15 dev(webpack)
- 범위: `/statements` DART 배당 빈 행·중복 행 제거(`06b3478`) 뒤 중복 key 경고가 사라졌는지

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| `/statements` 비즈니스 라이트 | 카카오(기본)·삼성전자 선택, 페이지 시작 시 `console.error` 수집 | key 경고 0건, 배당 표 표시 |
| 비즈니스 다크 | 같은 방법 | 0건. 삼성전자 배당 13행, 같은 항목 반복 없음 |
| 일반 라이트·다크 | 일반으로 바꾼 뒤 `/statements` 다시 열고 삼성전자 | 0건, 배당 표 같음 |

## 메모
- 확인 중 Next 「1 Issue」(`Cannot read properties of undefined (reading 'filter')`, 스택 `<anonymous>`)가 한 번 떴는데, 검증용 CDP 스크립트가 낸 것. 새로고침 뒤 재현 안 됨(앱 코드 아님)

## 검증 못 함
- 없음
