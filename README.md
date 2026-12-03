# SOS (Search Open Source)

공개 오픈소스에 처음 기여하려는 한국어 사용자가 자신에게 맞는 이슈를 고르고, GitHub 원문을 바탕으로 맥락과 기여 절차를 파악해 첫 PR을 준비하도록 돕는 서비스입니다.

이 저장소에는 제품 코드만 둡니다. 기획과 개발 문서는 [sos-spec](https://github.com/gongpalmuhan/sos-spec)(비공개)에 있습니다.

## 로컬 서버 실행

Node.js 24, pnpm 10.23.0, Docker가 필요합니다. 루트 `.env`에 GitHub OAuth 앱의 `SUPABASE_AUTH_EXTERNAL_GITHUB_CLIENT_ID`와 `SUPABASE_AUTH_EXTERNAL_GITHUB_SECRET`을 설정합니다. OAuth 앱의 콜백은 로컬 Supabase 주소에 `/auth/v1/callback`을 붙인 값입니다.

```bash
pnpm install --frozen-lockfile
cp -n apps/server/.env.example apps/server/.env.local
pnpm db:start
```

`pnpm exec supabase status`의 로컬 URL과 키, GitHub 수집 토큰, OpenAI 키를 `apps/server/.env.local`에 채웁니다. 로컬 잡을 쓰려면 `INNGEST_DEV=1`도 설정합니다.

```bash
pnpm dev:server
```

```bash
curl -fsS http://localhost:4000/api/health
```

리포트 생성과 동기화 잡은 다른 터미널에서 Inngest 개발 서버를 켜고 테스트합니다.

```bash
npx --ignore-scripts=false inngest-cli@latest dev --no-discovery -u http://localhost:4000/api/inngest
```

## 검증

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

다음은 로컬 Supabase를 띄운 상태(`pnpm db:start`)에서 실행합니다.

```bash
pnpm db:test
```

```bash
pnpm test:integration
```

마이그레이션을 바꾼 뒤에는 DB를 다시 만들고 생성 타입을 갱신해 함께 커밋합니다. `db:reset`은 로컬 DB 데이터를 모두 지웁니다.

```bash
pnpm db:reset
```

```bash
pnpm db:types
```

설계 원본(마이그레이션·API 계약)과 AI 구현 규칙은 [CLAUDE.md](CLAUDE.md)에 있습니다.
