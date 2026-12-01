/**
 * Contract coverage: every endpoint in the API contract has a route that exports its method,
 * and every route method is in the contract. Runs without a database.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { api } from '@sos/shared';

const API_DIR = path.resolve(__dirname, '../src/app/api');
/** Routes outside the JSON contract on purpose (see contracts/endpoints.ts). */
const NOT_IN_CONTRACT = new Set(['GET /api/auth/callback', 'GET /api/inngest', 'POST /api/inngest', 'PUT /api/inngest']);

function routeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return routeFiles(full);
    return name === 'route.ts' ? [full] : [];
  });
}

function exportedMethods(source: string): string[] {
  const methods = new Set<string>();
  for (const m of source.matchAll(/export\s+(?:const|async\s+function|function)\s+(GET|POST|PUT|PATCH|DELETE)\b/g)) methods.add(m[1]!);
  for (const m of source.matchAll(/export\s+const\s+\{([^}]+)\}/g)) {
    for (const name of m[1]!.split(',').map((s) => s.trim())) if (/^(GET|POST|PUT|PATCH|DELETE)$/.test(name)) methods.add(name);
  }
  return [...methods];
}

/** src/app/api/journeys/[id]/pr/route.ts → /api/journeys/:id/pr */
function contractPath(file: string): string {
  const rel = path.relative(API_DIR, path.dirname(file)).split(path.sep).join('/');
  return `/api/${rel}`.replace(/\[(\w+)\]/g, ':$1');
}

const implemented = new Set(
  routeFiles(API_DIR).flatMap((file) => exportedMethods(readFileSync(file, 'utf8')).map((m) => `${m} ${contractPath(file)}`)),
);
const designed = new Set(Object.values(api).map((e) => `${e.method} ${e.path}`));

describe('API 계약과 라우트', () => {
  it('계약의 모든 경로가 구현돼 있다', () => {
    expect([...designed].filter((k) => !implemented.has(k))).toEqual([]);
  });

  it('구현된 모든 경로가 계약에 있다', () => {
    expect([...implemented].filter((k) => !designed.has(k) && !NOT_IN_CONTRACT.has(k))).toEqual([]);
  });

  it('계약 경로는 method + path가 겹치지 않는다', () => {
    expect(designed.size).toBe(Object.keys(api).length);
  });

  it('계약을 쓰는 라우트는 json() 대신 respond()로 응답한다', () => {
    const offenders = routeFiles(API_DIR).filter((file) => {
      const src = readFileSync(file, 'utf8');
      return /\bjson\(/.test(src) && !NOT_IN_CONTRACT.has(`GET ${contractPath(file)}`);
    });
    expect(offenders.map((f) => path.relative(API_DIR, f))).toEqual([]);
  });
});
