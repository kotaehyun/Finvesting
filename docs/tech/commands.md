# CLI 및 실행 명령어 레퍼런스 (Commands)

Finvesting 모노레포에서 사용하는 개발, 데이터베이스, 워커, 테스트 및 Git 워크플로우 명령어 모음입니다.

---

## 1. 빠른 참조 표 (Quick Reference)

| 명령 | 설명 | 비고 |
|---|---|---|
| `pnpm dev` | 전체 앱 병렬 실행 (웹 + 워커) | Turborepo (`turbo run dev`) |
| `pnpm dev:web` | 웹 프론트엔드 & API 서버 실행 | `http://127.0.0.1:3000` |
| `pnpm dev:worker` | 데이터 수집 워커 데몬 실행 | 스케줄러(cron) 기반 주기 수집 |
| `pnpm dev:mobile` | 모바일 앱(Expo) 개발 서버 실행 | QR 코드 스캔 |
| `pnpm --filter @finvesting/worker run:once` | 워커 1회 즉시 실행 | 크롤러/수집 즉시 테스트용 |
| `pnpm --filter @finvesting/web dev:lan` | 모바일 실기기 연동용 LAN 웹 실행 | `0.0.0.0:3000` 바인딩 |
| `pnpm db:up` | PostgreSQL + pgvector Docker 컨테이너 시작 | Docker Desktop 필요 |
| `pnpm db:down` | DB Docker 컨테이너 중지 | |
| `pnpm db:generate` | Drizzle 마이그레이션 파일 생성 | 스키마 변경 시 |
| `pnpm db:migrate` | DB 마이그레이션 적용 | |
| `pnpm db:studio` | Drizzle Studio 웹 GUI 실행 | `https://local.drizzle.studio` |
| `pnpm typecheck` | 전체 모노레포 TypeScript 타입 검사 | `turbo run typecheck` |
| `pnpm --filter @finvesting/core test` | Core 패키지 단위 테스트 실행 | Vitest |
| `pnpm --filter @finvesting/interop test` | Interop 패키지 단위 테스트 실행 | Vitest |
| `pnpm e2e` | 웹 스모크(Playwright) | DB와 `http://127.0.0.1:3000` 필요. 서버가 없으면 웹을 띄운다 |
| `pnpm check` | 머지 전 검사 | typecheck + core·interop test + e2e |
| `pnpm build` | 프로덕션 빌드 | |

---

## 2. 세부 카테고리별 명령어

### 2.1 개발 서버 구동

```bash
# 1. 웹 프론트엔드 및 tRPC API 서버
pnpm dev:web

# 2. 데이터 수집 워커 데몬 (주기적 뉴스 및 시세 수집)
pnpm dev:worker

# 3. 전체 모노레포 동시 구동
pnpm dev
```

### 2.2 데이터베이스 관리 및 초기화 (Docker & Seed)

DB 컨테이너를 구동한 후 pgvector 확장 활성화 및 기본 유저 생성을 진행합니다.

#### Windows (PowerShell)
PowerShell에서는 `<` 리다이렉션 대신 `Get-Content |` 파이프 방식을 사용합니다.
```powershell
# 컨테이너 시작
pnpm db:up

# pgvector 확장 기능 활성화
Get-Content packages\db\seed\000_extensions.sql | docker exec -i finvesting-db psql -U finvesting -d finvesting

# 스키마 마이그레이션
pnpm db:generate
pnpm db:migrate

# 기본 사용자 생성
Get-Content packages\db\seed\001_default_user.sql | docker exec -i finvesting-db psql -U finvesting -d finvesting

# 재무 프로필 및 전체 패널 샘플 데이터 시딩 (한글 인코딩 방지를 위해 docker cp 권장)
docker cp packages/db/seed/002_sample_profile.sql finvesting-db:/tmp/002_sample_profile.sql
docker exec finvesting-db psql -U finvesting -d finvesting -f /tmp/002_sample_profile.sql

# (선택) 회계전표 인격(개인·개인사업·법인) 예시 거래·비용매핑
# 데모 사용자 전용. 실제 사용자 데이터는 바꾸지 않음
# (사용자 …00d1 'demo'와 데모 계좌에만 INSERT … ON CONFLICT DO NOTHING. 보려면 DEFAULT_USER_ID=00000000-0000-0000-0000-0000000000d1)
docker cp packages/db/seed/004_accounting_role_examples.sql finvesting-db:/tmp/004_accounting_role_examples.sql
docker exec finvesting-db psql -U finvesting -d finvesting -f /tmp/004_accounting_role_examples.sql

# DB GUI 확인 (선택)
pnpm db:studio
```

#### macOS / Linux (Bash/Zsh)
```bash
# 컨테이너 시작
pnpm db:up

# pgvector 확장 활성화 (psql 직접 연결 또는 docker exec)
psql postgresql://finvesting:finvesting@localhost:5432/finvesting -f packages/db/seed/000_extensions.sql
# (docker exec 대안: docker exec -i finvesting-db psql -U finvesting -d finvesting < packages/db/seed/000_extensions.sql)

# 스키마 마이그레이션
pnpm db:generate && pnpm db:migrate

# 기본 사용자 생성
psql postgresql://finvesting:finvesting@localhost:5432/finvesting -f packages/db/seed/001_default_user.sql
```

### 2.3 데이터 수집 워커 (Worker)

```bash
# 개발 모드 (tsx watch 기반 파일 변경 감지 및 자동 재시작)
pnpm dev:worker

# 1회 즉시 실행 (전체 수집기 1회 동작 후 프로세스 종료)
pnpm --filter @finvesting/worker run:once

# 프로덕션 실행
pnpm --filter @finvesting/worker start
```

#### 시세 데이터 정비 스크립트 (ADR 0083)

둘 다 기본은 dry-run(목록·건수만 출력). `APPLY=1`일 때만 DB를 바꾼다. 삭제는 하지 않는다. 데이터를 바꾸는 실행은 사용자가 한다.

```bash
# 1) 아시아 종목 날짜 정정: 예전 코드가 장중 시세를 뉴욕 날짜(전날)로 저장한 행을 Yahoo 일봉 값으로 UPDATE
#    대상 확인 SELECT (스크립트와 같은 조건)
#    select q.date, ii.external_id, q.close, q.fetched_at from market_quotes q
#      join instrument_identifiers ii on ii.instrument_id=q.instrument_id and ii.provider='yahoo'
#     where q.source='yahoo' and (ii.external_id ~ '\.(KS|KQ|T|HK)$' or ii.external_id in ('^KS11','^KQ11','^N225','^HSI'))
#       and extract(hour from q.fetched_at at time zone 'UTC') < 7
#       and q.date = ((q.fetched_at at time zone 'Asia/Seoul')::date - 1);
pnpm --filter @finvesting/worker exec tsx src/scripts/fix-asia-quote-dates.ts
APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/fix-asia-quote-dates.ts

# 2) 지난 일봉 구멍 채우기: Yahoo 식별자별 DAYS(기본 90)일 일봉 중 없는 날짜만 INSERT. 오늘 봉은 넣지 않음
#    DAYS 상한은 기본 365. DAYS_MAX를 주면 그 값까지(최대 3650). 실행은 사용자가 한다.
pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-yahoo-history.ts
APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-yahoo-history.ts
DAYS=400 DAYS_MAX=400 APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-yahoo-history.ts

# 3) 업비트 지난 일봉 구멍 채우기. 공개 `GET /v1/candles/days`, count 최대 200, `to`는 그 시각 이전.
#    이미 있는 날짜는 그대로. 오늘(한국 시간) 봉은 넣지 않음. DAYS 기본 90, 상한 기본 365, DAYS_MAX는 최대 3650.
pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-upbit-history.ts
APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-upbit-history.ts
DAYS=400 DAYS_MAX=400 APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-upbit-history.ts
```

Windows(PowerShell)는 `$env:APPLY=1; pnpm --filter @finvesting/worker exec tsx src/scripts/…` 처럼 환경 변수를 먼저 둔다.

#### 맥에서 worker 상시 실행 (launchd, 선택)

로그인하면 worker가 뜨고, 죽으면 다시 띄운다. 설치 여부는 사용자가 정한다. Docker(DB)는 따로 켜 둬야 한다(Docker Desktop 「Start when you sign in」).

`~/Library/LaunchAgents/com.finvesting.worker.plist` (경로는 자기 맥에 맞게: `which pnpm`, 저장소 위치)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.finvesting.worker</string>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/pnpm</string>
    <string>--filter</string><string>@finvesting/worker</string><string>start</string>
  </array>
  <key>WorkingDirectory</key><string>/Users/USER/개발/workspace/Finvesting</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>/opt/homebrew/bin:/usr/bin:/bin</string></dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>60</integer>
  <key>StandardOutPath</key><string>/tmp/finvesting-worker.log</string>
  <key>StandardErrorPath</key><string>/tmp/finvesting-worker.err.log</string>
</dict>
</plist>
```

```bash
# 켜기 (로그인 세션에 등록, 바로 시작)
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.finvesting.worker.plist
# 상태
launchctl print gui/$(id -u)/com.finvesting.worker | head -20
# 로그
tail -f /tmp/finvesting-worker.log /tmp/finvesting-worker.err.log
# 끄기 (KeepAlive라 kill로는 다시 뜬다)
launchctl bootout gui/$(id -u)/com.finvesting.worker
```

- 같은 worker를 터미널에서도 띄우면 수집이 두 번 돈다. launchd를 켰으면 `pnpm dev:worker`는 쓰지 않는다.
- 맥이 잠자기면 cron도 멈춘다. 깨어나면 다음 수집에서 Yahoo 공백을 채운다(ADR 0083).

### 2.4 테스트 및 코드 검증 (Verification)

```bash
# 전체 워크스페이스 타입체크 (8개 패키지 전체)
pnpm typecheck

# Core 순수 로직 단위/회귀 테스트 (포트폴리오, 타임라인, 환율, 원장 등)
pnpm --filter @finvesting/core test

# Interop 파일 파서 단위 테스트 (통장/증권사 CSV, 엑셀 파서 등)
pnpm --filter @finvesting/interop test

# 웹 스모크. 관심 링크 클릭, 모드 전환 뒤 홈·/flows·/realty, 일반 모드 이모지, 비즈니스 고른 대표 추가·삭제
# 처음 한 번: pnpm exec playwright install chromium
pnpm e2e

# 머지 전 한 줄 검사
pnpm check

# 전체 프로덕션 빌드 검증
pnpm build
```

---

## 3. Windows PowerShell 트러블슈팅 및 팁

### ① `pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`
- **원인**: Docker Desktop 앱이 켜져 있지 않거나, 윈도우 부팅 직후 엔진이 시동 중(Starting)일 때 발생합니다.
- **조치**:
  1. Windows 시작 메뉴에서 **Docker Desktop**을 실행합니다.
  2. 작업 표시줄 트레이의 고래 아이콘이 깜빡임을 멈추고 초록색/정상 작동(`Docker Desktop is running`) 상태가 될 때까지 약 30초~1분 대기합니다.
  3. `docker ps` 실행으로 정상 응답을 확인한 후 `pnpm db:up`을 재실행합니다.

### ② 연산자 `&&` 미지원 오류 (Windows PowerShell 5.1)
- **원인**: 기본 Windows PowerShell 5.1에서는 `&&` 연결 연산자를 지원하지 않습니다.
- **조치**: 명령어를 한 줄씩 따로 실행하거나 세미콜론(`;`)으로 구분합니다:
  ```powershell
  # 권장 (한 줄씩 실행)
  pnpm db:generate
  pnpm db:migrate
  ```

### ③ 파일 리다이렉션 `<` 구문 오류
- **원인**: PowerShell에서 `<` 연산자는 예약어로 제한되어 있어 bash 스타일 파일 주입이 동작하지 않습니다.
- **조치**: `Get-Content <경로> | docker exec -i ...` 형태로 파이프라인을 사용합니다.

---

## 4. 일회성: expense_account_maps 옛 시드 코드 → KcLep 코드 (Z1 / Q1)

계정 코드표를 KcLep로 바꾼 뒤, 이미 넣어 둔 `source='seed'` 행의 옛 코드만 새 코드로 옮긴다.
**사용자·AI 행은 건드리지 않는다.** 실행 전에 SELECT로 대상을 확인한다. **실행은 사용자.**

`updated_at = now()`를 같이 써서, **같은 UPDATE를 두 번 실행해도 두 번째는 0건**이다(조건의 `updated_at` 컷오프를 벗어남).

```sql
-- 1) 대상 확인
SELECT id, business_role, match_key, account_code, account_name, updated_at
FROM expense_account_maps
WHERE source = 'seed'
  AND updated_at < '2026-12-07 17:56:15+09'
  AND account_code IN ('813', '814', '815', '816', '819', '824', '831', '990');

-- 2) 확인 후 갱신 (두 번 실행해도 0건)
UPDATE expense_account_maps SET
  account_code = CASE account_code
    WHEN '813' THEN '814' WHEN '814' THEN '815' WHEN '815' THEN '817' WHEN '816' THEN '819'
    WHEN '819' THEN '821' WHEN '824' THEN '831' WHEN '831' THEN '826' WHEN '990' THEN '980'
    ELSE account_code END,
  updated_at = now()
WHERE source = 'seed' AND updated_at < '2026-12-07 17:56:15+09'
  AND account_code IN ('813','814','815','816','819','824','831','990');
```

예시 (로컬 Docker DB):

```bash
psql postgresql://finvesting:finvesting@localhost:5432/finvesting -c "SELECT id, match_key, account_code FROM expense_account_maps WHERE source = 'seed' AND updated_at < '2026-12-07 17:56:15+09' AND account_code IN ('813','814','815','816','819','824','831','990');"
```

---

## 5. Git 브랜치 작업 요약

자세한 내용은 [git-workflow.md](./git-workflow.md) 및 [AGENTS.md](../../AGENTS.md)를 준수합니다. (`main`/`dev` 직접 커밋 금지)

```powershell
# 1. dev 최신화 및 기능 브랜치 생성
git switch dev
git pull
git switch -c feat/기능이름

# 2. 작업 내용 커밋
git add -A
git commit -m "feat(scope): 변경 내용 요약"

# 3. 원격 브랜치 푸시
git push -u origin feat/기능이름

# 4. 기능 브랜치를 dev로 병합
git switch dev
git pull
git merge --no-ff feat/기능이름
git push
git branch -d feat/기능이름
```
