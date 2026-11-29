# 2026-11-29 — Cursor (FRED 문서 정리)
- 환경: 맥, `docs/fred-setup-cleanup` → `dev`.
- 범위: `docs/fred-api-key-setup` 내용을 현재 `setup.md`에 반영, 리뷰 표·stash 정리.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| FRED 절 | `docs/tech/setup.md` | 「외부 API 키 발급」·FRED 6단계·출처 URL 있음 |
| 경로 표 | 같은 파일 | 윈도우 경로·원격 작업 기준 `dev` |
| 리뷰 B2·B4 | `docs/review/2026-11-26-mac-claude.md` | 머지 커밋 해시와 일치 |
| stash | `git stash drop stash@{0}` | 옛 review-doc-b2 제거 |

## 검증 못 함
- FRED·ECOS·DART·NAVER·SEC 키/UA 발급과 `run:once` 실수집 (키 없음)

## 후속 (같은 날)
- `docs/m7-api-key-setup`: ECOS·DART·NAVER·SEC 절을 `setup.md`에 추가. 문서·링크만 확인, 발급·수집은 안 함
