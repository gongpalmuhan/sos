import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api } from '@sos/shared';
import { cleanup, createUser, fails, ok } from './helpers';

let user: { id: string; token: string };

beforeAll(async () => {
  user = await createUser();
});
afterAll(cleanup);

describe('프로필', () => {
  it('가입 직후 프로필은 온보딩 전 상태다', async () => {
    const body = await ok(api.getProfile, 200, { token: user.token });
    expect(body.user_id).toBe(user.id);
    expect(body.onboarding_confirmed_at).toBeNull();
    expect(body.analytics_consent).toBe(false);
  });

  it('confirmed: true 없이는 저장하지 않는다', async () => {
    await fails(api.updateProfile, 400, 'bad_request', {
      token: user.token,
      body: { stacks: ['typescript'], experience_level: 'none' },
    });
  });

  it('스택·경험·관심 유형을 저장한다', async () => {
    const body = await ok(api.updateProfile, 200, {
      token: user.token,
      body: { confirmed: true, stacks: ['TypeScript', 'typescript'], experience_level: 'pr_only', interested_task_types: ['docs'] },
    });
    expect(body.stacks).toEqual(['typescript']);
    expect(body.experience_level).toBe('pr_only');
    expect(body.onboarding_confirmed_at).not.toBeNull();
  });

  it('공개 추론에 동의하지 않으면 스택 후보를 주지 않는다', async () => {
    await fails(api.stackSuggestions, 403, 'forbidden', { token: user.token });
  });
});
