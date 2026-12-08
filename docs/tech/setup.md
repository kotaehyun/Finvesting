# 개발 환경 설정

맥북과 윈도우를 오가며 작업한다. 코드는 Git으로, DB 데이터는 기본적으로 **주 작업 기기(맥북)에만** 둔다. 양쪽에서 실데이터가 필요해지면 `DATABASE_URL`을 Supabase 등 호스팅 Postgres로 바꾼다.

## 공통 요구사항

- Node 22 (`.nvmrc`) — 맥: `fnm`/`nvm`, 윈도우: `fnm` 또는 nvm-windows
- pnpm 9 — `corepack enable && corepack prepare pnpm@9.15.0 --activate`
- Docker Desktop (Postgres용)
- Ollama (챗봇용) — `ollama pull gemma4:31b && ollama pull nomic-embed-text` (대안: `exaone3.5:7.8b`)
- Git 줄바꿈: `.gitattributes`로 LF 강제. 윈도우는 `git config --global core.autocrlf false` 권장

## 경로


| 기기  | 경로                                  |
| --- | ----------------------------------- |
| 맥북  | `/Users/th/개발/workspace/Finvesting` |
| 윈도우 | `C:\dev_task\workspace\project\self_project\Finvesting` |
| 원격  | `https://github.com/kotaehyun/Finvesting` (작업 기준 `dev`) |


## 첫 실행

```bash
pnpm install
cp .env.example .env            # 저장소 루트. web·worker·db가 이 파일을 읽는다
pnpm db:up                       # Postgres + pgvector
psql postgresql://finvesting:finvesting@localhost:5432/finvesting -f packages/db/seed/000_extensions.sql
pnpm db:generate && pnpm db:migrate
psql postgresql://finvesting:finvesting@localhost:5432/finvesting -f packages/db/seed/001_default_user.sql
pnpm dev:web                     # http://127.0.0.1:3000 (로컬만)
# APP_PASSWORD 가 비어 있으면 로그인 없이 연다. 값을 두면 SESSION_SECRET(32바이트 이상 무작위)으로 서명한 쿠키가 있어야 한다. 비밀번호와 서명 키는 다르다.
# SESSION_SECRET 생성 예: openssl rand -base64 48
# 같은 Wi‑Fi의 폰에서 볼 때만: pnpm --filter @finvesting/web dev:lan  → 0.0.0.0:3000
pnpm dev:worker                  # 또는 pnpm --filter @finvesting/worker run:once 로 1회 수집
```

## 외부 API 키 발급

### FRED (미국 거시지표, `FRED_API_KEY`)

수집 대상: 연방기금금리·CPI·국채 2y/10y·달러지수·실업률·VIX (`apps/worker/src/sources/fred.ts`). 키가 없으면 해당 수집은 `FRED_API_KEY not set`으로 건너뛴다.

1. https://fred.stlouisfed.org/ 접속 → 우측 상단 **My Account** → **Create New Account** (구글 또는 이메일로 가입)
2. 로그인 후 **My Account → API Keys** (주소: https://fredaccount.stlouisfed.org/apikeys)
3. **Request API Key** 클릭 → 용도 설명란에 입력(예: `personal analysis, Finvesting local app`) → 약관 동의 → **Request API Key**
4. 발급된 32자리 소문자·숫자 키를 복사 (발급 키는 같은 API Keys 페이지에서 다시 볼 수 있음)
5. 저장소 루트 `.env`에 한 줄 입력 후 저장. 따옴표·공백 없이 값만:

   ```bash
   FRED_API_KEY=여기에_발급받은_키
   ```

6. 확인: `pnpm --filter @finvesting/worker run:once` 실행 시 `fred` 줄이 `skipped`가 아니어야 함. 실패 시 로그의 HTTP 상태를 확인한다.

규칙: 키는 `.env`에만 두고 커밋하지 않는다. 다른 사람과 공유하는 앱이면 사용자마다 자기 키를 쓴다 (FRED 공식 문서 권장).

출처: [FRED API Key 문서](https://fred.stlouisfed.org/docs/api/api_key.html)

### ECOS (한국은행 거시지표, `ECOS_API_KEY`)

수집 대상: 원/달러·기준금리·CPI·국고채·가계대출 등 (`apps/worker/src/sources/ecos.ts`). 키가 없으면 skip.

1. https://ecos.bok.or.kr/api/ 접속
2. **OPEN API 인증키 신청** (본인인증·성명·전화번호·이메일 등 사이트 안내에 따름)
3. 발급된 키를 루트 `.env`에 넣는다.

   ```bash
   ECOS_API_KEY=여기에_발급받은_키
   ```

4. 확인: `pnpm --filter @finvesting/worker run:once` 에서 `ecos` 줄이 `skipped`가 아니어야 함.

출처: [한국은행 Open API](https://ecos.bok.or.kr/api/)

### DART / OpenDART (한국 재무·공시, `DART_API_KEY`)

수집 대상: 국내 재무제표·감사의견·기업개황 등 (`apps/worker/src/sources/dart.ts`, `company-profile.ts`). 키가 없으면 skip.

1. https://opendart.fss.or.kr/ 접속 → **인증키 신청/관리 → 인증키 신청**  
   (바로가기: https://opendart.fss.or.kr/uss/umt/EgovMberInsertView.do )
2. 이용약관·개인정보 동의 후 개인/기업 구분·이메일·비밀번호·사용환경·용도를 적어 등록
3. 발급 키는 **인증키 관리**에서 다시 볼 수 있다
4. 루트 `.env`에 넣는다. 값에 `#`가 있으면 따옴표로 감싼다 (dotenv가 키를 자르지 않게).

   ```bash
   DART_API_KEY=여기에_발급받은_키
   ```

5. (선택) 보유·관심 밖 종목은 `DART_TARGETS`에 종목코드 또는 `종목코드:corp_code:이름`
6. 확인: `run:once`에서 `dart`가 skip이 아니어야 함

출처: [OpenDART](https://opendart.fss.or.kr/)

### NAVER 뉴스 검색 (`NAVER_CLIENT_ID` · `NAVER_CLIENT_SECRET`)

수집 대상: 국내 종목 관련 뉴스 제목·링크·요약 (`apps/worker/src/sources/naver-news.ts`, ADR 0057). 본문은 저장하지 않는다. 키가 없으면 skip. 호출은 **NAVER API HUB** 게이트웨이(`naverapihub.apigw.ntruss.com`)다.

1. https://console.ncloud.com 로그인 (네이버클라우드)
2. **Services → Application Services → NAVER API HUB → Subscription** 에서 서비스 이용 신청·약관 동의
3. **Application → Application 등록** → 검색(뉴스) API를 포함해 등록
4. 해당 Application의 **인증 정보**에서 Client ID·Client Secret을 복사
5. 루트 `.env`:

   ```bash
   NAVER_CLIENT_ID=여기에_Client_ID
   NAVER_CLIENT_SECRET=여기에_Client_Secret
   ```

6. 콘솔에 표시된 호출 한도·무료 기간을 확인한다 (한도는 공지·콘솔이 기준이다)
7. 확인: `run:once`에서 `naver`/`naver-news`가 skip이 아니어야 함

참고: [뉴스 검색 API 문서](https://developers.naver.com/docs/serviceapi/search/news/news.md) (요청 형식). 새 키 발급 창구는 네이버클라우드 API HUB다.

### SEC EDGAR (`SEC_USER_AGENT`)

수집 대상: 미국 10-K/10-Q·기업개황 (`apps/worker/src/sources/edgar.ts`, `company-profile.ts`). **API 키는 없다.** SEC 정책상 요청 헤더 `User-Agent`에 앱 이름과 연락 이메일이 있어야 한다. 없으면 skip. 요청은 초당 10회를 넘기지 않는다.

1. 쓸 앱 이름과 받을 수 있는 이메일을 정한다
2. 루트 `.env`에 한 줄 (따옴표 권장):

   ```bash
   SEC_USER_AGENT="Finvesting your@email.example"
   ```

3. (선택) `EDGAR_TARGETS`에 티커 또는 `티커:CIK`
4. 확인: `run:once`에서 `edgar`가 skip이 아니어야 함. `Undeclared Automated Tool`이면 User-Agent 형식을 다시 본다

출처: [Accessing EDGAR Data](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data), [Webmaster FAQ](https://www.sec.gov/about/webmaster-frequently-asked-questions)

## worker 컨테이너

로컬 개발은 `pnpm dev:worker`다. 이미지로 띄울 때만 아래를 쓴다. DB는 compose 서비스 이름 `db`로 붙고, 기동 즉시 수집은 꺼 둔다(`WORKER_RUN_ON_START=false`). `.env`는 이미지에 넣지 않는다.

```bash
docker compose build worker
docker compose up -d worker
```

## 모바일

- 루트 `.env`의 `EXPO_PUBLIC_API_URL=http://<맥북 IP>:3000` (`apps/mobile/app.config.ts`가 루트 .env를 읽음. 실기기에서는 localhost가 폰 자신이므로 반드시 맥북 IP)
- `pnpm dev:mobile` → Expo Go로 QR 스캔 (같은 Wi‑Fi)



## 윈도우에서 처음 받기
```powershell
git config --global core.autocrlf false
git clone https://github.com/kotaehyun/Finvesting.git D:\workspace\Finvesting
cd D:\workspace\Finvesting
corepack enable; corepack prepare pnpm@9.15.0 --activate
pnpm install
copy .env.example .env
pnpm db:up
Get-Content packages\db\seed\000_extensions.sql | docker exec -i finvesting-db psql -U finvesting -d finvesting
pnpm db:generate
pnpm db:migrate
Get-Content packages\db\seed\001_default_user.sql | docker exec -i finvesting-db psql -U finvesting -d finvesting
# (선택) 프로필 및 패널 샘플 데이터 시딩
docker cp packages/db/seed/002_sample_profile.sql finvesting-db:/tmp/002_sample_profile.sql
docker exec finvesting-db psql -U finvesting -d finvesting -f /tmp/002_sample_profile.sql
# (선택) 회계전표 인격별 예시 거래·비용매핑 — 데모 사용자 전용. 실제 사용자 데이터는 바꾸지 않음
# (사용자 …00d1 'demo'와 데모 계좌에만 INSERT … ON CONFLICT DO NOTHING. 보려면 DEFAULT_USER_ID=00000000-0000-0000-0000-0000000000d1)
docker cp packages/db/seed/004_accounting_role_examples.sql finvesting-db:/tmp/004_accounting_role_examples.sql
docker exec finvesting-db psql -U finvesting -d finvesting -f /tmp/004_accounting_role_examples.sql
pnpm dev:web
```
> 호스트 `localhost:5432`가 컨테이너와 다른 인스턴스일 수 있다. 앱이 보는 DB에 시드하려면 `psql "$DATABASE_URL" -f packages/db/seed/004_accounting_role_examples.sql` 또는 node로 SQL을 실행한다.
DB 데이터는 맥북과 공유되지 않으므로 윈도우는 빈 DB로 시작한다.

## 전체 명령어 레퍼런스
개발 서버, 워커, DB, 테스트 등 전체 명령어와 세부 옵션은 **[commands.md](./commands.md)** 참조.

## 브랜치·기기 이동
브랜치 전략과 맥/윈도우별 git 명령, 기기 옮길 때 체크리스트는 [git-workflow.md](./git-workflow.md).

## 윈도우 주의

- 한글 경로는 피하는 것이 안전 (`D:\workspace\Finvesting` 등)
- PowerShell에서 `psql`이 없으면 `<` 리다이렉션 대신 파이프라인 사용:  
  `Get-Content packages\db\seed\000_extensions.sql | docker exec -i finvesting-db psql -U finvesting -d finvesting`
- `pipe/dockerDesktopLinuxEngine` 에러 발생 시 Docker Desktop 앱이 켜져 있는지 및 트레이 아이콘이 초록색(실행 중)인지 확인 후 재시도

