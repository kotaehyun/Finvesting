# 2026-12-08 — Cursor (오후 재검토 Q·G, `fix/review-1208-pm`)

- 환경: 맥 Apple M4 Max 48GB. Next `127.0.0.1:3000`. Docker `finvesting-db`. 브랜치 `fix/review-1208-pm`
- 범위: Claude 오후 재검토 Q1·Q2·G1~G6. 데모 사용자(`…d1`)로 G2

## 확인함 (실제 실행)

| 항목 | 방법 | 결과 |
|---|---|---|
| typecheck | `pnpm typecheck` | 8패키지 통과 |
| core 테스트 | `pnpm --filter @finvesting/core test` | 103파일 524통과 (`listCompletedMonths`, 비상금 empty, 이름 불일치) |
| interop 테스트 | `pnpm --filter @finvesting/interop test` | 18통과 |
| G1·G2 API | 데모 사용자 `goals.overview` (`DEFAULT_USER_ID=…d1`, month=2026-12) | `paceMonthsLabel`=9·10·11. 전세 pace 30만·167개월, 신용 20만·40개월(합계 pace 50만·116개월과 다름) |
| `/goals` 4조합 | 일반·비즈 × 라이트·다크 | 「저축 월평균」·이자 안내·데모 대출 2행·프로필 목표 문구(데모 프로필 없음→empty) |
| `/accounting` 4조합 | 패널 열기, 이름 불일치 행(813/통신비) | 「이름 다름 · 저장 통신비 / 코드표 기업업무추진비」 표시 |

## 못 함

- Q1 UPDATE SQL 실행(사용자 지시: 실행하지 않음)
- 기본 사용자(`…0001`)에 대출 2개 있는 화면(데모 사용자로 확인)
- 외화 대출「환율 없음」실제 행(코드·단위 테스트 경로만)
- 스크린샷 보관

## 2026-12-10 재확인 (최신 dev를 합친 뒤, `1b440e7`)

| 항목 | 방법 | 결과 |
|---|---|---|
| 합치기 | `git merge dev` | 충돌은 `docs/tech/ui.md`·`docs/progress/README.md`뿐. 양쪽 내용 모두 살림 |
| typecheck | `pnpm typecheck` | 8개 성공 |
| test | `pnpm -r --if-present test` | core 551·interop 18 통과 |
| `/goals` | 일반·라이트, 일반·다크, 비즈니스·다크 화면 / 비즈니스 DOM | 「저축 월평균」·비상금 카드 표시, 오류 없음. 기본 사용자(…0001)는 대출 계좌 없음 → 「등록된 대출 계좌가 없습니다」 |
| `/accounting` | 비즈니스·라이트, 비용계정 매핑 패널 | 패널 열림, 오류 없음. 맥 데이터엔 이름 다른 행이 없어 「이름 다름」 경고는 안 나옴(12-08 데모 데이터로 확인한 것 유지) |
