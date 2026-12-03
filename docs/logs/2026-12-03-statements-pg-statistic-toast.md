# 2026-12-03 — statements.get `pg_toast_2619` toast 오류

## 증상
비즈 `/statements`에서 종목(삼성전자·Kakao 등)을 고르면  
`오류: missing chunk number 0 for toast value 27718 in pg_toast_2619`.

## 원인
- `pg_toast_2619`는 **사용자 표가 아니라** `pg_statistic`(플래너 통계)의 toast.
- 손상된 통계 행: `company_year_facts` **attnum 8 = `raw`**.
- `loadStatementBundle`이 `db.select().from(companyYearFacts)`로 `raw`까지 읽어, 통계 toast를 건드리다 실패.
- `items`만 읽으면 정상. 재무제표 숫자(`financial_statements`)는 손상 없음.

## 조치
1. **코드** — `companyYearFacts`·`companyOverviews`는 화면용 열만 select (`raw` 제외).
2. **로컬 DB(선택)** — 통계 카탈로그가 더 꼬이면 Colima 볼륨 재생성·worker 재수집, 또는 슈퍼유저로 해당 `pg_statistic` 행 삭제 후 `ANALYZE company_year_facts`.  
   `TRUNCATE pg_statistic`은 시스템 카탈로그라 일반 권한으로 불가.

## 확인
- `SELECT kind, items FROM company_year_facts WHERE …` 성공.
- `SELECT …, raw FROM company_year_facts` 는 통계 손상 시 실패할 수 있음.

## 로컬 DB 복구 절차 (사용자가 실행)

앱 우회만으로는 다른 표의 통계 toast가 다시 깨질 수 있다. 로컬 Colima Postgres에서 아래를 **사용자가** 실행한다.

```sql
-- 1) company_year_facts 통계 행을 다시 쓴다
ANALYZE company_year_facts;

-- 2) raw 열을 포함한 조회가 되는지 확인 (손상 시 여기서 실패)
SELECT id, fiscal_year, kind, raw IS NOT NULL AS has_raw
FROM company_year_facts
LIMIT 5;
```

```bash
# 3) 다른 손상이 있는지 덤프 한 번 (실패하면 카탈로그/볼륨 점검)
pg_dump -Fc -f finvesting-check.dump "$DATABASE_URL"
```

통계 행만 더 꼬이면 슈퍼유저로 `pg_statistic`에서 `company_year_facts`·`attnum=8` 행을 지운 뒤 다시 `ANALYZE`. `TRUNCATE pg_statistic`은 일반 권한으로 불가. 볼륨 자체가 깨졌으면 Colima 볼륨 재생성·worker 재수집.
