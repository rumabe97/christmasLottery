# Workspace seed

A repository to start every new product from. It carries **how the work is done** — the
agent team, the skills, the guard rails, the specification workflow, the design system, the
checks and the GitHub workflows — and **no application code**. One command asks what you
are building and with what, and turns the seed into that product's workspace.

## Start a product

```bash
gh repo create <name> --private --template <owner>/workspace-seed --clone
cd <name> && pnpm install && pnpm hooks:install
claude            # at the repository root
> /kickoff-workspace <what the product is>
```

`/kickoff-workspace` asks, with options to tap:

- **what to build** — a web front end, an API, a mobile app, a docs site; one or several;
- **with which technologies** — framework and language per surface, database and where it
  is hosted, data access, authentication, hosting, languages, payments, whether a model is
  involved, what sensitive data the product will hold, and the design source;

then shows a plan, and on approval scaffolds every surface with its **official generator at
the latest stable version**, installs the design system, wires SEO, accessibility,
internationalisation, performance budgets, tests, the agents and their directories, the
gate, CI and `pnpm dev` — and stages the result for you to review. It never commits.

## Run it

| Command | What starts |
| --- | --- |
| `pnpm dev` | Every surface: web, API, docs, package watchers. Mobile stays off |
| `pnpm dev android` | The same, plus the mobile app on an Android emulator (started if none is running) |
| `pnpm dev ios` | The same, plus the mobile app on an iOS simulator — macOS only |
| `pnpm dev --only web,api` · `pnpm dev --list` | Only some surfaces · what would start |

## Build a feature

```
/plan-project <what you want>     specification → clarification → plan → phased tasks (Spec Kit)
/execute-project                  one phase at a time, through the agent team, stopping for you
/release                             gate → commit → pull request → CI → merge → production answers
```

Every phase is one pull request you approve. Decisions that are yours — a merge, a switch,
a text people will read, money — are asked with options.

## What is inside

| | |
| --- | --- |
| [`AGENTS.md`](./AGENTS.md) | Every rule of the workspace, and the map of the rest |
| [`.specify/memory/constitution.md`](./.specify/memory/constitution.md) | The ten principles every plan is checked against |
| [`.claude/agents/`](./.claude/agents) | The team: `backend`, `frontend`, `mobile`, `tests`, `seo`, `accessibility` (each at three effort levels), `invariant-reviewer`, `migration-reviewer`, `quality-reviewer` (scores every change out of 10), `architect`, `legal`, `marketing`, `domain-evaluator` |
| [`.claude/skills/`](./.claude/skills) | `/kickoff-workspace`, `/plan-project`, `/execute-project`, `/team`, `/local-probe`, `/release`, and Spec Kit's `/speckit-*` |
| [`.claude/hookify.*.local.md`](./.claude), [`.claude/hooks/`](./.claude/hooks) | Guard rails, enforced: no secret printed, no stash, no skipped check, no production by hand, nobody editing another agent's directory — with tests |
| [`docs/reference/`](./docs/reference) | The agent protocol, security invariants, standards for web, API, data, mobile and testing, SEO, accessibility, performance, the stack catalogue, deployment |
| [`design/`](./design) | The design system: tokens, an example theme set, and the `apple-web-design` review skill |
| [`.github/`](./.github) | CI (the gate, end-to-end), the diff security review, the production smoke check, the daily dependency audit, Dependabot and its auto-merge |
| [`scripts/`](./scripts) | `dev.mjs`, the workspace and leak checks, the Spec Kit updater |
| [`kits/`](./kits) | Reference scripts tied to one stack; the kickoff adapts or removes them |

## Once per machine

- Node 24+, pnpm, git, the GitHub CLI signed in.
- `claude plugin install hookify@claude-plugins-official` — without it the pattern guard
  rails are inert (the native ones are not).
- `uv`, for `pnpm speckit:update`.
- For mobile: the Android SDK with an emulator image (`ANDROID_HOME` exported); Xcode on a
  Mac for iOS.

## Once per repository — the owner's

- **Settings → Rules**: require a pull request and the checks `checks` and `end-to-end` on
  `main`. On a private repository of a free personal account GitHub does not enforce
  rulesets or offer auto-merge: the pre-push hook is the brake that is left, and Dependabot's
  pull requests are merged by hand.
- **Where the checks are enforced** (a public repository, or a paid plan): allow auto-merge
  in Settings → General and set the variable `AUTOMERGE=on` — Dependabot's minors and
  patches then merge themselves when green.
- **Settings → Advanced Security**: Dependabot alerts and security updates on.
- **Secrets**: `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`) for the diff security
  review; without it that job passes and says it was skipped.
- **Variables**, once something is hosted: `SMOKE=on`, `WEB_URL`, `API_URL`.
- `docs/local/leak-patterns.txt` on your machine: the names and addresses that must never
  reach a tracked file.

## Bringing the seed into a repository that already exists

```bash
cd <the repository> && claude
> /adopt-workspace
```

It copies the seed in on a branch **without overwriting anything** (a file both sides have
is merged, not replaced), describes the repository's real surfaces, keeps only the agents it
has work for, and reports what the repository does not yet meet — as work to plan, never as
something quietly patched. From then on `pnpm seed:update` works there too.

## Updating a product from the seed

```bash
pnpm seed:update --check     # what the seed changed since this workspace left it
pnpm seed:update             # merge it onto a branch, for the gate and a pull request
```

A three-way merge: what the kickoff and the product changed in the same files is kept, a
real conflict is left with markers, the product's own files (`.seed.json` § productOwned)
and anything the product deleted on purpose are left alone. It never commits.

## Keeping the seed current

A lesson learnt in a product — a new guard rail, a sharper agent prompt, a better check —
is brought back here as a change to the seed, product-neutral, so the next product starts
with it. `pnpm speckit:update` refreshes Spec Kit; `pnpm deps:latest` everything else.

## What has and has not been proven

The seed's own machinery is exercised: the gate, the guard rails' tests, the team's
worktree and merge checks, `pnpm dev` with stand-in surfaces, Spec Kit creating a feature
with the overrides. **`/kickoff-workspace`, `/plan-project` and `/execute-project` have not
yet been run end to end on a real product** — the first product kicked off from here is
their test, and what it teaches comes back as a change to the seed.
