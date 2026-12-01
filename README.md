# SOS (Search Open Source)

공개 오픈소스에 처음 기여하려는 한국어 사용자가 자신에게 맞는 이슈를 고르고, GitHub 원문을 바탕으로 맥락과 기여 절차를 파악해 첫 PR을 준비하도록 돕는 서비스입니다.

## MVP 개발

- [MVP 범위](docs/mvp-scope.md)에서 포함 기능과 완료 조건을 확인합니다.
- [MVP 개발 계획](docs/development-plan.md)에서 현재 구현 상태와 착수 순서를 확인합니다.
- [서버 개발 가이드](apps/server/README.md)에서 환경 변수, API, Inngest 잡과 큐레이션 CLI를 확인합니다.
- [문서 목차](docs/README.md)에서 Notion 원안과 보관 자료를 찾을 수 있습니다.

## 저장소 구조

```text
apps/server/       Next.js 앱. 현재 API·Inngest 잡, MVP 웹 화면 추가 예정
packages/shared/   API 공용 Zod 스키마·타입·상수
supabase/          로컬 설정, SQL 마이그레이션, RPC 시나리오
docs/              MVP 범위·개발 계획
docs/archive/      초기 기획안, 이전 서버 계획, 조사 자료
```

## 로컬 서버 실행

Node.js 24와 pnpm 10.23.0을 사용합니다. Docker를 준비하고(Supabase CLI는 저장소 개발 의존성으로 설치됩니다), [서버 개발 가이드의 환경 설정](apps/server/README.md#로컬-환경-설정)에 따라 루트 `.env`에 OAuth 값을 설정합니다.

```bash
pnpm install --frozen-lockfile
cp -n apps/server/.env.example apps/server/.env.local
pnpm db:start
```

`supabase status`의 로컬 URL과 키를 `apps/server/.env.local`에 채우고 GitHub 수집 토큰과 OpenAI 키를 설정합니다. 다른 터미널에서 Inngest 개발 서버를 실행하면 리포트 생성과 동기화 잡을 테스트할 수 있습니다. [Inngest 실행 방법](apps/server/README.md#inngest-잡)

```bash
pnpm dev:server
```

```bash
curl -fsS http://localhost:4000/api/health
```

`/api/health`는 앱 프로세스가 응답하는지 확인합니다. 외부 서비스 연결은 조회·잡 호출로 따로 확인합니다.

## 검증

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

DB와 API는 로컬 Supabase를 띄운 상태(`pnpm db:start`)에서 확인합니다. `db:test`는 pgTAP으로 RPC 상태 전이와 RLS를, `test:integration`은 개발 서버를 띄워 모든 응답을 [API 계약](packages/shared/src/contracts/endpoints.ts)과 대조합니다.

```bash
pnpm db:test
```

```bash
pnpm test:integration
```

마이그레이션을 바꾼 뒤에는 DB를 다시 만들고 생성 타입을 갱신해 함께 커밋합니다. CI가 둘의 불일치를 검사합니다. `db:reset`은 로컬 DB 데이터를 모두 지웁니다.

```bash
pnpm db:reset
```

```bash
pnpm db:types
```

설계 원본(마이그레이션·API 계약)과 AI 구현 규칙은 [CLAUDE.md](CLAUDE.md)에 있습니다.
