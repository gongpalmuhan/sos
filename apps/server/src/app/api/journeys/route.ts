import { api } from '@sos/shared';
import { parseBody, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { createJourney, listJourneys } from '@/services/journeys';

export const GET = route(async (req) => respond(api.listJourneys, 200, { items: await listJourneys(await requireAuth(req)) }));

export const POST = route(async (req) => {
  const auth = await requireAuth(req);
  const { issue_id } = await parseBody(req, api.createJourney.body);
  const res = await createJourney(auth, issue_id);
  return respond(api.createJourney, res.created ? 201 : 200, res);
});
