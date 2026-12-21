---
name: adopt-workspace
description: Finish installing the workspace seed in a repository that existed before it - after scripts/seed-adopt.mjs copied the seed's files in. Merges the files both sides have, describes the repository's real surfaces in workspace.config.json, keeps only the agents it has work for, wires the gate and CI to its real commands, and reports what the repository does not yet meet. Use when the owner says adopt the seed, bring the seed into this repo, or meter la semilla en este repo.
argument-hint: "[what to leave out]"
disable-model-invocation: true
---

# Adopt the seed in an existing repository

The current directory is a repository with its own history, and `scripts/seed-adopt.mjs`
has just copied the seed in on a branch: `.seed.json` exists, `.seed-incoming/` holds the
seed's version of every file both sides have, and nothing is committed. Your job is the
half that needs judgement. What the owner said: `$ARGUMENTS`.

The repository's own code is not yours to rewrite here. Adoption installs the rules and
measures the repository against them; **bringing the code up to the rules is planned work**
(`/plan-project`), not something slipped into this change.

## 0. Preflight

- `.seed.json` and `.seed-incoming/` exist, and the branch is `chore/adopt-workspace-seed-*`.
  Read `.seed-incoming/ADOPTION.md` first: what was queued, which scripts were added and
  which of its own the repository kept.
  If not, stop: the script has not run. From a checkout of the seed:
  `node scripts/seed-adopt.mjs <this repository>`.
- Read what is here before deciding anything: the manifests, the existing `AGENTS.md` /
  `CLAUDE.md` / README, the CI if any, how it is run, tested and deployed. Ask the owner
  only what the repository cannot tell you — with `AskUserQuestion`, options first.

## 1. Merge what both sides have

For each file under `.seed-incoming/`, merge into the repository's own, then delete the
incoming copy. The repository's facts win; the seed's rules arrive.

- **`AGENTS.md`**: keep everything that describes *this* repository (its commands, layout,
  conventions, stack notes). Add the seed's sections it lacks — the standards table, rules
  by path, security invariants, what somebody sees, working with the owner, language, code
  conventions — and drop from the seed's text what does not apply here. Where the two
  disagree on a rule, the seed's rule stands unless the repository's is a recorded decision;
  list every such conflict in the report rather than settling it silently. Target: under
  200 lines. An existing repository rarely fits: what moves out first, into
  `.claude/rules/<topic>.md` with `paths:`, is the stack-specific notes and the long
  examples — they are needed only when those files are open.
- **A `CLAUDE.md` beside every `AGENTS.md`**, the nested ones included, each one line:
  `@AGENTS.md`. Without it Claude Code never loads that `AGENTS.md`.
- **`CLAUDE.md`**: first line `@AGENTS.md`, then links. Nothing else.
- **`turbo.json`, `pnpm-workspace.yaml`, formatter and linter configuration**: the
  repository's stay. Add only what the seed's scripts need to run. A queued configuration
  file for a tool the repository configures another way (`.prettierrc.json` when
  `package.json` has a `prettier` key) is dropped, not added beside it.
- **Dead-code and lint tools** will now see the seed's standalone scripts as unused: add
  `.claude/**`, `design/**` and `scripts/**` to their ignore lists. That is an adoption
  problem, fixed here.
- **`.gitignore`**: prune the lines the script added for ecosystems this repository does
  not have.
- **`.github/`**: an existing workflow that already does a job stays; the seed's replaces
  nothing without the owner's yes. Where there is no CI, the seed's workflows are the CI.
- Anything else: the smallest merge that keeps both true.

## 2. Describe the repository to its scripts

- **`workspace.config.json`** (the seed's empty one was copied in; schema:
  `docs/reference/workspace-config.md`): one surface
  per runnable member as it exists today — its real path, stack, dev command and port —
  `prebuild`, `gate.quick` and `gate.full` from the checks the repository *actually has*
  (its lint, types, tests, build), `ci.required`, `production` if it is hosted,
  `language.productPaths` for what users read, and `kickedOff: true`.
- **`.claude/hooks/ownership.json`**: the real directories of each agent kept.
- **`.worktreeinclude`** and **`.gitignore`**: the real gitignored `.env` paths.
- `package.json`: the script reported which of its own scripts the repository kept where the
  seed has one of the same name (`dev`, `format`…). Decide each: keep theirs when it does
  the job, and point `workspace.config.json` at it. When the repository keeps its own `dev`,
  the seed's launcher is `pnpm start` (`node scripts/dev.mjs`).
- **Code nobody owns**: a shared package with no agent left to own it goes to the agent
  whose surface consumes it; shared configuration stays with the lead. Say which in the report.

## 3. Keep only the team it has work for

Delete the agent definitions the repository has no use for, exactly as the kickoff does (no
API → no `backend`; no database → no `migration-reviewer`; no public page → no `seo`; no
mobile surface → no `mobile`; no paid plans → no `marketing`; no measurable core → no
`domain-evaluator`), their rows in `ownership.json`, then run
`node .claude/skills/team/scripts/effort-variants.mjs` (it writes variants only for the
agents that exist). Never delete `invariant-reviewer`,
`quality-reviewer`, `architect` or `tests` — an empty `tests` owns nothing until there is a
suite. Keep every file under `docs/reference/standards/`, including the ones for kinds of
surface that do not exist here: other seed documents link to them, and unread they cost
nothing.

**The repository's design wins.** If its look comes from a design source (a Figma file, a
design the owner made), that is the design system: point `workspace.config.json`
§ `design.system` at the repository's own tokens, record the source in `design.source`,
delete the seed's `design/tokens/`, and do not report "dark-only" or "one theme" as a gap —
`design/README.md` § The design source wins.

**Then remove what still points at what you deleted.** `grep -rn` the names of the removed
agents and standards across `AGENTS.md`, `REVIEW.md`, `.claude/`, `docs/reference/` and
`design/README.md`: a routing table that still sends work to a deleted agent, a prompt
that tells one agent to message another that is gone, a link to a deleted standard. Fix
each, or say in the report which are left and why.

## 4. Fill the documents from what is true

`docs/PRODUCT.md`, `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` from the repository and its
README — short, and marked where you inferred rather than read. `docs/reference/deployment.md`
from how it is really deployed. One `docs/decisions/` record: the seed was adopted, at
which commit, and what was left out and why.

## 5. Measure it — and report the gap, do not close it

Run, one heavy job at a time: `pnpm install`, `node scripts/check-workspace.mjs`,
`pnpm check:english`, `pnpm deps:audit`, `pnpm outdated -r`, the repository's own lint,
types, tests and build, `node scripts/dev.mjs --list`, and last `pnpm gate --full`.

- **A check that fails because of the adoption** (a path, a script name) is fixed now.
- **A check that fails because of how the repository is** — text not in English, a known
  vulnerability, outdated dependencies, no tests, a public page that is not static, no
  i18n, hard-coded colours — is **not** fixed here. It is written in the report and in
  `docs/ROADMAP.md` as the conformance work to plan. Where it would keep the gate red, the
  step goes in `gate.allowRed` in `workspace.config.json` — `{ "step", "since", "reason",
  "until" }` — which works for the built-in steps (`english`, `audit`, `format`, `leaks`)
  as well as the configured ones: the step still runs and is shown as KNOWN RED, and the
  day it passes the gate demands the entry's removal. A configured step the repository
  cannot run at all (no coverage thresholds met, a dead-code tool with findings) may
  instead be left out of `gate.full`, with the same dated line in the decision record.
  Never loosen a rule to get green; never call the repository conformant when it is not.
- **`pnpm gate --full` ends green**, with its known-red steps printed. That is the state the
  pull request is opened in, and the pre-push hook (`pnpm hooks:install`) is safe to enable.
- **A vulnerability that is critical or high is not "conformance work"**: stop and tell the
  owner now. It goes out first, in its own change, before the adoption.

Things this change switches on when it reaches the default branch — say each in the report:
Dependabot starts opening pull requests (hold `.github/dependabot.yml` back if the owner
wants dependencies handled separately first); CI starts running on every pull request; the
production smoke check stays off until the repository is hosted and `scripts/smoke.mjs`
exists (deferred here unless the owner asks for it).

Delete `.seed-incoming/` and stage everything. **Do not commit and do not push.**

## 6. Report, in the owner's language

```
Adopted:      seed <commit> into <repository>
Surfaces:     <name · stack · port>
Agents:       <kept> — removed: <list>
Merged:       <files merged, and every rule conflict found>
Gate:         <steps that run> — left out for now: <step · why · what brings it back>
Not yet met:  <the conformance gap, most important first>
Yours to do:  <secrets, variables, branch rules — docs/reference/deployment.md>
Next:         /plan-project <the first conformance project>   ·   later: pnpm seed:update
```

## Hard rules

- Never overwrite one of the repository's files with the seed's; merge.
- **This skill's own directory (`.claude/skills/adopt-workspace/`) is deleted last**, after
  the report is written: until then it is your instructions.
- Never commit, push, or change anything on a host.
- Everything you write to the repository is in English; the repository's existing text in
  another language is reported, not translated in this change.
- No secret is written by you.
