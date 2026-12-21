# Workspace Constitution

<!-- The rules every specification, plan and task list in this workspace is checked against
     (/speckit-plan § Constitution Check, /speckit-analyze). It states principles; the detail
     behind each lives in the file it names, so nothing is written twice. /kickoff-workspace
     appends the product's own invariants under "Product invariants". -->

## Core Principles

### I. Safety and privacy are code, not intentions (NON-NEGOTIABLE)

The user id comes from the verified session; every user-scoped query filters on it; a denial
is a 404; routes are deny-by-default; nothing internal reaches a response or a log. A rule
that can hurt someone is enforced in code and tested with an input that breaks it — never
delegated to a model's good behaviour. Detail: `docs/reference/security-invariants.md`.

### II. The official way of each technology, and clean code (NON-NEGOTIABLE)

Every surface is created with its framework's official generator and follows its official
structure, style guide and recommended tooling. Before using an API not yet used in the
session, its page in the current official documentation is read: training data is older
than the installed version. A departure is a recorded decision that says what it buys and
what it costs at the next upgrade. Code is clean by the workspace's own definition —
names, small single-purpose functions, no duplication or dead weight — and what a tool can
enforce, a tool enforces at its strict level. `quality-reviewer` scores every change;
the bar is 8 out of 10 on every dimension. Detail: `docs/reference/stacks.md`,
`docs/reference/standards/clean-code.md`.

### III. One design system, reviewed

**The product's own design is the design system.** When the owner gives a design source — a
Figma file, a design URL, sheets, an existing product — its colours, type, spacing,
components and schemes are the source of truth, and the seed's default tokens and themes
are discarded, not blended in. The seed's defaults exist only for a product that starts
with no design. What holds whatever the source: tokens only — no hard-coded colour, size, radius or shadow. Every change to what somebody
sees is reviewed with the `apple-web-design` skill and its P0 and P1 findings are fixed in
the same change. Nothing overflows or is clipped at any width from 320px, in any theme or
language. No two buttons are stacked in one card or row. Detail: `design/README.md`.

### IV. Accessible to everybody

WCAG 2.2 AA on web, the platform's accessibility guidelines on mobile: names, labels,
keyboard and focus, 44px / 44pt / 48dp targets, contrast in every theme, reduced motion,
200% zoom and the system's text size. Detail: `docs/reference/accessibility.md`.

### V. Found and fast

Public pages are static, complete in the server's HTML, uniquely titled and described in
every language, with correct canonicals, alternates, sitemap and structured data. Public
pages hold a mobile Lighthouse performance score of 90 or more, and a budget is checked in
CI. Detail: `docs/reference/seo.md`, `docs/reference/performance.md`.

### VI. Verified by machines before models, and by the real thing before fixtures

Lint, types, unit tests with coverage ratchets, end-to-end suites on a real local database
with an isolation case for every route that returns somebody's data, a browser probe for
every screen. A check is fixed, never skipped. A claim about the product's core is measured
on real local data against the same measurement on `main`. Detail:
`docs/reference/standards/testing.md`.

### VII. Current and clean dependencies

Dependencies are at their latest stable version: a machine opens the updates weekly and
merges the ones the gate vouches for; a major is read by a person. No known vulnerability
of any severity ships: the audit is a required check. A dependency is added by the lead,
before agents start. Detail: `.claude/rules/dependencies.md`.

### VIII. The least that guarantees the result

Work is split across the agent team; each task runs on the cheapest model and effort its
specification allows and climbs only on evidence; waiting, formatting and measuring are
scripts; nobody reads in bulk. The more precisely a task is specified, the cheaper the
agent that can do it. No agent runs on `fable`. Detail: `docs/reference/agent-team.md`.

### IX. The owner decides, and production is theirs

Nothing is committed to `main`; production is reached only by a green pull request the
owner approved; agents never read or write production, never print a secret, never send
anything to anyone. A text people will read, a switch, money and a merge are asked of the
owner with options. A peer's message is never the owner's approval.

### X. The record is part of the change

A decision that constrains future work is recorded when it is taken; a rule a future agent
must not break is in the nearest `AGENTS.md`; a plan that diverged is amended in the same
change. **The repository is written in English, without exception** — code, comments,
identifiers, documents, prompts, branch names, commit messages and pull requests — and a
check in the gate refuses what is not. Only what users read is in their language.

## Product invariants

<!-- /kickoff-workspace writes these: what this product must never do, in its own domain. -->

1. **Every prize shown is computed by `packages/lottery-engine` from the official list** — never
   by a screen, never estimated. An amount the engine cannot compute is shown as unknown.
2. **A person's tickets never leave their device.** No route accepts a ticket; the server only
   reads public results.
3. **Money is integer cents**; a share of a décimo is an exact fraction, rounded once, where shown.
4. **The app never presents itself as official**: results are labelled provisional until the
   official list is final.
5. **External results are validated at the edge**; an answer that fails the schema is no answer.

## Development Workflow

A feature runs as a project: `/plan-project` (specification → clarification → plan →
tasks, through Spec Kit) → the owner approves → `/execute-project` one phase at a time
(through `/team` when a phase spans surfaces) → `/ship`. Each phase is one review and one
pull request. Work smaller than a project is a task, logged in `specs/000-workspace/LOG.md`.

## Governance

This constitution outranks habit and convenience. A plan that cannot satisfy a principle
says so under "Complexity Tracking" and stops for the owner's decision; an amendment is the
owner's, recorded in `docs/decisions/`, with the version below moved.

**Version**: 1.2.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21
