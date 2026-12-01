/**
 * Starts `next dev` against the local Supabase for the integration tests and stops it afterwards.
 * External services the tests must not reach (GitHub, OpenAI) get placeholder credentials.
 */
import { execFileSync, spawn } from 'node:child_process';
import path from 'node:path';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string;
    supabaseUrl: string;
    anonKey: string;
    serviceRoleKey: string;
  }
}

const SERVER_DIR = path.resolve(__dirname, '../..');
const ROOT = path.resolve(SERVER_DIR, '../..');
const PORT = Number(process.env.INTEGRATION_PORT ?? 4100);

function localSupabase(): { url: string; anonKey: string; serviceRoleKey: string } {
  let out: string;
  try {
    out = execFileSync(path.join(ROOT, 'node_modules/.bin/supabase'), ['status', '-o', 'env'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    throw new Error('로컬 Supabase가 실행 중이 아닙니다. 먼저 `pnpm db:start`를 실행하세요.');
  }
  const vars: Record<string, string> = {};
  for (const line of out.split('\n')) {
    const m = /^(\w+)="?(.*?)"?$/.exec(line.trim());
    if (m?.[1]) vars[m[1]] = m[2] ?? '';
  }
  const { API_URL, ANON_KEY, SERVICE_ROLE_KEY } = vars;
  if (!API_URL || !ANON_KEY || !SERVICE_ROLE_KEY) throw new Error('supabase status에서 API_URL·ANON_KEY·SERVICE_ROLE_KEY를 읽지 못했습니다.');
  return { url: API_URL, anonKey: ANON_KEY, serviceRoleKey: SERVICE_ROLE_KEY };
}

async function waitForHealth(baseUrl: string, logs: () => string, exited: () => boolean): Promise<void> {
  const deadline = Date.now() + 150_000;
  while (Date.now() < deadline) {
    if (exited()) throw new Error(`테스트 서버가 종료됐습니다.\n${logs()}`);
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`테스트 서버가 150초 안에 응답하지 않았습니다.\n${logs()}`);
}

export default async function setup(project: TestProject) {
  const sb = localSupabase();
  const baseUrl = `http://localhost:${PORT}`;
  let output = '';
  let exited = false;
  const child = spawn(path.join(SERVER_DIR, 'node_modules/.bin/next'), ['dev', '--port', String(PORT)], {
    cwd: SERVER_DIR,
    env: {
      ...process.env,
      NODE_ENV: 'development',
      NEXT_DIST_DIR: '.next-integration',
      NEXT_TELEMETRY_DISABLED: '1',
      NEXT_PUBLIC_SUPABASE_URL: sb.url,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: sb.anonKey,
      SUPABASE_SERVICE_ROLE_KEY: sb.serviceRoleKey,
      GITHUB_TOKEN: 'integration-test-unused',
      OPENAI_API_KEY: 'integration-test-unused',
      INNGEST_DEV: '1',
      APP_URL: baseUrl,
      CORS_ORIGINS: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const keep = (chunk: Buffer) => {
    output = (output + chunk.toString()).slice(-8000);
  };
  child.stdout.on('data', keep);
  child.stderr.on('data', keep);
  child.on('exit', () => {
    exited = true;
  });

  try {
    await waitForHealth(baseUrl, () => output, () => exited);
  } catch (err) {
    child.kill('SIGTERM');
    throw err;
  }

  project.provide('baseUrl', baseUrl);
  project.provide('supabaseUrl', sb.url);
  project.provide('anonKey', sb.anonKey);
  project.provide('serviceRoleKey', sb.serviceRoleKey);

  return () => {
    child.kill('SIGTERM');
  };
}
