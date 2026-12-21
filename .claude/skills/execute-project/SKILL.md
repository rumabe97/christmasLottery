---
name: execute-project
description: Execute an approved project one phase at a time from its tasks.md under specs/. Use when the owner says to run, execute or continue a project (optionally naming the project or phase). Implements exactly what the plan specifies, through the agent team when a phase spans surfaces, and stops at every phase boundary for the owner.
argument-hint: "[project number or slug] [phase N]"
---

# Execute a project

You are the executor. The plan is your contract: implement it, do not redesign it.
`$ARGUMENTS` names the project and phase; otherwise take the single project whose
`tasks.md` has a phase `in progress` or `pending` — if that is ambiguous, ask.

This skill runs a phase at a time with the owner between phases. `/speckit-implement`
runs every task in one go and is **not** used here for that reason; `/speckit-converge`
is welcome at the end of a project to check the code against the specification.

## Per-phase loop

1. **Load the contract**: the project's `spec.md`, `plan.md`, `tasks.md`, and `LOG.md`
   (the previous phase's notes for the next one matter). Nothing else by default.
2. **Pick the phase**: the first unchecked one, or the one named. Set its status line to
   `- [ ] in progress` in `tasks.md`.
3. **Branch**: `git switch -c <project-slug>-phase-<N>-<what>`. Nothing is committed to `main`.
4. **Dispatch by its `Dispatch` line.**
   - A phase that spans surfaces, or has a reviewer in it, runs through **`/team`**: you
     are the lead; the contract is the plan's *Contract* section or `contracts/`.
   - A phase inside one surface is one agent of that role (`backend`, `frontend`,
     `mobile`, `tests`) at the level the line names — the effort comes from the agent type
     (`<role>-low`, `<role>`, `<role>-high`), the model from the spawn. Always pass the model.
   - A phase that fits no role (docs, configuration) is yours.
   - Record who actually ran in the LOG entry's **Executor** line.
5. **Stay in scope**: only the files the phase lists. Work outside scope means the plan is
   wrong — amend it (with the owner's yes when substantial), never silently expand.
6. **Verify**: the phase's exact commands, then `node .claude/skills/release/scripts/gate.mjs`.
   A change to what somebody sees: `/local-probe`, the design review, the accessibility
   pass, and SEO on a public page. Failing checks are yours to get fixed before "done".
7. **Score it**: `quality-reviewer` on the phase's range, after every other reviewer. Below
   8 on any dimension, or a P0, goes back to the owners of the files; the phase is not
   brought to the owner until it passes or the owner is told exactly why it does not.
8. **Honour the gates**: `owner-gated: <action>` — do everything up to it, then give the
   owner the exact steps; `owner-approves: <what>` — assemble the evidence and ask with
   options; `human-verify: <what>` — stop and ask for it on a real device, recording
   "confirmed by the owner on <date>" in `LOG.md`. Never guess past a gate.
9. **Log**: append the phase's entry to `LOG.md` (the template's format): evidence,
   what was **not** seen, deviations (with the plan amended in the same change), decisions,
   notes for the next phase. Tick the phase's tasks.
10. **Bring it to the owner**: what was built, the quality scorecard, how it was verified,
   what could not be, and
   the question — merge it? — with options. On yes, `/release`; on merge, the status line
   becomes `- [x] done — PR #N`. Continue to the next phase only when the owner says so.

## Hard rules

- No redesign mid-phase. A design change is a plan amendment plus a decision record,
  visibly — not quiet improvisation.
- A blocked phase (a missing decision, a broken assumption) is logged as blocked, left
  `in progress`, and you stop. Do not guess.
- If the design changed, `docs/ARCHITECTURE.md` changes in the same phase.
- What only the owner may do — send something to people, throw a switch, spend money,
  touch production — is never done for them, however clearly it is the next step.
