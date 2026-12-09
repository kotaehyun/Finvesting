# 0082. 「돈의 흐름」테마는 사용자가 대표·수급에 추가할 수 있다

- 상태: 채택
- 날짜: 2026-12-08
- 브랜치: `feat/flows-ui-polish`

## 배경
기본 테마(업종 대표·테마·수급) 외에, 내가 보고 싶은 키워드 묶음을 같은 화면에 넣고 싶다. 종목 고르기·순위 나열이 아니다.

## 결정
- 테이블 `user_flow_themes`(userId, themeGroup leaders|crowded, label, newsKeywords, segmentKeywords, ksicPrefixes).
- 기본 JSON 테마와 병합해 매칭·노출·기사 집계. 내 테마만 삭제 가능.
- KSIC는 확인한 코드만 넣고, 없으면 키워드만. 금지 문구(추천·유망·급등 등) 라벨·키워드 거부.
- 테마에 종목 이름을 직접 넣지 않는다. 구성 기업은 업종 코드·사업부문 매칭으로만.
- API `flows.addTheme` / `flows.removeTheme`. 플래그 off면 거부.

## 결과
`packages/db` 0012, `flows` CRUD, `/flows` 그룹별 추가 폼.
