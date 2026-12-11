# 2026-12-10 — hydration 경고 `data-cursor-ref` (자동화 브라우저)

## 증상
Next 개발 오버레이: `A tree hydrated but some attributes of the server rendered HTML didn't match…`. diff에 `- data-cursor-ref="e24"` 한 줄만 있음(`statements-view.tsx` 「불러오는 중…」).

## 원인
Cursor 브라우저 자동화가 화면 요소에 `data-cursor-ref`를 붙임. React hydrate 전에 붙어 서버 HTML과 달라짐. 앱 코드 문제 아님.

## 해결
코드 수정 없음. 해당 탭 새로고침 또는 일반 브라우저로 확인. diff가 `data-cursor-ref`뿐이면 무시한다.
