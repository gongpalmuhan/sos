import { api } from '@sos/shared';
import { respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';

export const POST = route(async (req) => {
  const auth = await requireAuth(req);
  await auth.db.auth.signOut({ scope: 'local' });
  return respond(api.signOut, 200, { signed_out: true });
});
