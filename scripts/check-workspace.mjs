// Is the workspace's description of itself still true?
//
// Usage: node scripts/check-workspace.mjs
//
// workspace.config.json, .claude/hooks/ownership.json and .claude/agents/ are written once by
// /kickoff-workspace and then drift: a surface is renamed, an agent is deleted, a directory an
// agent "owns" no longer exists. Each of those fails silently where it is used — `pnpm dev`
// skips a surface, the edit guard protects nothing. This says so in the gate and in CI.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
const problems = [];
const config = read('workspace.config.json');
const ownership = read('.claude/hooks/ownership.json');
const agents = new Set(readdirSync(join(root, '.claude/agents')).map(file => file.replace(/\.md$/, '')));
const KINDS = ['web', 'api', 'mobile', 'docs', 'cli', 'package', 'worker'];
const names = new Set();

for (const surface of config.surfaces ?? []) {
  const where = `surface "${surface.name}"`;

  if (!surface.name || names.has(surface.name)) problems.push(`${where}: a surface needs a unique name`);
  names.add(surface.name);
  if (!KINDS.includes(surface.kind)) problems.push(`${where}: kind must be one of ${KINDS.join(', ')}`);
  if (!surface.path || !existsSync(join(root, surface.path))) problems.push(`${where}: path ${surface.path} does not exist`);
  if (!surface.stack) problems.push(`${where}: no stack named`);
  if (!surface.owner || !ownership[surface.owner])
    problems.push(`${where}: owner "${surface.owner}" is not in .claude/hooks/ownership.json`);
  if (surface.kind === 'mobile' && !surface.dev?.android && !surface.dev?.ios)
    problems.push(`${where}: a mobile surface needs dev.android or dev.ios`);
  if (surface.kind !== 'mobile' && surface.kind !== 'package' && !surface.dev?.command)
    problems.push(`${where}: no dev.command, so pnpm dev will not start it`);
}

const ports = (config.surfaces ?? []).map(surface => surface.dev?.port).filter(Boolean);

if (new Set(ports).size !== ports.length) problems.push('two surfaces share a dev port');

for (const [agent, entry] of Object.entries(ownership)) {
  if (!agents.has(agent)) problems.push(`ownership.json names "${agent}" and .claude/agents/${agent}.md does not exist`);

  for (const path of [...entry.owns, ...entry.except]) {
    // A reviewer's report directory is created by its first report.
    if (config.kickedOff && !path.startsWith('docs/') && !existsSync(join(root, path)))
      problems.push(`ownership.json: ${agent} owns ${path}, which does not exist`);
  }
}

for (const group of ['quick', 'full']) {
  for (const entry of config.gate?.[group] ?? []) {
    if (!entry.name || !entry.run) problems.push(`gate.${group}: every step needs a name and a run`);
  }
}

for (const entry of config.gate?.allowRed ?? []) {
  if (!entry.step || !/^\d{4}-\d{2}-\d{2}$/.test(entry.since ?? '') || !entry.reason || !entry.until) {
    problems.push('gate.allowRed: every entry needs a step, a since (YYYY-MM-DD), a reason and an until (what brings it back)');
  }
}

if (config.kickedOff && (config.surfaces ?? []).length === 0) problems.push('kickedOff is true and there are no surfaces');
if (config.kickedOff && (config.gate?.full ?? []).length === 0)
  problems.push('kickedOff is true and gate.full is empty: nothing would be checked before a pull request');

if (problems.length > 0) {
  console.error(problems.map(problem => `[workspace] ${problem}`).join('\n'));
  process.exit(1);
}

console.log(`[workspace] ${(config.surfaces ?? []).length} surface(s), ${Object.keys(ownership).length} agents — consistent`);
