import { api } from '@sos/shared';
import { maybe } from '@/lib/supabase';
import { parseParams, parseQuery, respond, route } from '@/lib/http';
import { getAuth } from '@/lib/auth';
import { recommendIssues } from '@/services/repos';

/** Up to 5 rule-based recommendations. Uses the saved stacks when logged in (unless any_stack=true). */
export const GET = route<{ id: string }>(async (req, params) => {
  const { id } = parseParams(api.recommendIssues, params);
  const q = parseQuery(req, api.recommendIssues.query);
  let stacks: string[] = [];
  if (q.any_stack !== 'true') {
    const auth = await getAuth(req);
    if (auth) {
      const data = maybe(await auth.db.from('profiles').select('stacks').eq('user_id', auth.userId).maybeSingle(), 'route.ts:data');
      stacks = data?.stacks ?? [];
    }
  }
  return respond(api.recommendIssues, 200, await recommendIssues(id, { stacks, type: q.type }));
});
