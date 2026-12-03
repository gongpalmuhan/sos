# SOS 작업 규칙

API·DB·아키텍처 설계는 설계자(저장소 소유자)가 하고, 구현은 AI가 합니다. 이 파일은 구현하는 AI가 지킬 규칙입니다. 제품 범위는 [mvp-scope.md](../sos-spec/docs/mvp-scope.md), 실행 방법은 [README.md](README.md)와 [server-guide.md](../sos-spec/docs/server-guide.md)를 따릅니다. 기획·개발 문서는 옆 폴더의 `sos-spec` 저장소에만 두고, 이 저장소에는 제품 코드만 둡니다.

## 설계 원본: 승인 없이 수정하지 않음

| 경로 | 무엇 |
| --- | --- |
| `supabase/migrations/` | DB 설계. 테이블·제약·인덱스·RLS·RPC 시그니처 |
| `packages/shared/src/contracts/` | API 계약. 경로별 요청·응답·상태 코드 |

- 이 경로의 파일은 설계자가 대화에서 그 변경을 명시적으로 승인했을 때만 고칩니다. 셸 명령(`sed -i`, 리다이렉트, `git checkout` 등)으로 돌아가는 것도 같습니다. `.claude/hooks/protect-design.mjs`가 이 경로를 고치려 하면 승인을 묻습니다.
- 구현하다가 설계가 맞지 않거나 빠진 것을 발견하면, 구현으로 메우지 말고 멈춰서 무엇이 문제인지와 바꿀 안을 설계자에게 제안합니다. 예: 필요한 컬럼이 없음, 응답에 필드가 더 필요함, 상태 전이가 정의되지 않음.
- 계약에 없는 필드를 응답에 넣지 않습니다. 계약 스키마는 strict라서 테스트가 실패합니다.

## 생성 파일: 직접 수정하지 않음

- `apps/server/src/lib/database.types.ts`는 `pnpm db:types`로만 만듭니다. 마이그레이션이 바뀌면 `pnpm db:reset` 후 `pnpm db:types`를 실행하고 결과를 함께 커밋합니다. CI가 마이그레이션과 생성 타입의 불일치를 검사합니다.

## 구현 방식

- **라우트** (`apps/server/src/app/api/**/route.ts`)는 얇게 둡니다. 인증 → 계약의 `body`/`query` 스키마로 파싱 → 서비스 호출 → `respond(계약, 상태 코드, 데이터)`. `json()`을 직접 쓰지 않습니다. `respond`는 응답 타입을 컴파일 시점에 검사하고, 개발·테스트에서는 런타임에도 검증합니다.
- **DB 접근**은 `Database` 제네릭이 붙은 클라이언트(`adminDb()`, `requireAuth().db`)로만 합니다. 행 타입은 `Tables<'테이블'>`에서 가져오고 손으로 인터페이스를 다시 쓰지 않습니다. `as` 캐스트로 타입 오류를 덮지 않습니다.
- **상태 변경과 이벤트 기록**은 같은 트랜잭션이 필요하므로 마이그레이션에 정의된 RPC를 호출합니다. RPC 본문을 바꿔야 하면 설계 변경으로 보고 제안합니다.
- **개인정보**: 사용자 GitHub provider token, 사용자가 입력한 의도·초안·리뷰 해석 본문은 저장하지 않습니다. 분석 이벤트 속성에도 넣지 않습니다. ([MVP 범위 §데이터와 권한](../sos-spec/docs/mvp-scope.md#데이터와-권한))

## 완료 기준

변경을 끝냈다고 말하기 전에 다음을 통과시킵니다.

```bash
pnpm lint
pnpm typecheck
pnpm test
```

DB나 API 동작을 바꿨다면 로컬 Supabase를 띄운 상태에서 통합 테스트와 DB 테스트도 실행합니다.

```bash
pnpm db:start
pnpm test:integration
pnpm db:test
```

실행하지 못한 검증이 있으면 통과했다고 쓰지 말고 무엇을 못 돌렸는지 적습니다.

## 커밋

- 커밋은 설계자가 직접 합니다. AI는 `git commit`, `git push`, PR 생성을 하지 않고, 변경을 작업 트리에 남겨 둔 채 무엇을 바꿨는지 보고합니다. `git add`·`git rm`·`git mv`처럼 인덱스를 바꾸는 명령도 쓰지 않습니다.
- 커밋 메시지 초안을 요청받으면 한국어로, `feat:`·`fix:`·`docs:`·`chore:`·`test:` 접두어 뒤에 한 줄 요약, 빈 줄, `-` 목록으로 무엇을 바꿨는지 씁니다. 설계 원본 변경과 구현 변경은 나눠서 커밋하도록 제안합니다.
- `.env`, `.env.local`, 키가 든 파일은 커밋 대상으로 제안하지 않습니다.
