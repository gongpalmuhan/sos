import { api } from '@sos/shared';
import { parseBody, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { recordClientEvent } from '@/services/events';

export const POST = route(async (req) => {
  const auth = await requireAuth(req);
  return respond(api.recordEvent, 202, await recordClientEvent(auth, await parseBody(req, api.recordEvent.body)));
});
