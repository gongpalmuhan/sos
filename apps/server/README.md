# @sos/server

SOS MVP의 Next.js 16 앱입니다. 현재 HTTP API와 Inngest 잡을 제공합니다. [MVP 개발 계획](../../docs/development-plan.md)

## 구조

```
src/
  app/api/**/route.ts   HTTP 경로 (얇게: 인증 → 입력 검증 → 서비스 호출)
  services/             프로필, 탐색, 리포트, 체크리스트, PR, 여정, 계정
  domain/               추천 규칙, PR·리포트 검증, 텍스트 처리, 큐레이션 점검
  github/               Octokit 클라이언트(스로틀·재시도), 조회, 수집·동기화
  ai/                   모델 설정, 구조화 출력 + 1회 fallback, 임베딩, 프롬프트
  inngest/              잡 정의 (수집·리포트·PR 동기화·삭제·정리)
  lib/                  env, HTTP 오류, Supabase 클라이언트, 인증, 이벤트, 로거
  proxy.ts              CORS (CORS_ORIGINS에 있는 출처만)
scripts/curate.ts       운영자 큐레이션 CLI
tests/                  Vitest 단위 테스트
```

## 로컬 환경 설정

1. 저장소 루트의 `.env`에 `SUPABASE_AUTH_EXTERNAL_GITHUB_CLIENT_ID`와 `SUPABASE_AUTH_EXTERNAL_GITHUB_SECRET`을 설정합니다. GitHub OAuth 앱의 콜백에는 로컬 Supabase Auth 주소에 `/auth/v1/callback`을 붙여 등록합니다. 예를 들어 로컬 주소가 `http://localhost:54321`이면 콜백은 `http://localhost:54321/auth/v1/callback`입니다. [Supabase GitHub 로그인](https://supabase.com/docs/guides/auth/social-sign-in/auth-github#local-development), [Supabase 로컬 환경 변수](https://supabase.com/docs/guides/local-development/managing-config#using-secrets-inside-your-config-file)
2. 루트에서 `pnpm db:start`를 실행합니다. `pnpm exec supabase status`의 API URL, 공개 키, service-role 키를 `apps/server/.env.local`의 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`에 입력합니다. [로컬 Supabase 설정](../../supabase/config.toml)
3. `GITHUB_TOKEN`에는 공개 저장소를 읽는 운영자 토큰을, `OPENAI_API_KEY`에는 모델 접근이 가능한 키를 넣습니다. 로컬 잡에는 `INNGEST_DEV=1`을 설정합니다. 생성·임베딩 비용을 측정할 때 `AI_PRICE_*`도 채웁니다. service-role 키와 수집·생성 키는 서버에서만 사용합니다. [서버 환경 변수 예시](.env.example)
4. 루트에서 `pnpm dev:server`를 실행하고 `http://localhost:4000/api/health`를 확인합니다. 실제 로그인에는 로그인 화면과 PKCE 브라우저 흐름 연결이 필요합니다. [루트 실행·검증 명령](../../README.md)

## 인증

- GitHub 로그인은 Supabase Auth(PKCE)를 사용합니다. 브라우저 클라이언트가 `supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: '<app-origin>/api/auth/callback' } })`를 호출하고, 콜백이 세션을 만든 뒤 `APP_URL`의 경로로 이동시킵니다. Supabase의 Redirect URLs에 앱 콜백을 등록하고 신원 확인 권한을 로그인 전에 안내합니다. 브라우저 OAuth 호출에서 `repo`, `public_repo`, `workflow` scope를 요청하지 않습니다.
- API 요청은 Supabase 세션 쿠키 또는 `Authorization: Bearer <access_token>`으로 인증합니다.
- 여정·체크리스트·PR 상태 변경은 서버가 인증한 뒤 service-role 전용 RPC로 처리합니다. 해당 RPC에서 상태 변경과 이벤트 기록을 같은 트랜잭션으로 처리합니다.

## API

| 메서드·경로 | 인증 | 설명 |
| --- | --- | --- |
| `GET /api/health` | - | 상태 |
| `GET /api/auth/callback` | - | OAuth code → 세션, `github_login_completed` |
| `POST /api/auth/signout` | ✓ | 로그아웃 |
| `GET /api/profile` / `PUT /api/profile` | ✓ | 프로필 조회 / 스택·경험·관심 유형·동의 저장(`confirmed: true` 필수) |
| `GET /api/profile/stack-suggestions` | ✓ | 공개 저장소 언어 기반 후보 + 근거(동의 시, 저장 안 함) |
| `GET /api/repos?stack=&language=` | - | 승인 저장소 목록 |
| `GET /api/repos/:id` | - | 저장소 상세(채택 이유·원문 신호·확인 시각) |
| `GET /api/repos/:id/issues?type=&any_stack=` | 선택 | 규칙 기반 추천 최대 5개, 제외·검토 필요·오래된 자료 개수 |
| `POST /api/journeys` `{issue_id}` | ✓ | 서버 재검사 후 여정 생성(멱등) |
| `GET /api/journeys`, `GET /api/journeys/:id` | ✓ | 여정·체크리스트·연결 PR·진행도 |
| `PATCH /api/journeys/:id` `{action:"abandon"}` | ✓ | 여정 중단 |
| `PATCH /api/journeys/:id/checklist` `{item_id, completed}` | ✓ | 체크리스트 완료·취소 |
| `POST /api/journeys/:id/pr` `{url}` | ✓ | 본인·같은 저장소의 공개 PR 연결(멱등) |
| `POST /api/reports` `{journey_id}` | ✓ | 리포트 요청(캐시 재사용, 할당량, 잡 접수) |
| `GET /api/reports/:id` | ✓ | queued / running / ready / insufficient_evidence / failed, `delayed` |
| `POST /api/reports/:id/rating` | ✓ | 유용성·오류 사유 평가 |
| `POST /api/drafts` `{journey_id, type, intent}` | ✓ | 영어 초안(자동 게시 안 함, 저장 안 함) |
| `POST /api/prs/:id/refresh` | ✓ | PR 상태 새로고침(60초 제한) |
| `POST /api/prs/:id/review-interpretations` | ✓ | 리뷰 코멘트 한국어 해석 + 원문 링크 |
| `POST /api/events` | ✓ | 클라이언트 이벤트(`repo_selected`, `context_report_viewed`, `draft_copied`, `contribution_intent_marked_posted`) |
| `DELETE /api/account` | ✓ | 계정 삭제 접수·세션 종료 |
| `/api/inngest` | Inngest 서명 | 잡 엔드포인트 |

경로별 요청·응답·상태 코드·오류 코드는 [API 계약](../../packages/shared/src/contracts/endpoints.ts)에 있다. 라우트는 `respond(계약, 상태, 데이터)`로만 응답하고, 개발·테스트에서는 응답이 계약과 다르면 500 `contract_violation`이 된다. 오류는 항상 `{ error: { code, message, details? } }`.

## Inngest 잡

| 함수 | 트리거 |
| --- | --- |
| `sync-repositories` | 매일 03:00 KST |
| `sync-issues` | 03:30·09:30·15:30·21:30 KST, `sos/repo.sync-requested` |
| `sync-linked-prs` | 매시 15분 |
| `embed-chunks` | `sos/chunks.embed` |
| `generate-report` | `sos/report.requested` (전체 2, 사용자별 1) |
| `delete-account` | `sos/account.deletion-requested` |
| `cleanup` | 매일 04:00 KST |

로컬 잡을 실행하려면 API를 켠 상태에서 별도 터미널에 다음 명령을 실행합니다. 배포 환경에는 `INNGEST_EVENT_KEY`와 `INNGEST_SIGNING_KEY`를 설정합니다.

```bash
npx --ignore-scripts=false inngest-cli@latest dev --no-discovery -u http://localhost:4000/api/inngest
```

`http://localhost:8288`의 Apps와 Functions에서 앱과 잡이 등록됐는지 확인합니다. [Inngest 로컬 개발 가이드](https://www.inngest.com/docs/local-development)

## 운영자 큐레이션

로컬 Supabase를 대상으로 `check`를 실행하면 저장소 후보가 DB에 등록되고 메타데이터·이슈를 수집합니다. 통과 항목과 추천 가능 이슈를 사람이 검토한 뒤 채택 이유를 남기고 `approve`를 실행합니다. `list`에서 전체 20개와 언어별 10개 충족 여부를 확인합니다. [선정 기준](../../docs/mvp-scope.md#데이터와-권한)

```bash
pnpm --filter @sos/server curate check owner/name --stack react,node
```

```bash
pnpm --filter @sos/server curate approve owner/name --reason "사람이 쓴 채택 이유"
```

```bash
pnpm --filter @sos/server curate list
```

이슈 플래그·저장소별 라벨 설정과 `generation on|off`도 지원합니다. [큐레이션 CLI 도움말](scripts/curate.ts)
