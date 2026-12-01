#!/usr/bin/env node
// PreToolUse guard: design sources are the designer's. Claude may change them only after the
// designer approves each edit (permission prompt). Generated DB types are never hand-edited.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const DESIGN = [
  { prefix: 'supabase/migrations/', what: 'DB 설계(마이그레이션)' },
  { prefix: 'packages/shared/src/contracts/', what: 'API 계약' },
];
const GENERATED = 'apps/server/src/lib/database.types.ts';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const tool = input.tool_name;
const ti = input.tool_input ?? {};

function decide(permissionDecision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason: reason },
    }),
  );
  process.exit(0);
}

function rel(p) {
  const abs = path.isAbsolute(p) ? p : path.join(input.cwd || root, p);
  return path.relative(root, abs).split(path.sep).join('/');
}

if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
  const target = ti.file_path ?? ti.notebook_path;
  if (!target) process.exit(0);
  const r = rel(target);
  if (r === GENERATED) decide('deny', `${GENERATED}는 생성 파일입니다. 마이그레이션을 고친 뒤 pnpm db:types로 다시 만드세요.`);
  const hit = DESIGN.find((d) => r.startsWith(d.prefix));
  if (hit) decide('ask', `${hit.what} 파일(${r})입니다. 설계자가 승인한 변경만 반영합니다.`);
  process.exit(0);
}

if (tool === 'Bash') {
  const cmd = String(ti.command ?? '');
  const hit = DESIGN.find((d) => cmd.includes(d.prefix));
  // Reads (cat, grep, ls, psql -f …) pass; anything that can write or delete asks first.
  const writes = /(?<![0-9&])>>?(?!&)|\btee\b|\bsed\s+(-[a-zA-Z]*i|--in-place)|\bperl\s+-[a-zA-Z]*i|\b(mv|rm|cp|touch|truncate|patch)\b|\bgit\s+(checkout|restore|apply|reset|rm|mv|stash)\b/;
  if (hit && writes.test(cmd)) decide('ask', `셸 명령이 ${hit.what} 경로를 바꿀 수 있습니다. 설계자가 승인한 변경만 반영합니다.`);
  process.exit(0);
}
