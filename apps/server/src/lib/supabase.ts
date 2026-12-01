import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { env } from './env';
import type { Database, Json } from './database.types';

export type Db = SupabaseClient<Database>;

let admin: Db | undefined;

/**
 * Service-role client. Server-only: jobs and verified mutations through RPC.
 * Never expose to the browser bundle.
 */
export function adminDb(): Db {
  if (!admin) {
    const e = env();
    admin = createClient<Database>(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return admin;
}

/** RLS-scoped client acting as the caller, from a bearer token. */
export function userDbFromToken(accessToken: string): Db {
  const e = env();
  return createClient<Database>(e.NEXT_PUBLIC_SUPABASE_URL, e.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

/** RLS-scoped client using the Supabase SSR cookie session (same-site web app). */
export async function userDbFromCookies(): Promise<Db> {
  const e = env();
  const store = await cookies();
  return createServerClient<Database>(e.NEXT_PUBLIC_SUPABASE_URL, e.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // called from a context where cookies are read-only; session refresh happens elsewhere
        }
      },
    },
  });
}

/** Unwrap a Supabase result or throw. */
export function must<R extends { data: unknown; error: { message: string; code?: string } | null }>(res: R, what: string): NonNullable<R['data']> {
  if (res.error) throw Object.assign(new Error(`${what}: ${res.error.message}`), { code: res.error.code });
  if (res.data === null || res.data === undefined) throw new Error(`${what}: no data`);
  return res.data;
}

/** Unwrap a read that may legitimately return no row; throws on query errors (never treat failure as empty). */
export function maybe<R extends { data: unknown; error: { message: string; code?: string } | null }>(res: R, what: string): R['data'] | null {
  if (res.error) throw Object.assign(new Error(`${what}: ${res.error.message}`), { code: res.error.code });
  return res.data;
}

/** Unwrap a head/count query; throws on error instead of returning 0. */
export function countOf(res: { count: number | null; error: { message: string; code?: string } | null }, what: string): number {
  if (res.error) throw Object.assign(new Error(`${what}: ${res.error.message}`), { code: res.error.code });
  return res.count ?? 0;
}

/**
 * jsonb write boundary. The generated types say only `Json`, which interfaces without an index
 * signature do not satisfy; the value must still be JSON-serialisable (no Date, Map, undefined in arrays).
 */
export function asJson<T>(value: T): NonNullable<Json> {
  return value as unknown as NonNullable<Json>;
}

/**
 * SQL NULL for an RPC argument. Postgres function arguments are always nullable, but the generated
 * `Args` types mark arguments without a default as non-null. Use only where the function handles NULL;
 * declaring the argument `default null` in the migration removes the need for this.
 */
export function sqlNull<T>(value: T | null | undefined): T {
  return (value ?? null) as T;
}
