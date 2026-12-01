import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api } from '@sos/shared';
import { cleanup, createUser, fails, ok, seedIssue, seedRepo } from './helpers';

let owner: { id: string; token: string };
let other: { id: string; token: string };
let issueId: number;
let excludedIssueId: number;

beforeAll(async () => {
  [owner, other] = await Promise.all([createUser(), createUser()]);
  const repo = await seedRepo();
  issueId = (await seedIssue(repo.id)).id;
  excludedIssueId = (await seedIssue(repo.id, { eligibility: 'excluded' })).id;
});
afterAll(cleanup);

describe('여정', () => {
  let journeyId: string;

  it('여정을 만들면 201, 같은 이슈로 다시 만들면 200으로 같은 여정을 돌려준다', async () => {
    const first = await ok(api.createJourney, 201, { token: owner.token, body: { issue_id: issueId } });
    expect(first.created).toBe(true);
    expect(first.journey.status).toBe('selected');
    expect(first.journey.checklist.length).toBeGreaterThan(0);
    journeyId = first.journey.id;

    const again = await ok(api.createJourney, 200, { token: owner.token, body: { issue_id: issueId } });
    expect(again.created).toBe(false);
    expect(again.journey.id).toBe(journeyId);
  });

  it('추천 규칙상 제외된 이슈로는 만들 수 없다', async () => {
    await fails(api.createJourney, 409, 'issue_not_recommendable', { token: owner.token, body: { issue_id: excludedIssueId } });
  });

  it('목록과 상세에 보인다', async () => {
    const list = await ok(api.listJourneys, 200, { token: owner.token });
    expect(list.items.map((j) => j.id)).toContain(journeyId);
    const detail = await ok(api.getJourney, 200, { token: owner.token, params: { id: journeyId } });
    expect(detail.progress).toEqual({ completed: 0, total: detail.checklist.length });
  });

  it('다른 사용자는 볼 수도 바꿀 수도 없다', async () => {
    await fails(api.getJourney, 404, 'not_found', { token: other.token, params: { id: journeyId } });
    await fails(api.abandonJourney, 404, 'not_found', { token: other.token, params: { id: journeyId }, body: { action: 'abandon' } });
    const list = await ok(api.listJourneys, 200, { token: other.token });
    expect(list.items).toHaveLength(0);
  });

  it('체크리스트 항목을 완료하고 취소한다', async () => {
    const detail = await ok(api.getJourney, 200, { token: owner.token, params: { id: journeyId } });
    const item = detail.checklist[0]!;

    const done = await ok(api.setChecklistItem, 200, { token: owner.token, params: { id: journeyId }, body: { item_id: item.id, completed: true } });
    expect(done.progress.completed).toBe(1);

    const undone = await ok(api.setChecklistItem, 200, { token: owner.token, params: { id: journeyId }, body: { item_id: item.id, completed: false } });
    expect(undone.progress.completed).toBe(0);

    await fails(api.setChecklistItem, 404, 'not_found', { token: owner.token, params: { id: journeyId }, body: { item_id: randomUUID(), completed: true } });
  });

  it('중단한 여정은 체크리스트를 바꿀 수 없다', async () => {
    const abandoned = await ok(api.abandonJourney, 200, { token: owner.token, params: { id: journeyId }, body: { action: 'abandon' } });
    expect(abandoned.status).toBe('abandoned');
    expect(abandoned.abandoned_at).not.toBeNull();

    const item = abandoned.checklist[0]!;
    await fails(api.setChecklistItem, 409, 'journey_abandoned', { token: owner.token, params: { id: journeyId }, body: { item_id: item.id, completed: true } });
  });
});
