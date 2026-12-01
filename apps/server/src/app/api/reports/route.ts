import { api } from '@sos/shared';
import { parseBody, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { requestReport } from '@/services/reports';

export const POST = route(async (req) => {
  const auth = await requireAuth(req);
  const { journey_id } = await parseBody(req, api.requestReport.body);
  const res = await requestReport(auth, journey_id);
  return respond(api.requestReport, res.reused ? 200 : 202, res);
});
