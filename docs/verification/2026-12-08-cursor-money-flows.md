# 2026-12-08 — Cursor 「돈의 흐름」1차 (ADR 0081)

- 환경: 윈도우 10, Node v24.17.0, pnpm 9.15.0, Docker Postgres, 브라우저 MCP `http://127.0.0.1:3000`
- 범위: `feat/money-flows` (base `530a5d1`) — 테마 JSON·core·API·`/flows`·챗·플래그
- 데이터: 최근 4주 테마 키워드 기사 수 0(11-09 기사는 기간 목록에는 있으나 4주 버킷 밖). 구성 기업 0행(업종 코드 매칭 없음)

## 확인함 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| Z1 SELECT 옛 비용 매핑 | `docs/tech/commands.md` §4 SELECT만 | **0행**. UPDATE 안 함 |
| migrate | `pnpm db:migrate` | 0010·0011 적용됨 |
| typecheck | `pnpm typecheck` | 8패키지 통과 |
| core·interop 테스트 | `pnpm --filter @finvesting/core test` · interop test | core 104파일 531 · interop 5파일 18 |
| 일반×라이트 `/flows` | 브라우저 | 테마 카드 3·문장·면책·더 보기 메뉴에「돈의 흐름」 |
| 일반×다크 `/flows` | `prefers-color-scheme: dark` | 다크 배경·카드 동일 구조 |
| 비즈×다크 `/flows` | 쿠키 `business` | DataTable·CSV·구성 기업·기사·오피니언·시장 메뉴「돈의 흐름」 |
| 비즈×라이트 `/flows` | light 에뮬 | body `rgb(246,247,249)` · 표 동일 |
| `FEATURE_MONEY_FLOWS=off` API | tRPC `flows.overview` | `{"status":"disabled"}` |
| 플래그 off 메뉴 | 서버 env off 후 홈·투자 | 비즈 시장·일반 더 보기에서「돈의 흐름」링크 없음 |
| 플래그 off 화면 | `/flows` 직접 | 「이 기능은 꺼져 있습니다」 |

## 정적 검토
| 항목 | 판단 |
|---|---|
| ADR 0081·decisions README | 번호 비어 있음 확인 후 0081 사용 |
| KSIC prefixes | 261·281/283/351·411/412 — note에 출처·2026-12-08. `verifiedBy`는 assertDefaults 때문에 `"미검증"` |
| 챗 `needs.flows`·프롬프트 한 줄 | 코드·`chat-context-needs` 테스트 |
| 금지 문구 | `flowsCopyHasBannedPhrase` 테스트(면책의「추천」제외) |

## 못 함
- 챗에 테마 질문 넣어 `flows` 컨텍스트 삽입·미삽입을 LLM 응답으로 실측(플래그 on/off)
- 구성 기업·기간 등락이 채워진 DB 상태
- push·`dev` 머지(사용자 지시 대기)
- 커밋(사용자 요청 대기)
