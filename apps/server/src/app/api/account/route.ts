import { api } from '@sos/shared';
import { respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { requestAccountDeletion } from '@/services/account';

export const DELETE = route(async (req) => respond(api.deleteAccount, 202, await requestAccountDeletion(await requireAuth(req))));
