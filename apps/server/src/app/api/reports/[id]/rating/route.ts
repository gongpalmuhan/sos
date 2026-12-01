import { api } from '@sos/shared';
import { parseBody, parseParams, respond, route } from '@/lib/http';
import { requireAuth } from '@/lib/auth';
import { rateReport } from '@/services/events';

export const POST = route<{ id: string }>(async (req, params) => {
  const auth = await requireAuth(req);
  const { id } = parseParams(api.rateReport, params);
  const body = await parseBody(req, api.rateReport.body);
  return respond(api.rateReport, 200, await rateReport(auth, id, body.useful, body.error_reasons));
});
