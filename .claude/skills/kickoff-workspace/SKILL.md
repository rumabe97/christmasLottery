---
name: kickoff-workspace
description: Run once, right after creating a repository from the workspace seed - asks what is going to be built (web, API, mobile, docs, CLI - one or several), with which technologies, database, auth and hosting, then scaffolds every chosen surface with its official generator and wires the agents, the gate, CI, the design system, SEO, accessibility and the dev command to them. Use when the owner says kickoff, start the project, arrancar or iniciar el proyecto in a fresh seed.
argument-hint: "[what the product is] [design URL]"
disable-model-invocation: true
---

# Kick off the workspace

The current directory is a repository created from the workspace seed: every rule, agent,
skill, check and workflow, and **no application code**. Your job is to turn it into this
product's workspace: ask, plan, get the plan approved, scaffold, wire, verify. What the
owner already said: `$ARGUMENTS`.

Nothing here is written from memory. Versions, generator commands and conventions come from
`docs/reference/stacks.md` **and the official page it links, fetched now** — the catalogue
was verified when it was written and frameworks move.

## 0. Preflight — change nothing yet

- `workspace.config.json` exists and says `"kickedOff": false`. If it says `true`, stop:
  this workspace is already kicked off; a new surface is added with `/plan-project`.
- `git status --short` is clean. If not, stop and ask the owner to commit first.
- `node --version` (24 or newer), `pnpm --version`, `git`, `gh auth status`; and for what
  the owner may choose: `python3`, `uv`, `java`, `flutter`, `dotnet`, `go`, `docker`,
  `adb`/`emulator`, `xcrun` (macOS). Note what is missing; do not install anything yet.
- `claude plugin list` shows `hookify`: without it the guard-rail rules are inert. Say so.

## 1. Ask — in rounds of at most four, every question with options

Use `AskUserQuestion`. The owner answers what they can tap: every question carries two to
four options, **the recommended one first** with the reason in its description (from
`docs/reference/stacks.md` § Recommended defaults), and "Other" is always available to
them. Skip anything the owner already said. If you do not yet know what the product *is*
— who uses it, the one job of its first screen, its main entities — ask that first, in
plain words, and wait: do not scaffold blind.

**Round 1 — what**
1. Name and slug (default: the directory's name).
2. **Surfaces** (multi-select): web front end · API / backend · mobile app · docs site.
   (A CLI, a background worker or a second web app arrives through "Other".)
3. Kind of product: consumer app · SaaS with accounts and plans · internal tool · content
   or marketing site. It decides auth, payments, SEO weight and the legal agent's work.
4. Languages people will read it in (multi-select; the first is the default language).

**Round 2 — one question per chosen surface** (skip the ones not chosen)
- Web: the framework (Next.js · Nuxt · SvelteKit · Angular · Astro · other).
- API: the framework and its language (NestJS · Fastify/Hono · Spring Boot · FastAPI ·
  ASP.NET Core · Go · other) — or "the web framework's own server routes, no separate API".
- Mobile: the framework (Expo/React Native · Flutter · native Kotlin + Swift · Kotlin
  Multiplatform · Capacitor) and, in the same question's follow-up, the platforms
  (Android · iOS · both). iOS needs a Mac to build: say so if this machine is not one.
- Docs: Astro Starlight · Docusaurus · VitePress.

**Round 3 — data and accounts**
1. Database engine (PostgreSQL · MySQL/MariaDB · SQLite/libSQL · MongoDB · none yet).
2. Where it is hosted, with its free tier's limit in the description, and the data-access
   layer that fits the API's language (the catalogue pairs them).
3. Accounts: none · e-mail and password · social sign-in · passkeys/2FA (multi-select) and
   the library or service (the catalogue's "when it fits").
4. Sensitive data the product will hold (multi-select): none · personal data only ·
   special categories (health, biometrics, beliefs, minors) · payment data.

**Round 4 — the rest**
1. Hosting per surface (the catalogue's free-tier notes), or "not yet".
2. Paid plans: none · subscriptions through a payment provider · later.
3. Does a model generate or decide anything? no · yes, text · yes, images · later — and if
   yes, the rule that no provider may train on the product's data stands unless the owner
   says otherwise.
4. Design source — **a provided design replaces the seed's own entirely**
   (`design/README.md` § The design source wins): a design URL or file (Figma needs its
   connector available in the session; say so if it is not) · the seed's design system as it is · a brand
   colour and a mood to derive themes from.

**Round 5 — only when still open**: the product's central promise and how it would be
measured (decides whether `domain-evaluator` stays); who runs the product and in what legal
form, and where it is offered (decides `legal`'s starting facts); the end-to-end tool when
the stack offers a real choice; whether the repository will ever be public.

## 2. Plan — and get it approved

`EnterPlanMode` with a plan the owner can review in two minutes — bullets and paths:

1. **Surfaces**: for each, path (`apps/<name>`), stack, the exact official generator
   command you will run, dev command and port, owner agent.
2. **Shared**: packages (`packages/<name>`) and `configurations/` (lint, format, TypeScript
   or the ecosystem's equivalents), and what each surface imports from where.
3. **Data**: engine, hosted where, the local database tests and dev will use (never the
   hosted one), the migration tool and its check.
4. **Agents kept and removed**, and the directories each owns.
5. **Checks**: the steps of `gate.quick` and `gate.full`, and CI's jobs.
6. **What is the owner's**: accounts to create, variables to set, anything that costs money
   — each with its price or its free tier's limit.
7. **What you will verify at the end**, and what you cannot verify on this machine.

## 3. Execute, after approval

Work in this order; after each numbered step the tree still installs.

1. **Name**: `package.json` `name`, `workspace.config.json` `name`, the README's title.
2. **Scaffold each surface with its official generator**, non-interactive, at the latest
   stable version (the catalogue says how to resolve it; never type a version from
   memory). Read what the generator wrote before changing it. Remove its nested `.git`,
   its own lockfile and its duplicate lint/format configuration; keep its structure — the
   official layout is the convention here, not something to tidy away.
   - A JavaScript or TypeScript surface joins the pnpm workspace and has the scripts turbo
     runs: `dev`, `build`, `lint`, `ts:check`, `test` (and `test:coverage` with a threshold).
   - Any other ecosystem (JVM, Python, Dart, .NET, Go, Swift) gets a thin `package.json`
     in its directory whose scripts call that ecosystem's own official commands, so
     `pnpm dev`, the gate and turbo's cache treat every surface the same way.
3. **Design system** (`design/README.md`). **With a design source: read it first** — every
   colour, type size, spacing step, radius, shadow, component and scheme it defines — write
   the product's token files from it in the semantic layer's names, delete `design/tokens/`,
   record the source in `workspace.config.json` § `design.source`, and build only the
   schemes and themes the design has. Measure its contrast pairs and report any that fail to
   the owner; do not alter the design to fix them. **Without one**: copy the tokens into the web
   surface or shared UI package in the framework's official styling mechanism; generate
   the mobile token file from the same source; wire light and dark and any themes; put the
   theme switch's storage key in `workspace.config.json` § design.
4. **The product's first screen and first route**, from the design source or the brief —
   small and real: one public page (static, titled and described in every language, in the
   sitemap), one health route, one screen on mobile. Then stop adding features: the rest
   is `/plan-project`.
5. **The standards made real, per surface**: i18n with every chosen language and a type
   check that refuses a missing key; metadata, canonical, alternates, sitemap and robots
   (`docs/reference/seo.md`); the accessibility baseline — skip link, focus ring, route
   announcements, reduced motion (`docs/reference/accessibility.md`); a performance budget
   the build can check (`docs/reference/performance.md`); environment validated at boot;
   deny-by-default authentication and the 404 denial when accounts were chosen
   (`docs/reference/security-invariants.md`).
6. **Clean code, enforced** (`docs/reference/standards/clean-code.md` § 7): per surface,
   the ecosystem's official formatter and its recommended lint rules at their strict level
   with zero warnings allowed, the compiler's strictest mode, limits on complexity,
   nesting, function and file length, an unused-code check and a duplication budget — each
   a step of the gate.
7. **Tests**: the unit runner each generator recommends, with a coverage threshold; the
   end-to-end directory `tests` will own, with a harness, a README and the first isolation
   case as soon as there is a route that returns somebody's data; a local database script
   (`pnpm db:local start|stop|status|reset`) when a database was chosen.
8. **Describe the workspace to its scripts** (schema: `docs/reference/workspace-config.md`):
   - `workspace.config.json`: every surface (`name`, `kind`, `path`, `stack`, `owner`,
     `dev.command` and `dev.port`; a mobile surface has `dev.android` and/or `dev.ios` and
     no `dev.command`, so it starts only when asked), `prebuild`, `gate.quick`,
     `gate.full`, `ci.required`, `production`, `database`, `design`,
     `language.productPaths` (the dictionaries, mail templates and legal texts — the only
     paths `check:english` exempts), and `kickedOff: true`.
   - `.claude/hooks/ownership.json`: the real directories of each kept agent.
   - `.worktreeinclude`: the real gitignored `.env` paths.
   - `.gitignore`: what the chosen ecosystems generate.
9. **Agents**: delete the definitions the product has no use for (no mobile surface → no
   `mobile`; no public page → no `seo`; no database → no `migration-reviewer`; no paid
   plans → no `marketing`; no measurable core → no `domain-evaluator`), their rows in
   `ownership.json`, then run
   `node .claude/skills/team/scripts/effort-variants.mjs`. Fill `domain-evaluator`'s block
   when it stays. Never delete `invariant-reviewer`, `quality-reviewer`,
   `architect` or `tests`.
10. **Kits**: `kits/` holds working scripts from the workspace this seed came from, each
   tied to one stack (`kits/README.md`). Adapt the ones that match into `scripts/` and the
   probe skill, wire them into the gate, and **delete `kits/`** — nothing unadapted stays.
11. **`AGENTS.md` per surface** (and a `CLAUDE.md` beside it whose first line is the import
    `@AGENTS.md` — without it Claude Code does not load the file): the
    commands, the layout the generator made, the rules of `docs/reference/standards/` that
    apply as they apply *here*, and the official documentation links from the catalogue
    with "fetch before writing code that touches these". Short: what an agent cannot learn
    from the code. Update the root `AGENTS.md`'s layout, commands and dependency chain.
12. **Docs**: `docs/PRODUCT.md`, `docs/ARCHITECTURE.md` (with the product's invariants),
    `docs/ROADMAP.md`, `docs/reference/deployment.md`, the constitution's "Product
    invariants", and one `docs/decisions/` record per choice of this kickoff that
    constrains the future (framework, database, auth, hosting), each with who decided.
13. **CI and dependencies** (`.github/`): in `ci.yml`, the toolchain setup steps the
    chosen ecosystems need and the end-to-end job's database service; in `dependabot.yml`,
    one entry per ecosystem present (npm, gradle or maven, pip or uv, pub, nuget, gomod,
    swift, docker, github-actions); in `production.yml`, the smoke check only when
    something is hosted. Every dependency at its latest stable version, and
    `pnpm deps:audit` (and each other ecosystem's audit) reporting nothing.

## 4. Verify — on this machine, one heavy job at a time

```bash
pnpm install
node scripts/check-workspace.mjs
pnpm dev --list                       # every surface, its port, its command
pnpm dev                              # then ask each port; then stop it
pnpm dev android                      # only if a mobile surface exists and an emulator does
node .claude/skills/release/scripts/gate.mjs --full "<scratchpad>"
pnpm outdated -r ; pnpm deps:audit    # nothing behind, nothing vulnerable
```

Open the first screen with `/local-probe` at 320, 390 and 1280px, light and dark, every
language, and review it with the `apple-web-design` skill; fix P0 and P1 now. Whatever you
could not run — iOS on a machine that is not a Mac, a host without an account — say so
plainly rather than call it done.

## 5. Stage, report, stop

`git add -A`, then **do not commit and do not push**: the owner reviews the kickoff as one
change. Report in the owner's language:

```
Workspace:   <name> — <path>
Surfaces:    <name · stack · port>, one per line
Database:    <engine · hosted where · local for tests>
Agents:      <kept> — removed: <list>
Checks:      gate quick/full steps · CI required checks
Verified:    <what ran and answered> — not verified: <what and why>
Yours to do: <accounts, variables, branch protection, secrets — docs/reference/deployment.md>
Next:        /plan-project <the first feature>
```

## Hard rules

- **Never commit, never push, never touch the remote, never create an account or a hosted
  resource.** You write files; the owner acts.
- **Official generators and official conventions only**, at the latest stable version,
  resolved now. If the catalogue and the official page disagree, the official page wins —
  and correct the catalogue in the same change.
- **No secret is ever written by you.** `.env.example` documents every variable with a
  fake value; the real `.env` is the owner's.
- **Ask rather than assume** a choice that costs money, locks the product to a vendor or
  decides where people's data lives.
- **Never weaken a rule to make a stack fit.** A framework that cannot meet an invariant
  (static public pages, deny-by-default routes) is reported to the owner before it is chosen.
- **Everything you write to the repository is in English**, whatever language the owner
  answers in — names, comments, docs, commit-ready text. Only what users read is theirs.
- Refuse to run twice: a kicked-off workspace grows through projects. Rules, agents and
  checks that the seed improves later arrive with `pnpm seed:update`.
