# 0082. 「돈의 흐름」테마는 사용자가 대표·수급에 추가할 수 있다

- 상태: 채택
- 날짜: 2026-12-08
- 브랜치: `feat/flows-ui-polish`

## 배경
기본 테마(업종 대표·테마·수급) 외에, 내가 보고 싶은 키워드 묶음을 같은 화면에 넣고 싶다. 종목 고르기·순위 나열이 아니다.

## 결정
- 테이블 `user_flow_themes`(userId, themeGroup leaders|crowded, label, newsKeywords, segmentKeywords, ksicPrefixes).
- 기본 JSON 테마와 병합해 매칭·노출·기사 집계. 내 테마만 삭제 가능.
- KSIC는 확인한 코드만 넣고, 없으면 키워드만. 금지 문구(추천·유망·매수·매도·목표가) 라벨·키워드 거부. 「급등」「대표」는 집 화면 계산 칸 라벨로 허용(ADR 0081 2026-12-09).
- 테마 JSON에 종목 이름을 직접 넣지 않는다. 구성 기업은 업종 코드·사업부문 매칭으로만.
- **내가 고른 대표(myPicks)**: 테이블 `user_flow_theme_picks`(userId, themeId, symbol). `themeId`는 기본 JSON 테마 id 또는 `user_flow_themes.id`. 심볼은 `instruments`에 있는 것만. API `flows.addPick` / `flows.removePick`.
- API `flows.addTheme` / `flows.removeTheme`. 플래그 off면 거부.

## 결과
`packages/db` 0012·0013, `flows` CRUD·픽, `/flows` 그룹별 추가 폼·내가 고른 대표.
