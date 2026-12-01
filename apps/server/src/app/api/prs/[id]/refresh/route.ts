import { api } from '@sos/shared';
import { parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { refreshPr } from '@/services/prs';

export const POST = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.refreshPr, params);
  return respond(api.refreshPr, 200, await refreshPr(auth, id));
});
