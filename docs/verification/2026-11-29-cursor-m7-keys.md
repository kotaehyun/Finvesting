# 2026-11-29 — Cursor (M7 나머지 키 문서)
- 환경: 맥, `docs/m7-api-key-setup`.
- 범위: `setup.md`에 ECOS·DART·NAVER·SEC 발급 절차.

## 검증됨 (실제 실행)
| 항목 | 방법 | 결과 |
|---|---|---|
| ECOS 절 | `setup.md` + 코드 주석 | `ecos.bok.or.kr/api/` 링크, `ECOS_API_KEY` |
| DART 절 | `setup.md` + OpenDART | 인증키 신청 URL, `#` 따옴표 주의 |
| NAVER 절 | `setup.md` + `naver-news.ts` | API HUB·`X-NCP-APIGW-*`와 맞음. 한도 숫자는 콘솔 기준으로만 적음 |
| SEC 절 | `setup.md` + SEC 공식 | `SEC_USER_AGENT="이름 이메일"`, 초당 10회 문구 |

## 검증 못 함
- 각 키/UA 실제 발급과 worker 수집
