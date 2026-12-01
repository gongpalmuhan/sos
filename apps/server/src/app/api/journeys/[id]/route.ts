import { api } from '@sos/shared';
import { parseBody, parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { abandonJourney, getJourney } from '@/services/journeys';

export const GET = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.getJourney, params);
  return respond(api.getJourney, 200, await getJourney(auth, id));
});

export const PATCH = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.abandonJourney, params);
  const body = await parseBody(req, api.abandonJourney.body);
  return respond(api.abandonJourney, 200, await abandonJourney(auth, id, body.reason));
});
