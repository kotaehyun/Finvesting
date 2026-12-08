# 0079. 챗 컨텍스트를 질문별로 고른다

- 상태: 채택
- 날짜: 2026-12-08
- 브랜치: `feat/chat-speed`

## 배경
`gemma4:31b` + think 끔 후에도 `chat.ask`가 63~84초였다. 측정(`CHAT_TIMING=1`)에서 컨텍스트 조립은 20~50ms이고, 시간은 거의 전부 Ollama 입력 처리·생성에 쓰였다. 원인은 질문과 무관한 뉴스·오피니언·거시·재무제표·펀더멘털을 매번 넣는 것이었다.

## 결정
1. `packages/core` `chatContextNeeds(question)`로 블록 on/off를 정한다. 순자산·연말정산·뉴스·투자판단처럼 흔한 질문은 필요한 블록만.
2. 뉴스 관련 8→5건, 오피니언 8→4건, 펀더멘털·재무제표는 말이 있을 때만·종목 2개까지. 요약 미리보기 160→120자.
3. Ollama `num_predict` 기본 512(`CHAT_MAX_TOKENS`). 장문 답을 막는다.
4. `CHAT_TIMING=1`이면 `chat.ask` 응답에 contextMs·chatMs·contextChars·needs·ollama 토큰 통계를 붙인다(기본 끔).

## 결과
- 같은 4문항: 5.2·12.9·21.3·3.4초(이전 64·77·88·75초). 정직성·삼성전자 뉴스 요약 유지.
