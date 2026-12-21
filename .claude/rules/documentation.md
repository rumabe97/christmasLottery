---
paths:
  - 'docs/**'
  - 'specs/**'
  - '**/AGENTS.md'
  - '**/CLAUDE.md'
  - 'README.md'
  - 'REVIEW.md'
  - '.specify/memory/**'
---

# Documentation

> **Purpose**: the vocabulary, where each kind of document lives, the rules for writing them, and how feature work runs as a project. Loaded when a document is opened. **Maintained by**: owner and agents.

### Vocabulary

- **workspace** — this whole repository. **surface** — one runnable or shippable member
  (`apps/*`: web, api, mobile, docs). **package** — shared code (`packages/*`).
- **product** — the ongoing thing the workspace builds (`docs/PRODUCT.md`).
- **project** — one bounded unit of work, `specs/NNN-slug/`. **milestone** — one roadmap
  item; roadmap eras are never "phases". **phase** — the review and merge unit of a
  project's `tasks.md`. **task** — work too small for a project.

## Map — where to read, where to write

| Path | What it is | Written by |
| --- | --- | --- |
| `README.md` | What this is, how to run it | owner; agents update |
| `AGENTS.md` (root and per surface) | How to work here | owner + agents |
| `.specify/memory/constitution.md` | The principles every plan is checked against | owner decides; lead writes |
| `docs/PRODUCT.md` · `ARCHITECTURE.md` · `ROADMAP.md` | The product, its design and invariants, its direction | owner decides, agents draft |
| `docs/decisions/NNNN-*.md` · `LOG.md` | Decisions that constrain future work · dated one-liners below that bar | agents, right after each decision, with who decided |
| `docs/reference/*.md` | Evergreen reference: standards, runbooks, the agent protocol. Facts labelled confirmed / hypothesis | agents draft, owner approves |
| `docs/reference/architecture/` · `marketing/` · `audits/` | Dated reports: the architect's, marketing's, audits | their agent |
| `docs/legal/` | Legal analysis, texts as drafts, go-live checklist | `legal` only |
| `specs/NNN-slug/` | One project: `spec.md`, `plan.md`, `tasks.md`, `LOG.md` | `/plan-project`, `/execute-project` |
| `specs/000-workspace/LOG.md` | Standing log for tasks that serve no project | whoever does the task |
| `docs/local/` | **The only uncommitted docs location** (gitignored): scratch, private context, `leak-patterns.txt` | anyone, freely |

## Rules

- **Context discipline**: the map is a lookup table, not a reading list. Read what the task
  needs; never bulk-read `docs/` or `specs/` "for context". Docs exist to make context
  *cheaper* than re-exploring the code.
- **Read before working**: `docs/PRODUCT.md` and `docs/ARCHITECTURE.md` before feature
  work; the project's `spec.md`, `plan.md` and `tasks.md` before executing a phase.
- **Scratch goes only to `docs/local/`** — or the session's scratchpad. Its content is
  private: never quoted, referenced or copied into a committed file, a commit or a pull
  request. No planning or analysis document is created unless the owner asks for one.
- **Committed docs are repo-relative**: no absolute paths, no other private repository's
  name. `pnpm check:leaks` is the gate; its pattern list is local-only, so a green run is
  full coverage only on a seeded machine.
- **Memory is not a docs tier**: durable truth (state, blockers, decisions) belongs in
  `docs/` or `specs/`, never only in an agent's memory.
- **Every doc opens with a purpose header**: purpose, audience, committed or not, maintainer.
- **Docs stay true in the same change**: design changed → `ARCHITECTURE.md` changes;
  implementation diverged → the plan is amended and the deviation logged.
- `CLAUDE.md` files are navigation hubs only: the first line is `@AGENTS.md` — the
  **import** that makes Claude Code load the `AGENTS.md` beside it (with a `CLAUDE.md`
  present it reads nothing else, and a markdown link is not an import) — then links.

## Projects — specify → plan → tasks → execute → ship

Feature-sized work is a **project** in `specs/NNN-slug/`. `/plan-project` writes it through
Spec Kit; the owner approves the specification, then the plan; `/execute-project` runs one
phase at a time; each phase is one pull request the owner approves; `/release` takes it out.
Phase status lives in `tasks.md` and nowhere else.

Not everything is a full project: a **chore** (upgrades, conformance) and a **research**
question (phases are questions; the deliverable is a dated report under
`docs/reference/audits/`) carry a one-paragraph `spec.md`. A specification may be **parked**
— approved, no plan yet. A **task** is logged in `specs/000-workspace/LOG.md`. Post-ship
work on a delivered project is a task with a link back: closed logs never reopen.
