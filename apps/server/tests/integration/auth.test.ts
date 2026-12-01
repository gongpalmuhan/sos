import { randomUUID } from 'node:crypto';
import { describe, it } from 'vitest';
import { api, type Endpoint } from '@sos/shared';
import { fails } from './helpers';

const placeholderParams = (e: Endpoint) => {
  const shape = e.params?.shape ?? {};
  return Object.fromEntries(Object.keys(shape).map((k) => [k, e.path.includes('/repos/') ? 1 : randomUUID()]));
};

describe('auth: required인 모든 경로는 토큰 없이 401', () => {
  const required = Object.entries(api).filter(([, e]) => e.auth === 'required');

  it.each(required)('%s', async (_name, endpoint) => {
    await fails(endpoint, 401, 'unauthorized', { params: placeholderParams(endpoint) });
  });

  it.each(required)('%s (잘못된 토큰)', async (_name, endpoint) => {
    await fails(endpoint, 401, 'unauthorized', { params: placeholderParams(endpoint), token: 'not-a-jwt' });
  });
});
