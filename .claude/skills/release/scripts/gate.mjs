// The whole gate, in the order that fails fastest, saying only what matters.
//
// Usage: node .claude/skills/release/scripts/gate.mjs [--full] [log-dir]
//   --full   everything CI's required check runs, plus what only this machine can run.
//            Slower; run it before a pull request.
//
// Built-in steps run in every workspace: the workspace's own consistency, that the
// repository is written in English, the agents' effort variants, the guard-rail rules,
// format, and the leak check — whose pattern list is gitignored (docs/local/), so this
// machine is the only place it runs in full.
// Everything else (lint, types, tests, builds, migrations, static pages, contrast) is
// `gate.quick` and `gate.full` in workspace.config.json: [{ "name": …, "run": … }].
// Each step's full output goes to <log-dir>/gate-<step>.log; a failure prints its tail.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const args = process.argv.slice(2);
const full = args.includes('--full');
const dir = args.find(arg => !arg.startsWith('--')) ?? join(tmpdir(), 'workspace-gate');
const config = JSON.parse(readFileSync(join(root, 'workspace.config.json'), 'utf8'));

mkdirSync(dir, { recursive: true });

// Steps this workspace knows are red and why — `gate.allowRed` in workspace.config.json:
// [{ "step", "since", "reason", "until" }]. A listed step still runs and is still shown; it
// does not stop the gate. The day it passes, the gate fails until the entry is removed, so the
// list can only shrink. For a repository that adopted the seed with debts it has not paid yet.
const allowRed = new Map((config.gate?.allowRed ?? []).map(entry => [entry.step, entry]));

function step(name, run) {
  process.stdout.write(`[gate] ${name.padEnd(12)} `);

  const result = spawnSync(run, { cwd: root, shell: true, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const log = join(dir, `gate-${name}.log`);

  writeFileSync(log, `${result.stdout ?? ''}${result.stderr ?? ''}`);

  const known = allowRed.get(name);

  if (result.status === 0) {
    if (known) {
      console.log('ok — and listed in gate.allowRed');
      console.log(`[gate] "${name}" passes now: remove its entry from gate.allowRed in workspace.config.json.`);
      process.exit(1);
    }

    console.log('ok');
    return;
  }

  if (known) {
    console.log(`KNOWN RED since ${known.since} — ${known.reason} (until: ${known.until})`);
    return;
  }

  console.log('FAILED');
  console.log(`------ last lines of ${log} ------`);
  console.log(readFileSync(log, 'utf8').split('\n').slice(-40).join('\n'));
  process.exit(1);
}

step('workspace', 'node scripts/check-workspace.mjs');
step('english', 'node scripts/check-english.mjs');
step('variants', 'node .claude/skills/team/scripts/effort-variants.mjs --check');

if (spawnSync('python3', ['--version']).status === 0) step('guard-rails', 'python3 .claude/hooks/test-hookify-rules.py');

const steps = (full ? config.gate?.full : config.gate?.quick) ?? [];

if (steps.length === 0 && (config.surfaces ?? []).length > 0) {
  console.log(`[gate] note: gate.${full ? 'full' : 'quick'} is empty in workspace.config.json — no lint, types or tests ran`);
}

for (const { name, run } of steps) step(name, run);

step('format', 'pnpm -w run format');
if (full) step('audit', 'pnpm -w run deps:audit');
step('leaks', 'pnpm -w run check:leaks');

const leaks = readFileSync(join(dir, 'gate-leaks.log'), 'utf8');

// A warning, not a failure, in check-leaks.sh — but never something to ship past unread.
if (leaks.includes('stray uncommitted')) {
  console.log('[gate] note: uncommitted .md files outside docs/local/ —');
  for (const line of leaks.split('\n').filter(line => line.endsWith('.md'))) console.log(`         ${line}`);
}

if (!existsSync(join(root, 'docs', 'local', 'leak-patterns.txt'))) {
  console.log('[gate] note: docs/local/leak-patterns.txt is missing — the leak check ran its built-in patterns only');
}

console.log('[gate] green');
