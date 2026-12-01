import { api } from '@sos/shared';
import { parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { getReport } from '@/services/reports';

export const GET = route<{ id: string }>(async (req, params) => {
  await requireAuth(req);
  const { id } = parseParams(api.getReport, params);
  return respond(api.getReport, 200, await getReport(id));
});
