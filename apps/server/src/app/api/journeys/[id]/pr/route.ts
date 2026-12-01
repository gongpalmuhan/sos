import { api } from '@sos/shared';
import { parseBody, parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { linkPr } from '@/services/prs';

export const POST = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.linkPr, params);
  const { url } = await parseBody(req, api.linkPr.body);
  const res = await linkPr(auth, id, url);
  return respond(api.linkPr, res.created ? 201 : 200, res);
});
