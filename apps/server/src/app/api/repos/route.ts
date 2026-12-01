import { api } from '@sos/shared';
import { parseQuery, respond, route } from '@/lib/http';
import { listRepos } from '@/services/repos';

/** Public: approved repositories (logged-out browsing is allowed). */
export const GET = route(async (req) => {
  const q = parseQuery(req, api.listRepos.query);
  const stacks = q.stack ? q.stack.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
  return respond(api.listRepos, 200, await listRepos({ stacks, language: q.language }));
});
