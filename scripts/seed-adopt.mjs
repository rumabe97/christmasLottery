// Installs the workspace seed into a repository that was NOT created from it.
//
// Usage (from a checkout of the seed):
//   node scripts/seed-adopt.mjs <path to the repository> [--check]
//
// A repository created from the seed starts with everything; an older one has its own
// history, its own AGENTS.md, its own package.json. This does the mechanical half of
// adopting the seed there, and nothing that needs judgement:
//
//   - every seed file that does NOT exist in the repository is copied in;
//   - a file that already exists there is never overwritten (nor is a second configuration
//     added for a tool the repository already configures): it is listed as "to merge",
//     and the seed's version is left beside the repository under `.seed-incoming/`, for the
//     /adopt-workspace skill (or a person) to merge and then delete;
//   - `package.json` gains the seed's scripts it lacks (existing ones are kept);
//     `.gitignore` gains the seed's lines it lacks;
//   - `.seed.json` records the seed commit adopted, which is what lets `pnpm seed:update`
//     bring later changes — from that commit on, exactly as in a repository born from the seed.
//
// What it leaves out: the seed's own description of itself (README, product docs, the
// empty workspace.config.json), the kits, the lockfile, and the kickoff skill, which is for
// an empty repository. It works on a new branch, stages what it wrote, and never commits.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const seed = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const target = args.find(arg => !arg.startsWith('--'));

function fail(message) {
  console.error(`[adopt] ${message}`);
  process.exit(1);
}

if (!target) fail('usage: node scripts/seed-adopt.mjs <path to the repository> [--check]');

const repo = resolve(target);
const git = (cwd, ...rest) => execFileSync('git', rest, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim();

if (!existsSync(join(repo, '.git'))) fail(`${repo} is not a git repository.`);
if (resolve(seed) === repo) fail('that is the seed itself.');
if (existsSync(join(repo, '.seed.json')))
  fail('that repository already has a .seed.json: it came from the seed or adopted it. Use `pnpm seed:update` there.');
if (git(seed, 'status', '--porcelain') !== '')
  fail('the seed checkout has uncommitted changes: adopt from a commit, so the recorded version means something.');
if (!check && git(repo, 'status', '--porcelain') !== '')
  fail('the repository has uncommitted changes. Commit them first: the adoption is reviewed as its own change.');

const manifest = JSON.parse(readFileSync(join(seed, '.seed.json'), 'utf8'));
const commit = git(seed, 'rev-parse', 'HEAD');

// The recorded commit is where `pnpm seed:update` will start from, so it has to be one the
// seed's published branch keeps: a local or unmerged commit would be unknown there tomorrow.
const published = `origin/${manifest.branch ?? 'main'}`;

if (
  !check &&
  process.env.SEED_ADOPT_UNPUBLISHED !== '1' &&
  spawnSync('git', ['merge-base', '--is-ancestor', commit, published], { cwd: seed }).status !== 0
) {
  fail(
    `the seed checkout is at ${commit.slice(0, 7)}, which is not on ${published}. Adopt from the published branch: git switch ${manifest.branch ?? 'main'} && git pull`
  );
}

// Not the repository's to receive: the seed describing itself, and what only an empty
// repository needs.
const NEVER = [
  '.seed.json',
  'pnpm-lock.yaml',
  'README.md',
  'docs/PRODUCT.md',
  'docs/ARCHITECTURE.md',
  'docs/ROADMAP.md',
  'kits/',
  'global/',
  '.claude/skills/kickoff-workspace/',
  'scripts/seed-adopt.mjs'
];
// Merged by rule rather than copied or queued.
const MERGED = ['package.json', '.gitignore'];
const under = (path, list) => list.some(prefix => path === prefix || (prefix.endsWith('/') && path.startsWith(prefix)));
const files = git(seed, 'ls-files').split('\n').filter(Boolean);
const copied = [];
const toMerge = [];

// A tool the repository already configures its own way must not gain a second, contradicting
// configuration file: the seed's is queued for a merge instead of copied.
const theirPackage = existsSync(join(repo, 'package.json')) ? JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')) : {};
const PRETTIER_FILES = [
  '.prettierrc',
  '.prettierrc.json',
  '.prettierrc.js',
  '.prettierrc.cjs',
  '.prettierrc.mjs',
  'prettier.config.js',
  'prettier.config.mjs'
];
const hasPrettier = 'prettier' in theirPackage || PRETTIER_FILES.some(file => existsSync(join(repo, file)));
const QUEUE_ANYWAY = hasPrettier ? ['.prettierrc.json', '.prettierignore'] : [];

for (const path of files) {
  if (under(path, NEVER) || MERGED.includes(path)) continue;
  if (existsSync(join(repo, path)) || QUEUE_ANYWAY.includes(path)) toMerge.push(path);
  else copied.push(path);
}

console.log(`[adopt] seed ${commit.slice(0, 7)} → ${repo}`);
console.log(`[adopt] ${copied.length} file(s) to copy, ${toMerge.length} that already exist there and need a merge:`);
for (const path of toMerge) console.log(`         ${path}`);

if (check) process.exit(0);

git(repo, 'switch', '-c', `chore/adopt-workspace-seed-${commit.slice(0, 7)}`);

function put(from, to) {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

for (const path of copied) put(join(seed, path), join(repo, path));
for (const path of toMerge) put(join(seed, path), join(repo, '.seed-incoming', path));

// package.json: the seed's scripts the repository lacks; nothing it has is replaced.
const theirsPath = join(repo, 'package.json');
const added = [];
const kept = [];

if (existsSync(theirsPath)) {
  const theirs = JSON.parse(readFileSync(theirsPath, 'utf8'));
  const ours = JSON.parse(readFileSync(join(seed, 'package.json'), 'utf8'));

  theirs.scripts ??= {};

  for (const [name, command] of Object.entries(ours.scripts)) {
    if (name in theirs.scripts) {
      if (theirs.scripts[name] !== command) kept.push(name);
    } else {
      theirs.scripts[name] = command;
      added.push(name);
    }
  }

  writeFileSync(theirsPath, `${JSON.stringify(theirs, null, 2)}\n`);
} else {
  put(join(seed, 'package.json'), theirsPath);
}

// .gitignore: the lines the repository lacks, under one heading.
const ignorePath = join(repo, '.gitignore');
const have = new Set((existsSync(ignorePath) ? readFileSync(ignorePath, 'utf8') : '').split('\n').map(line => line.trim()));
const missing = readFileSync(join(seed, '.gitignore'), 'utf8')
  .split('\n')
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#') && !have.has(line));

if (missing.length > 0) {
  const current = existsSync(ignorePath) ? readFileSync(ignorePath, 'utf8').replace(/\n*$/, '\n') : '';

  writeFileSync(ignorePath, `${current}\n# From the workspace seed.\n${missing.join('\n')}\n`);
}

// `.seed-incoming/` lives only until the merge is done: ignored locally, never in .gitignore.
const gitDir = git(repo, 'rev-parse', '--absolute-git-dir');
const exclude = join(gitDir, 'info', 'exclude');

mkdirSync(dirname(exclude), { recursive: true });
writeFileSync(exclude, `${existsSync(exclude) ? readFileSync(exclude, 'utf8').replace(/\n*$/, '\n') : ''}.seed-incoming/\n`);

// What the skill needs and a terminal would lose.
mkdirSync(join(repo, '.seed-incoming'), { recursive: true });
writeFileSync(
  join(repo, '.seed-incoming', 'ADOPTION.md'),
  [
    '# What seed-adopt.mjs did',
    '',
    `- Seed commit: ${commit}`,
    `- Queued for a merge (the repository's own file was kept): ${toMerge.join(', ') || 'none'}`,
    `- Scripts added to package.json: ${added.join(', ') || 'none'}`,
    `- Scripts of the same name the repository KEPT (decide each): ${kept.join(', ') || 'none'}`,
    `- Lines added to .gitignore: ${missing.length} (prune the ones for ecosystems this repository does not have)`,
    ''
  ].join('\n')
);

writeFileSync(join(repo, '.seed.json'), `${JSON.stringify({ ...manifest, commit }, null, 2)}\n`);
spawnSync('git', ['add', '-A'], { cwd: repo });

console.log(
  `[adopt] on branch chore/adopt-workspace-seed-${commit.slice(0, 7)}: ${copied.length} copied, package.json gained ${added.length} script(s)${kept.length > 0 ? `, kept its own: ${kept.join(', ')}` : ''}, .gitignore gained ${missing.length} line(s)`
);
console.log(
  '[adopt] next, in that repository: /adopt-workspace (or .claude/skills/adopt-workspace/SKILL.md by hand) — merge what is under'
);
console.log('        .seed-incoming/, describe the surfaces in workspace.config.json, keep only the agents the repository has work for.');
console.log('        Nothing was committed.');
