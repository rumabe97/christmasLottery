# Log — Live checker

> **Purpose**: what actually happened while this project was executed — evidence,
> deviations, decisions and what the next phase must know. **Audience**: the owner and the
> next agent. **Committed**: yes. **Maintained by**: the executor, one entry per phase,
> appended in the same change as the work. A closed project's log is never reopened.

## Phase 1 — The prize engine and the feed parser (2026-12-21)

- **Executor**: backend (opus, medium) wrote the engine in its own worktree; the lead copied it
  into the tree and fixed the review's findings. Reviewed by quality-reviewer (opus, high).
- **Result**: done, pending the owner's review.
- **Evidence**:
  - `pnpm --filter @christmas-lottery/lottery-engine test:coverage`: 103 tests, 100 % statements and branches.
  - `pnpm --filter @christmas-lottery/lottery-engine evaluate`, over 100,000 numbers per year:
    - navidad-2024: 0 mismatches (pedrea 1,794);
    - navidad-2025: 0 mismatches (pedrea 1,793);
    - navidad-2025 mid-draw: 0 mismatches (1,605 pedrea so far, 0 unexplained);
    - 2026 not started: nothing drawn.
  - The evaluator exits 1 when a rule is wrong (checked with the refund set to 2,001 cents).
  - `node .claude/skills/release/scripts/gate.mjs`: green.
  - The tax rule and its proration were checked against the Agencia Tributaria's IRPF manual.
- **First review: FAIL**, with two P1s, both fixed and tested:
  - Hand-entered 4th and 5th prizes merged by position, so a number could be paid twice.
    They now merge as groups, and a number typed twice is refused.
  - A summary with a recent timestamp could pass last year's numbers as this year's. Results
    older than the draw's start are now ignored.
  - Also fixed:
    - the tax-law citation;
    - `mergeManual` takes the draw year;
    - "nothing" is said only once the feed has finished;
    - the list is validated even before the draw;
    - `NUMBER_COUNT` is defined once.
- **Not seen**: a feed that rewrites its summary after 09:00 with a fresh timestamp but last
  year's numbers would pass as 2026 in progress (never observed). Also a live 2026 draw (the feed holds only the not-started state today). The meaning
  of feed statuses 2 and 3 is still a hypothesis.
- **Deviations from plan**:
  - The engine has more files than planned (one idea per file); plan.md's structure is amended.
  - Spec US1 scenario 1 is corrected: the first prize's number takes no refund, as the 2025
    list shows.
  - Decision 0006's consequences are corrected to what was measured: a list out of step with
    its slots is accepted, with unexplained numbers shown as unknown and early hundreds or
    endings read as pedrea at the right amount for one refresh.
- **Decisions**: [0006](../../docs/decisions/0006-feed-reconciliation.md).
- **Climbs**: none.
- **Notes for the next phase**:
  - `parseFeed(files, drawYear)` and `mergeManual(feed, manual, drawYear)` need the draw's
    year from the caller (the engine reads no clock).
  - When the route answers 503, the page keeps the last good snapshot.
  - Prize amounts are not exported: the UI formats `TicketResult` with `roundCents` and never
    computes an amount.
  - `packages/lottery-engine/fixtures/` is in `.prettierignore`, so the recorded files stay
    byte-identical.
