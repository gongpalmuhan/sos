/**
 * Integration helpers. `call` checks every response against the endpoint contract:
 * a 2xx status the contract does not list, or a body that does not match, fails the test.
 */
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { expect, inject } from 'vitest';
import { z } from 'zod';
import { apiErrorSchema, type ApiError, type Endpoint, type ResponseBody, type SuccessStatus } from '@sos/shared';
import type { Database, TablesInsert } from '@/lib/database.types';

type CallOptions = {
  params?: Record<string, string | number>;
  query?: Record<string, string>;
  body?: unknown;
  token?: string;
};

export function admin() {
  return createClient<Database>(inject('supabaseUrl'), inject('serviceRoleKey'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function call(endpoint: Endpoint, opts: CallOptions = {}): Promise<{ status: number; body: unknown }> {
  const path = endpoint.path.replace(/:(\w+)/g, (_, key: string) => {
    const value = opts.params?.[key];
    if (value === undefined) throw new Error(`${endpoint.path}: 경로 값 ${key}가 없습니다.`);
    return encodeURIComponent(String(value));
  });
  const url = new URL(path, inject('baseUrl'));
  for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);

  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  const res = await fetch(url, {
    method: endpoint.method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const text = await res.text();
  const body: unknown = text ? JSON.parse(text) : null;
  const label = `${endpoint.method} ${path} → ${res.status}`;

  if (res.ok) {
    const schema = endpoint.responses[res.status as SuccessStatus];
    if (schema === undefined) throw new Error(`${label}: 계약에 없는 성공 상태 코드입니다. 본문: ${text.slice(0, 500)}`);
    if (schema) {
      const parsed = schema.safeParse(body);
      if (!parsed.success) throw new Error(`${label}: 응답이 계약과 다릅니다.\n${z.prettifyError(parsed.error)}`);
    }
  } else {
    const parsed = apiErrorSchema.safeParse(body);
    if (!parsed.success) throw new Error(`${label}: 오류 응답이 { error: { code, message } } 형식이 아닙니다. 본문: ${text.slice(0, 500)}`);
  }
  return { status: res.status, body };
}

/** Call and expect a given success status; returns the body typed by the contract. */
export async function ok<E extends Endpoint, S extends keyof E['responses'] & SuccessStatus>(
  endpoint: E,
  status: S,
  opts: CallOptions = {},
): Promise<ResponseBody<E, S>> {
  const res = await call(endpoint, opts);
  expect(res.status, JSON.stringify(res.body)).toBe(status);
  return res.body as ResponseBody<E, S>;
}

/** Call and expect an error response with the given status and code. */
export async function fails(endpoint: Endpoint, status: number, code: string, opts: CallOptions = {}): Promise<ApiError> {
  const res = await call(endpoint, opts);
  expect(res.status, JSON.stringify(res.body)).toBe(status);
  const body = res.body as ApiError;
  expect(body.error.code).toBe(code);
  return body;
}

// ---------------------------------------------------------------------------
// Users and seed data. Everything created here is removed by `cleanup()`.
// ---------------------------------------------------------------------------

const createdUsers: string[] = [];
const createdRepos: number[] = [];
let seq = 0;
const uniqueId = () => Date.now() * 1000 + (seq++ % 1000);

/** A confirmed email user with a fresh access token. Credentials are random and local only. */
export async function createUser(): Promise<{ id: string; token: string }> {
  const email = `it-${randomUUID()}@example.test`;
  const password = randomUUID();
  const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error(`테스트 사용자 생성 실패: ${error?.message}`);
  createdUsers.push(data.user.id);

  const anon = createClient<Database>(inject('supabaseUrl'), inject('anonKey'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const session = await anon.auth.signInWithPassword({ email, password });
  if (session.error || !session.data.session) throw new Error(`테스트 사용자 로그인 실패: ${session.error?.message}`);
  return { id: data.user.id, token: session.data.session.access_token };
}

export async function seedRepo(overrides: Partial<TablesInsert<'repositories'>> = {}) {
  const id = uniqueId();
  const { data, error } = await admin()
    .from('repositories')
    .insert({
      github_id: id,
      owner: 'it-owner',
      name: `repo-${id}`,
      html_url: `https://github.com/it-owner/repo-${id}`,
      primary_language: 'TypeScript',
      stack_tags: ['typescript'],
      status: 'approved',
      approval_reason: '통합 테스트용으로 승인한 저장소',
      approved_by: 'integration-test',
      approved_at: new Date().toISOString(),
      last_synced_at: new Date().toISOString(),
      ...overrides,
    })
    .select('*')
    .single();
  if (error) throw new Error(`저장소 시드 실패: ${error.message}`);
  createdRepos.push(data.id);
  return data;
}

/** An open, eligible issue checked just now, so no GitHub call is needed to use it. */
export async function seedIssue(repositoryId: number, overrides: Partial<TablesInsert<'issues'>> = {}) {
  const id = uniqueId();
  const number = (id % 100000) + 1;
  const { data, error } = await admin()
    .from('issues')
    .insert({
      github_id: id,
      repository_id: repositoryId,
      number,
      title: `Integration test issue ${number}`,
      html_url: `https://github.com/it-owner/repo/issues/${number}`,
      state: 'open',
      labels: ['good first issue'],
      eligibility: 'eligible',
      task_type: 'docs',
      burden: 'low_prerequisites',
      signals: { beginner_label: true },
      signal_count: 1,
      rule_version: 'integration-test',
      github_updated_at: new Date().toISOString(),
      last_checked_at: new Date().toISOString(),
      ...overrides,
    })
    .select('*')
    .single();
  if (error) throw new Error(`이슈 시드 실패: ${error.message}`);
  return data;
}

/** Remove users first (their journeys cascade), then repositories (their issues cascade). */
export async function cleanup(): Promise<void> {
  const db = admin();
  for (const id of createdUsers.splice(0)) {
    const { error } = await db.auth.admin.deleteUser(id);
    if (error) throw new Error(`테스트 사용자 삭제 실패: ${error.message}`);
  }
  if (createdRepos.length) {
    const { error } = await db.from('repositories').delete().in('id', createdRepos.splice(0));
    if (error) throw new Error(`테스트 저장소 삭제 실패: ${error.message}`);
  }
}
