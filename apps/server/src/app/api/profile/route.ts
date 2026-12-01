import { api } from '@sos/shared';
import { parseBody, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { getProfile, updateProfile } from '@/services/profile';

export const GET = route(async (req) => respond(api.getProfile, 200, await getProfile(await requireAuth(req))));

export const PUT = route(async (req) => {
  const auth = await requireAuth(req);
  return respond(api.updateProfile, 200, await updateProfile(auth, await parseBody(req, api.updateProfile.body)));
});
