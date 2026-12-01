import { api } from '@sos/shared';
import { respond } from '@/lib/http';

export const dynamic = 'force-dynamic';

export function GET() {
  return respond(api.health, 200, { ok: true, service: 'sos-server', time: new Date().toISOString() });
}
