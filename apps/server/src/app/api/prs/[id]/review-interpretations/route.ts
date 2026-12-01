import { api } from '@sos/shared';
import { parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { interpretReviews } from '@/services/prs';

export const POST = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.interpretReviews, params);
  return respond(api.interpretReviews, 200, await interpretReviews(auth, id));
});
