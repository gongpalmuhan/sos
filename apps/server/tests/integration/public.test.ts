import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api } from '@sos/shared';
import { cleanup, fails, ok, seedIssue, seedRepo } from './helpers';

let repo: Awaited<ReturnType<typeof seedRepo>>;

beforeAll(async () => {
  repo = await seedRepo();
  await seedIssue(repo.id);
  await seedIssue(repo.id, { eligibility: 'excluded', exclusion_reasons: [{ code: 'assigned', message: '담당자가 있습니다.' }] });
});
afterAll(cleanup);

describe('공개 경로', () => {
  it('health', async () => {
    const body = await ok(api.health, 200);
    expect(body.ok).toBe(true);
  });

  it('승인 저장소 목록에 시드 저장소가 있고 언어 필터가 적용된다', async () => {
    const all = await ok(api.listRepos, 200);
    expect(all.items.map((r) => r.id)).toContain(repo.id);

    const python = await ok(api.listRepos, 200, { query: { language: 'Python' } });
    expect(python.items.map((r) => r.id)).not.toContain(repo.id);
  });

  it('저장소 상세', async () => {
    const body = await ok(api.getRepo, 200, { params: { id: repo.id } });
    expect(body.full_name).toBe(`${repo.owner}/${repo.name}`);
    expect(body.eligible_issue_count).toBe(1);
  });

  it('없는 저장소는 404, 잘못된 id는 400', async () => {
    await fails(api.getRepo, 404, 'not_found', { params: { id: 2_000_000_000 } });
    await fails(api.getRepo, 400, 'bad_request', { params: { id: 'abc' } });
  });

  it('승인되지 않은 저장소는 목록·상세에서 보이지 않는다', async () => {
    const candidate = await seedRepo({ status: 'candidate', approval_reason: null });
    const all = await ok(api.listRepos, 200);
    expect(all.items.map((r) => r.id)).not.toContain(candidate.id);
    await fails(api.getRepo, 404, 'not_found', { params: { id: candidate.id } });
  });

  it('이슈 추천은 제외된 이슈를 빼고 개수로 알려 준다', async () => {
    const body = await ok(api.recommendIssues, 200, { params: { id: repo.id }, query: { any_stack: 'true' } });
    expect(body.items).toHaveLength(1);
    expect(body.excluded_count).toBe(1);
  });
});
