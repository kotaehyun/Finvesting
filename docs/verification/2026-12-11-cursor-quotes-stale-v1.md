# 2026-12-11 — Cursor (fix/quotes-stale-v1, 리뷰 12-11-2 V1·V2·V4)
- 환경: 맥북, Docker `finvesting-db`, Next 15 dev(webpack, 작업 트리), worker `tsx` 상시 실행 중(이 세션에서 띄움)
- 범위: 종목별 시세 멈춤 판정, `/flows` 급등 시작·끝 시세 조건(12-09-2 S1), 정비 스크립트 2개, launchd 안내
- 브랜치: dev `82298e1`에서 생성. 코드 커밋 `5379f69`

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| core `quote-freshness` | vitest 13개 | 통과. 업비트 BTC 12-11 + Yahoo 2종목 11-26·11-27 → staleCount 2, oldest 11-26(업비트만 최신·Yahoo 멈춤 재현). lastDate 없는 종목 제외. 시작·끝 5평일 경계 |
| typecheck | `pnpm typecheck` | 8/8 성공 |
| test | `pnpm --filter @finvesting/core test`, interop | core 576, interop 18 통과 |
| `.KS`·`.KQ` 중복 식별자 | 5종목(000660·035720·128940·271560·373220) DB 값과 `.KS` 일봉 비교 | 불일치 없음. `.KQ` 일봉은 종가 null → 스크립트는 `.KS`만 사용 |
| `fix-asia-quote-dates.ts` | 맥 DB dry-run만 | 후보 47건, 모두 이미 정정돼 Yahoo 값과 같음. `APPLY=1` 실행 안 함 |
| `backfill-yahoo-history.ts` | 맥 DB dry-run 뒤 `APPLY=1` | `{"identifiers":101,"bars":4968,"failed":0}`. INSERT … DO NOTHING만(삭제·덮어쓰기 없음). 11월 KRX 시세일이 5일뿐이라 1개월 급등이 전부 「시세 부족」이 되는 것을 막으려고 실행 |
| `/flows` 화면 | 브라우저, 일반·비즈니스 × 라이트·다크 | 4조합 모두 「시세 기준 2026-12-11」, 급등 1개월 순위 표시(예: HL만도 +16.9%), 경고 없음. 지금은 구성 기업 32곳 모두 시작·끝 시세가 있어 「시세 부족」은 0곳(화면에 안 뜸) |
| 홈 화면 | 같은 4조합 | 「보유 시세 2026-12-11」, 경고 없음(보유는 업비트 BTC 1종목) |
| 문서 | `docs/tech/commands.md` 2.3 | 정비 스크립트 사용법·대상 SELECT, launchd plist·로그·끄는 법 |

## 검증 못 함 / 다음 AI에게
- **「시세가 멈춘 종목 N개」·「시세 부족 N곳」이 화면에 뜨는 모습은 못 봄.** 실제 데이터가 모두 최신이고, DB 복사본을 띄우려면 `.env` 접속 정보가 필요해 하지 않음. 판정은 core 테스트로만 확인
- `fix-asia-quote-dates.ts` `APPLY=1`: 사용자 실행(윈도우 DB 포함)
- launchd 설치·동작: 안 함(사용자 결정)
- 17:20 KST 무렵 Docker Desktop이 꺼져 worker 수집이 DB 연결 실패·ECONNRESET으로 실패. Docker 재시작 뒤 다음 수집부터 정상(`docs/logs/2026-12-11-quotes-stale.md`)
