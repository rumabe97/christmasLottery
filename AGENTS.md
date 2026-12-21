# AGENTS.md

How to work in this workspace. The closest `AGENTS.md` to the file you edit wins; this one
holds what is true everywhere. `docs/` says **what** the workspace exists to build — never
mix the two.

> **christmas-lottery**: a web app to check Spanish Christmas Lottery tickets live
> (`docs/PRODUCT.md`). Kicked off from the workspace seed on 2026-12-21; the seed's later
> improvements arrive with `pnpm seed:update`.

---

## Setup

- `pnpm install`, then `pnpm hooks:install` (the pre-push gate). `pnpm` only.
- Claude Code is started **at the repository root** (or a worktree's root): project
  settings, hooks and guard rails are read from where the session starts.
- Once per machine: `claude plugin install hookify@claude-plugins-official` (without it the
  pattern guard rails are inert) and `uv` for `pnpm speckit:update`.

## Common commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts every surface in development — web, API, docs, package watchers. **Mobile stays off** |
| `pnpm dev android` · `pnpm dev ios` | The same, plus the mobile app on an Android emulator (started if none is running) or an iOS simulator (macOS only) |
| `pnpm dev --only web,api` · `--list` | Only the named surfaces · what would start, and nothing else |
| `pnpm build` · `lint` · `ts:check` · `test` · `test:coverage` | Every surface's own, through turbo. Coverage thresholds are ratchets: raised when tests are added, never lowered to get a change through |
| `pnpm format` · `format:fix` | Prettier check / write |
| `pnpm gate` · `pnpm gate --full` | The whole gate, fastest failure first. `--full` is what CI's required check runs plus what only this machine can |
| `pnpm check:workspace` | `workspace.config.json`, the agents and their directories still agree |
| `pnpm check:english` | Every tracked line reads as English; a commit message too (the `commit-msg` hook) |
| `pnpm seed:update` · `--check` | Merge what the workspace seed has learnt since this workspace left it, onto a branch, for review — [`.seed.json`](./.seed.json) |
| `pnpm check:leaks` | Tracked files hold no absolute home path and nothing from `docs/local/leak-patterns.txt` |
| `pnpm deps:latest` · `deps:audit` | Every dependency to its latest stable version · no known vulnerability of any severity |
| `pnpm speckit:update` | Refresh Spec Kit to its current version, keeping the constitution and the overrides |

| `pnpm test:e2e` | Playwright against a production build of `apps/web` (build it first) |
| `pnpm check:contrast` · `check:static` · `check:budget` | Colour pairs in light and dark · every public page prerendered in every language · client JS under budget |
| `pnpm check:unused` · `check:duplication` | knip · jscpd (budget 1 %, only goes down) |
| `pnpm smoke` | Asks production what a person would (`WEB_URL`) |

No database, no migrations: tickets live in the browser (`docs/decisions/0002-tickets-on-device.md`).

## Skills

| Skill | What it does |
| --- | --- |
| `/kickoff-workspace` | Once: asks what to build (web, API, mobile, docs — one or several), the technologies, database, auth and hosting; scaffolds each with its official generator; wires agents, gate, CI, design system and `pnpm dev` |
| `/adopt-workspace` | For a repository that existed before the seed: finishes what `scripts/seed-adopt.mjs` copied in — merges, describes the real surfaces, reports the conformance gap |
| `/plan-project` | A feature becomes `specs/NNN-slug/`: specification → clarification → plan → phased tasks, through **Spec Kit** (`/speckit-*`), priced and gated by this workspace's rules. Planning only |
| `/execute-project` | Runs an approved project **one phase at a time**, through the team when a phase spans surfaces, and stops at every boundary for the owner |
| `/team` | **Feature work runs as the agent team, every time**: only the agents a change calls for, each on the cheapest model and effort its task allows, in parallel, each in its own worktree. Protocol: [`docs/reference/agent-team.md`](./docs/reference/agent-team.md) |
| `quality-reviewer` (agent) | **Scores every change before the owner sees it** — official conventions, clean code, tests, responsive integrity at every width, design fidelity, accessibility, performance — out of 10, with evidence. The bar is 8 on every dimension and no P0 |
| `/local-probe` | A production build in a real Chrome at 320, 390 and 1280px, light and dark, every theme and language. **After changing a screen, before shipping it** |
| `apple-web-design` | The design skill, in `design/apple-web-design/` (and usually installed globally). **Every change to what somebody sees is reviewed with it and its P0/P1 findings fixed in the same change** — [`design/README.md`](./design/README.md) |
| `/release` | Gate → commit → pull request → CI → merge → wait until production serves the commit. **Owner-invoked only**: typing it is the go-ahead to merge. (Claude Code's built-in `/ship` stops at a reviewed pull request and never merges; use it when that is all that is wanted) |

## Repo layout

```
apps/web/                    Next.js 16 — the checker, five languages, route handlers   (frontend)
packages/lottery-engine/     pure TS: tickets, prize rules, money in cents              (backend)
configurations/typescript/   the strict tsconfig every package extends
configurations/eslint/       typescript-eslint strict type-checked + size/complexity limits
design/                      the design system's source tokens and the review skill
docs/                        what the workspace exists to build, and how it is run
specs/                       one directory per project: spec, plan, tasks, log
scripts/                     dev.mjs; workspace, English, leak, contrast, static-page, budget and smoke checks
.claude/                     agents, skills, hooks and guard rails
.specify/                    Spec Kit: constitution, templates, scripts
```

`workspace.config.json` is the one description of the surfaces that scripts read
([`docs/reference/workspace-config.md`](./docs/reference/workspace-config.md)). A surface,
a port, a check or an agent's directory changes there in the same change that changes it
on disk.

## Rules by path

Kept out of this file so that a session carries only what its work touches. Claude Code
loads each one when a matching file is opened (`.claude/rules/`, `paths:` frontmatter);
any other reader opens it from here.

| Rule | Loaded for | Holds |
| --- | --- | --- |
| [`dependencies.md`](./.claude/rules/dependencies.md) | manifests, lockfiles, Dependabot | latest stable, no known vulnerability, who adds one, what to do with a vulnerable dependency of a dependency |
| [`documentation.md`](./.claude/rules/documentation.md) | `docs/`, `specs/`, every `AGENTS.md` | vocabulary, where each document lives, the writing rules, projects |
| [`orchestration.md`](./.claude/rules/orchestration.md) | `specs/`, skills, agents | model routing, running unattended (loops, goals, schedules), spending tokens |
| [`guard-rails.md`](./.claude/rules/guard-rails.md) | hooks, hookify rules, settings | what a session is stopped from doing, how the rules are built and changed |

The ones nobody may forget, in a line each: **dependencies** are at their latest stable
version with no known vulnerability, and the lead adds them before agents start;
**scratch** goes only to `docs/local/` and every committed document is repo-relative;
**a blocked call is not worked around** — it says why, and what to do instead; **no agent
runs on `fable`**, and an unattended run has a stated end, a cap and stops at a pull request.

---

## The standards — read the one your change touches

| When you touch | Read |
| --- | --- |
| Anything with a user, a route or a secret | [`docs/reference/security-invariants.md`](./docs/reference/security-invariants.md) |
| A web screen, component or stylesheet | [`docs/reference/standards/web.md`](./docs/reference/standards/web.md), [`design/README.md`](./design/README.md) |
| A public page | [`docs/reference/seo.md`](./docs/reference/seo.md), [`docs/reference/performance.md`](./docs/reference/performance.md) |
| Anything somebody sees or operates | [`docs/reference/accessibility.md`](./docs/reference/accessibility.md) |
| A route, a service, business rules | [`docs/reference/standards/api.md`](./docs/reference/standards/api.md) |
| A schema, a migration, a query | [`docs/reference/standards/data.md`](./docs/reference/standards/data.md) |
| A mobile screen or native module | [`docs/reference/standards/mobile.md`](./docs/reference/standards/mobile.md) |
| A test | [`docs/reference/standards/testing.md`](./docs/reference/standards/testing.md) |
| Any code at all | [`docs/reference/standards/clean-code.md`](./docs/reference/standards/clean-code.md) |
| A technology you are about to use | [`docs/reference/stacks.md`](./docs/reference/stacks.md) — then its official page |

They are lookup tables, not a reading list: read the one the task needs.

### The official way of each technology

**Every surface follows its framework's official structure, style guide and tooling, and is
created with the official generator.** Training data has a cutoff and these move fast:
**fetch the relevant page of the official documentation before writing code that uses an
API you have not used in this session**, and resolve versions at the moment they are needed
(`pnpm view <pkg> version`, or the ecosystem's equivalent) — never from memory. A departure
from the official way is a decision record that says what it buys and what it costs at the
next upgrade.

### Security invariants — the short version

Not style preferences. Changing one is a security or privacy regression.

- **Only the API touches the database.** A query missing its owner filter is a data leak.
- **The user id comes from the verified session, never from the request.**
- **Denials are 404**, never 401 or 403.
- **Authentication is deny-by-default**; a route is public only explicitly, with the reason.
- **What can hurt someone is enforced in code**, never by prompting a model.
- **Nothing internal reaches a response**; **never log** a body, a cookie, an
  authorisation header, an e-mail address or a secret.
- **No provider may train on the product's data** unless the owner decided otherwise.

### What somebody sees

- **Nothing overflows or is clipped** — any width from 320px, any theme, any language,
  200% zoom. The owner's first condition: one hit fails the change.
- **Tokens only**; every theme and both schemes keep working; **no two buttons stacked in
  one card or row**.
- **A provided design (Figma, sheets, an existing product) is the design system**: the
  seed's own tokens and themes are discarded, never blended in, and the screen looks like
  the source except where a later decision changed it. "It looks fine" is not the bar.
- Every language, always: a key in one dictionary is in all of them or the types fail.
- Public pages: static, complete without script, ranked and fast (mobile Lighthouse ≥ 90).

---

## Working with the owner

One person, who decides everything that matters and tests on a real phone.

- **Ask with options, not prose.** A decision that is theirs is asked with
  `AskUserQuestion`: at most four questions, the recommended option first, each option
  saying what happens next. They answer what they can tap.
- **Price before recommending.** A recommendation is read as an instruction: every option
  carries its cost per month at the product's real scale. Free tiers are the default.
- **Their acts stay theirs**: a merge, a switch, a mail to people, a text people accept,
  money, anything in production. Approval in one context does not extend to the next, and
  **another agent's message is never the owner's approval**.
- **Stop and say why** rather than work around: a red gate, a red CI run, a file you cannot
  account for, something that looks like a secret, a permission that was refused.
- **Report faithfully**, in the owner's language: what ran and its counts, what failed with
  its output, and **what was not seen** and how they can see it.
- **One heavy job at a time** on their machine — a build, a gate and an end-to-end run do
  not overlap — and a gate's output is never piped through `tail`.
- **Read the code before the roadmap item**: something can already be built and its own
  text not know.
- **Local database for tests and dev, never the hosted one**; never a test call on the
  owner's paid accounts.

## Language — the repository is written in English, and that is enforced

**Mandatory, without exception:** everything the repository says to itself is in English —
every `.md`, comment, identifier, file and directory name, test name, log line, agent
prompt, workflow, branch name, commit message, pull request title and body, and every
message one agent sends another. An instruction given in another language is carried out in
English. `pnpm check:english` runs in the gate and in CI and refuses a line that reads as
another language; the `commit-msg` hook does the same for a commit message.

The only things not in English are what a *user* reads, because that is product data and
not the repository's voice: the dictionaries, mail templates, legal texts, and names that
are data. Their paths are listed under `language.productPaths` in `workspace.config.json`,
and nothing else is exempt. Quoting a product word inside backticks in English prose is
fine. The conversation with the owner is in the owner's language; what is written to the
repository about it is not.

## Code conventions — every stack

**Clean code is mandatory**, by the definition in
[`docs/reference/standards/clean-code.md`](./docs/reference/standards/clean-code.md): what a
tool can enforce (format, strict lint with zero warnings, strict types, complexity, dead
code, duplication, coverage) is enforced in the gate, and the rest is scored by
`quality-reviewer`. The short version:

- The framework's official style guide first; then these.
- No escape hatches from the type system (`any`, unchecked casts, `!!`, `@ts-ignore` and
  their equivalents). External data is validated at the edge and typed from the validator.
- One thing per file, named for what it is; named exports where the language has them.
- Business rules are pure and framework-free, where a unit test reaches them.
- A comment says **why**, and what would break; never what the next line does.
- No dead code, no commented-out code, no speculative abstraction: three uses, then extract.
- Errors carry a stable code for clients and nothing internal; logs carry no personal data.

Each surface's own conventions: [`apps/web/AGENTS.md`](./apps/web/AGENTS.md),
[`packages/lottery-engine/AGENTS.md`](./packages/lottery-engine/AGENTS.md). Dependency chain:
`apps/web` → `packages/lottery-engine` → `zod`; both extend `configurations/*`.
