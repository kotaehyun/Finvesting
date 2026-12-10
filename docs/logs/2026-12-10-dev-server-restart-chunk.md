# 개발 서버 재시작 중 열린 탭: ChunkLoadError · [object Event]

- 날짜: 2026-12-10
- 환경: 맥북, Node v26.7.0, pnpm 9.15.0, Next 15.5.25(webpack, `pnpm dev:web`)
- 어디서: `/realty`를 열어 둔 브라우저 탭
- 증상:
  - `Runtime ChunkLoadError: Loading chunk _app-pages-browser_src_app_realty_geo-map_tsx failed.`(「도면 & 대출 지도」 탭)
  - `Runtime Error: [object Event]`(스택에 앱 코드 없이 Next 개발 도구 `onUnhandledRejection`만)
- 원인: 검증·재현하느라 개발 서버를 껐다 켰다 하는 사이에, 이전 서버에서 받은 페이지가 지연 로딩 조각(`geo-map`)이나 CSS를 요청했다. 서버가 없거나 빌드가 바뀐 순간이라 받지 못했다. 코드 문제가 아니다.
- 확인: 서버를 다시 켠 뒤 같은 조각이 `HTTP 200`. 새로 연 `/realty`에서 지도 탭을 누르면 캔버스가 그려지고 `unhandledrejection` 0건. 열린 페이지를 둔 채 서버만 끄거나 파일을 바꿔 HMR을 일으켜도 재현되지 않았다.
- 해결: 서버가 떠 있는 상태에서 탭을 새로고침(강력 새로고침 `Cmd+Shift+R`).
- 재발 방지: 서버를 재시작한 뒤에는 열어 둔 탭을 새로고침하고 쓴다. 개발 모드에서만 뜨는 오버레이다.
