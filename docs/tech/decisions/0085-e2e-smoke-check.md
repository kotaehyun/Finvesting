# 0085. 머지 전 검사는 typecheck·단위 테스트·Playwright 스모크

- 상태: 채택
- 날짜: 2026-12-14

## 배경
화면 링크는 주소를 직접 열면 되고 클릭하면 다른 경우가 있었다. 타입체크와 core·interop 테스트만으로는 그 흐름이 확인되지 않는다.

## 결정
- `apps/web/e2e`에 Playwright 스모크를 둔다. 관심 링크 클릭, 모드 전환 뒤 홈·`/flows`·`/realty`, 일반 모드 이모지, 비즈니스 `/flows` 고른 대표 추가·삭제.
- 루트 `pnpm e2e`가 스모크를 돌린다. `pnpm check`는 typecheck, core·interop test, e2e를 이 순서로 실행한다.
- 스모크는 로컬 웹 `127.0.0.1:3000`과 DB를 쓴다. 서버가 없으면 웹을 띄운다.

## 결과
`package.json`, `apps/web/e2e`, `docs/tech/commands.md`.
