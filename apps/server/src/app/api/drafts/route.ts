import { api } from '@sos/shared';
import { parseBody, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { createDraft } from '@/services/drafts';

export const POST = route(async (req) => {
  const auth = await requireAuth(req);
  return respond(api.createDraft, 200, await createDraft(auth, await parseBody(req, api.createDraft.body)));
});
