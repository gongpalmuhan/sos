import { api } from '@sos/shared';
import { parseParams, respond, route } from '@/lib/http';
import { getRepo } from '@/services/repos';

export const GET = route<{ id: string }>(async (_req, params) => {
  const { id } = parseParams(api.getRepo, params);
  return respond(api.getRepo, 200, await getRepo(id));
});
