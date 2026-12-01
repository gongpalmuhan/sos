import { api } from '@sos/shared';
import { parseBody, parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { setChecklistItem } from '@/services/journeys';

export const PATCH = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.setChecklistItem, params);
  const { item_id, completed } = await parseBody(req, api.setChecklistItem.body);
  return respond(api.setChecklistItem, 200, await setChecklistItem(auth, id, item_id, completed));
});
