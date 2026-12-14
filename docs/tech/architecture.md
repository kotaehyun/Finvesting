# 아키텍처

> 🇺🇸 English: [architecture.en.md](./architecture.en.md)

## 기술 스택
| 영역 | 선택 | 이유 |
|---|---|---|
| 언어 | TypeScript 전체 | 웹·모바일·worker·도메인 로직 코드 공유, 하나만 배우면 됨 |
| 모노레포 | Turborepo + pnpm workspaces | 앱·패키지 간 의존성 관리 |
| 웹 | Next.js 15 (App Router) | 대시보드 + API 라우트 겸용 |
| 모바일 | Expo (React Native) | 웹과 tRPC 클라이언트·타입 공유 |
| API | tRPC v11 | 서버-클라이언트 타입 안전, 별도 스키마 파일 없음 |
| DB | PostgreSQL 16 + pgvector (Docker) | 금융 데이터 관계형, 임베딩 검색, 서비스화 시 그대로 이전 |
| ORM | Drizzle | 타입 안전 스키마, 마이그레이션 |
| 수집 | node-cron + rss-parser + cheerio (+ Playwright 필요 시) | |
| AI | Ollama(로컬) → vLLM/클라우드 교체 가능한 프로바이더 인터페이스 | 하드웨어 계획에 맞춰 교체 |

## 데이터 흐름
```
[외부 소스] RSS · Upbit · ECOS · FRED · Yahoo · DART · EDGAR · World Bank · BIS · (KIS, Naver, 크롤러)
      │  apps/worker (cron)
      ▼
[PostgreSQL] market_news · market_quotes · macro_indicators · economic_events · financial_statements
             accounts · transactions · trades · financial_profiles · savings_plans · insurance_policies
      │  packages/db (Drizzle)
      ▼
[packages/api] tRPC 라우터 ── packages/core(계산) ── packages/ai(LLM)
      │
      ├─ apps/web  (Next.js /api/trpc) ── 브라우저
      └─ apps/mobile (Expo) ── 같은 API를 HTTP로 호출
```

## packages/interop
외부 파일 ↔ 내부 모델 변환(통장·카드·증권 가져오기, 더존·위하고·세무사랑·세무사 전달용 내보내기). `core`처럼 순수 함수만, DB 접근 없음. 상세 [interop.md](./interop.md).

## 패키지 의존 규칙
- `core`와 `interop`은 DB·네트워크에 의존하지 않는다 (순수 함수). 계산 로직은 `core`, 파일 변환은 `interop`.
- `db`는 `core`를 모른다. 스키마와 연결만.
- `api`가 `db` + `core` + `ai` + `interop`를 조합한다. (파일 파싱·가져오기는 api가 interop 결과를 저장)
- `web`/`mobile`은 `api`의 타입만 import, DB 직접 접근 금지.
- `worker`는 `db` + `core`(수집 대상 매핑) + `ai` 임베딩. `api`를 거치지 않는다.

## 인증
단일 사용자. `DEFAULT_USER_ID`로 고정. `APP_PASSWORD`가 비어 있으면 로그인 없이 연다. 값이 있으면 `SESSION_SECRET`으로 서명한 HMAC 쿠키가 이 사용자와 같을 때만 화면과 tRPC를 연다 (ADR 0056). 비밀번호는 DB에 없고 서명 키와 다르다. 계정은 한 명이다.

## 웹 타입 해석
`apps/web/tsconfig.json`은 `typeRoots`와 `paths`로 `@types/react` 19만 보게 한다. 모노레포의 모바일 Expo(`@types/react` 18)가 Next `styled-jsx`를 통해 섞이면 JSX 컴포넌트 오류가 난다. 타입 단언으로 가리지 않는다.

## 실행 형태
- 로컬: `pnpm dev` (web + worker 동시), Docker Postgres. 머지 전 검사는 `pnpm check`(typecheck, core·interop 테스트, Playwright 스모크). ADR 0085
- 모바일: Expo Go, 같은 Wi‑Fi에서 맥북 IP의 3000 포트 호출. 웹 기본 `pnpm dev:web`은 `127.0.0.1`만 연다. 폰에서 보려면 `pnpm --filter @finvesting/web dev:lan` (`0.0.0.0`). `APP_PASSWORD`가 있으면 모바일 로그인 화면은 없어 API가 거절한다.
- 서비스화 시: web은 Vercel/컨테이너, worker는 컨테이너 1개(`Dockerfile`, `docker compose up worker`), DB는 Supabase/RDS — `DATABASE_URL`만 교체. 호스팅 주소는 아직 없다.
