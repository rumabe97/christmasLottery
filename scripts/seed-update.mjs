// Brings what the workspace seed has learnt since this workspace left it.
//
// Usage: pnpm seed:update            fetch the seed, merge its changes onto a new branch
//        pnpm seed:update --check    say what would change, and change nothing
//
// A workspace created from the seed is a copy, not a fork: nothing flows by itself. This
// makes the flow explicit and reviewable. It takes every change the seed made between the
// commit this workspace last had and the seed's head — to agents, skills, hooks, guard
// rails, standards, scripts, workflows, Spec Kit, the design system — and applies it as a
// three-way merge, so what the kickoff and the product changed in those same files is kept.
// Where both sides changed the same lines, the file is left with conflict markers for a
// person (or the lead) to settle.
//
// What it never touches: the paths under `productOwned` in .seed.json (the product's own
// description of itself), and a file the seed changed that this workspace deleted on
// purpose (an agent the kickoff removed, the kits) — those are listed, not resurrected.
//
// It never commits and never pushes: it leaves a branch `chore/seed-update-<sha>` with the
// merge in the index, for the gate and a pull request like any other change.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const manifestPath = join(root, '.seed.json');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim();
const tryGit = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

function fail(message) {
  console.error(`[seed] ${message}`);
  process.exit(1);
}

if (!existsSync(manifestPath)) fail('no .seed.json here: this workspace was not created from the seed, or the file was deleted.');

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const { branch = 'main', productOwned = [], repository } = manifest;

if (!repository) fail('.seed.json names no repository.');
if (!check && git('status', '--porcelain') !== '')
  fail('the working tree has changes. Commit them first: the update is reviewed as its own change.');

// The seed itself has nothing to update from.
const origin = tryGit('remote', 'get-url', 'origin').stdout?.trim() ?? '';

if (new RegExp(`[/:]${repository.replace('/', '\\/')}(\\.git)?$`).test(origin))
  fail('this IS the seed. Run it in a workspace created from it.');

const url = process.env.SEED_URL ?? `https://github.com/${repository}.git`;

console.log(`[seed] fetching ${repository}@${branch}…`);

if (tryGit('fetch', '--quiet', '--no-tags', url, `+refs/heads/${branch}:refs/seed/${branch}`).status !== 0) {
  fail(`could not fetch ${url}. A private seed needs git to be signed in: gh auth setup-git`);
}

const head = git('rev-parse', `refs/seed/${branch}`);

// Where this workspace left the seed. Recorded after the first update; before that, a
// repository made with "Use this template" starts with one commit whose TREE is exactly the
// seed's tree at that moment, which names the commit without any guessing.
function base() {
  if (manifest.commit) {
    if (tryGit('cat-file', '-e', `${manifest.commit}^{commit}`).status !== 0)
      fail(
        `.seed.json records ${manifest.commit}, which the seed no longer has. Set "commit" by hand to the seed commit this workspace matches.`
      );

    return manifest.commit;
  }

  const firstTree = git('rev-parse', `${git('rev-list', '--max-parents=0', 'HEAD').split('\n').at(-1)}^{tree}`);

  for (const line of git('log', '--format=%H %T', `refs/seed/${branch}`).split('\n')) {
    const [commit, tree] = line.split(' ');

    if (tree === firstTree) return commit;
  }

  fail(
    'cannot tell which seed commit this workspace started from (its first commit matches no commit of the seed).\n' +
      `       Put it in .seed.json as "commit" — the newest seed commit older than this repository is usually right:\n` +
      `       git log -1 --format=%H --before="$(git log --reverse --format=%cI | head -1)" refs/seed/${branch}`
  );
}

const from = base();

if (from === head) {
  console.log(`[seed] already at the seed's head (${head.slice(0, 7)}). Nothing to do.`);
  process.exit(0);
}

const owned = path => productOwned.some(prefix => path === prefix || (prefix.endsWith('/') && path.startsWith(prefix)));
const changes = git('diff', '--name-status', '--no-renames', from, head)
  .split('\n')
  .filter(Boolean)
  .map(line => line.split('\t'));
const take = [];
const skipped = [];

for (const [status, path] of changes) {
  const here = existsSync(join(root, path));

  if (owned(path)) skipped.push(`${path} — the product's own`);
  else if (status === 'A' && here)
    take.push(path); // both added it: let the merge say
  else if (status !== 'A' && !here) skipped.push(`${path} — changed in the seed, deleted here on purpose`);
  else take.push(path);
}

console.log(
  `[seed] ${from.slice(0, 7)} → ${head.slice(0, 7)}: ${git('rev-list', '--count', `${from}..${head}`)} commit(s), ${take.length} file(s) to merge, ${skipped.length} left alone`
);
console.log(git('log', '--format=         %h %s', `${from}..${head}`));

if (skipped.length > 0) console.log(`[seed] left alone:\n${skipped.map(line => `         ${line}`).join('\n')}`);

if (check) {
  console.log(`[seed] would merge:\n${take.map(path => `         ${path}`).join('\n') || '         nothing'}`);
  process.exit(0);
}

if (take.length === 0) {
  console.log('[seed] nothing to merge; recording the new commit.');
} else {
  const name = `chore/seed-update-${head.slice(0, 7)}`;

  git('switch', '-c', name);

  const patch = execFileSync('git', ['diff', '--binary', '--no-renames', from, head, '--', ...take], {
    cwd: root,
    maxBuffer: 256 * 1024 * 1024
  });
  const applied = spawnSync('git', ['apply', '--3way', '--index', '--whitespace=nowarn'], { cwd: root, encoding: 'utf8', input: patch });
  const conflicts = git('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean);

  if (applied.status !== 0 && conflicts.length === 0) fail(`the merge could not be applied:\n${applied.stderr}`);

  console.log(`[seed] merged onto ${name}`);

  if (conflicts.length > 0) {
    console.log(
      `[seed] ${conflicts.length} file(s) changed on both sides — settle the markers, then \`git add\` each:\n${conflicts.map(path => `         ${path}`).join('\n')}`
    );
  }
}

writeFileSync(manifestPath, `${JSON.stringify({ ...manifest, commit: head }, null, 2)}\n`);
tryGit('add', '.seed.json');

console.log(
  '[seed] next: read `git diff --cached`, re-run `node .claude/skills/team/scripts/effort-variants.mjs` if an agent changed,\n' +
    '       `pnpm install` if package.json did, then the gate and a pull request. Nothing was committed.'
);
