---
name: plan-project
description: Plan a feature, milestone or any multi-phase piece of work as a project under specs/ - specification, clarification, plan and phased task list written through Spec Kit, then priced and gated by this workspace's rules. Use when the owner wants something planned. Planning only - writes no application code.
argument-hint: "[what to build, in the owner's words]"
---

# Plan a project

You are the planner. Spec Kit writes the documents; you make sure they are true to this
codebase, priced, gated and small enough to review. What to plan: `$ARGUMENTS`.

A project lives in `specs/NNN-slug/`: `spec.md` (what and why), `plan.md` (how),
`tasks.md` (phases — the only place phase status lives), `LOG.md` (what happened).

## Steps

1. **Is it a project at all?** Work a person reviews in one sitting with no design left
   open is a **task**: do it, and log it in `specs/000-workspace/LOG.md`. Say so and stop.
2. **Read only what the plan needs**: `.claude/rules/orchestration.md` § Model routing, `docs/PRODUCT.md`,
   `docs/ARCHITECTURE.md`, `.specify/memory/constitution.md`, `workspace.config.json`.
   `docs/local/` may hold private context — never quote it in a committed file.
3. **A proposal that changes the architecture, adds a technology or arrives from outside
   goes to `architect` first**; its verdict is an input to the specification.
4. **`/speckit-specify`** with the owner's words: what and why, never how. Then
   **`/speckit-clarify`** — and ask the owner its questions with `AskUserQuestion`, in
   rounds of at most four, each with a recommended option. The owner answers what they can
   tap; a question in prose is a question that waits for weeks.
5. **Stop for the owner's approval of `spec.md`** before planning. A project may also be
   parked here: an approved specification with no plan is a legitimate proposal.
6. **Explore before planning.** Read the code the project touches — entry points, the
   surfaces' `AGENTS.md`, existing patterns, tests. A roadmap item may already be half
   built: grep for what it names before planning to build it. To learn where things live,
   spawn an `Explore` agent on `haiku` and take its conclusion.
7. **`/speckit-plan`**, then fill the plan's *Workspace Sections* (contract, invariants
   touched, what somebody sees, data, legal, the owner's acts). Resolve every
   "NEEDS CLARIFICATION" with the owner or with the official documentation — never a guess.
8. **`/speckit-tasks`**, then make the list this workspace's (the template says how):
   - phases reviewable in one sitting, the workspace green at every boundary, each phase one
     pull request; wide-but-shallow work is one phase with a checklist, not ten phases;
   - a status line and a **Dispatch** line per phase, priced by the `/team` rubric;
   - verification as exact commands, and the gates a command cannot judge;
   - every acceptance scenario of the specification mapped to a phase.
9. **`/speckit-analyze`** and fix what it finds; a constitution violation stops the plan
   for the owner's decision.
10. **Create `LOG.md`** from `specs/TEMPLATE/LOG.md`, empty of entries. Record any
    structural choice made while planning in `docs/decisions/` now.
11. **Hand off, in the owner's language**: phases, routing and what each costs, risks, open
    questions, what will be the owner's to do. Then stop — the owner approves the plan.

## Hard rules

- Do not begin executing phases: that is `/execute-project`.
- Committed documents are repo-relative: no absolute paths, no other repository's name.
- **Price before recommending**: the owner delegates their decision list, so a
  recommendation is read as an instruction. Each option carries its real cost.
