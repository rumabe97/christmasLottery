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

## Phase 2 — Live results on every décimo (2026-12-21)

- **Executor**:
  - frontend (opus, medium) built the route, the polling, the components and the dictionaries;
  - tests (sonnet) built the feed stub and `e2e/live.spec.ts`;
  - accessibility (sonnet) ran the probe; quality-reviewer (opus, high) scored the phase;
  - the lead fixed the review findings.
- **Result**: done, in draft PR #2 (stacked on #1).
- **Evidence**:
  - `node .claude/skills/release/scripts/gate.mjs --full` is green, e2e included. The live
    suite covers:
    - pending → won without a reload;
    - the final list and its totals;
    - the feed down, with the 503 `no-store`;
    - the 200 cache header;
    - a hidden tab sending no request and catching up when visible;
    - no request carrying a ticket.
  - The probe covered 5 languages × 320, 390 and 1280 px × light and dark, with no overflow at
    normal text size. The live region announced exactly one win over a partial → final
    sequence. Reduced motion stops the win animation.
- **Reviews**:
  - Accessibility: one P0 (the Basque header clipped at 320 px with 200 % text) and two P1s (a
    ticket's number never reached a screen reader; the light-mode won ring at 1.7:1). All three
    are fixed.
  - Quality: FAIL at correctness 7, then fixed:
    - the e2e is no longer pinned to 2026;
    - the headers are asserted;
    - the hidden-tab test is added;
    - the Basque date reads "abenduaren 22a";
    - the CDN cache drops to 15 s so SC-002 holds;
    - a failing feed is now announced politely;
    - the status lines no longer wrap before their dot.
- **Not seen**: a real phone with VoiceOver or TalkBack, and a live 2026 draw.
- **Deviations from plan**:
  - The route uses `connection()` + `no-store` instead of `fetch` revalidation (Cache
    Components), and the CDN caches 15 s, not 30. The contract and research §4 are amended.
  - Polling continues while the list is `finished` (provisional).
  - The provisional notice stays even on the final list: the feed is a republication, not the
    official list (product invariant 4).
- **Decisions**: none new.
- **Notes for the next phase**:
  - `DrawStatus` has an `action` slot for the hand-entry button.
  - There are two polite live regions; the page's only `role="status"` is the undo notice.

## Phase 3 — Enter the top prizes by hand (2026-12-21)

- **Executor**:
  - frontend (sonnet, medium) built the storage, the form and the merge;
  - tests (sonnet) wrote `e2e/manual.spec.ts`;
  - accessibility (sonnet) ran the probe; quality-reviewer (opus, high) scored the phase;
  - the lead fixed the findings.
- **Result**: done, in draft PR #3 (stacked on #2).
- **Evidence**:
  - `node .claude/skills/release/scripts/gate.mjs --full` is green, with 44 end-to-end tests.
  - The engine has 104 tests and the web 50, each at 100 % lines.
  - The probe covered 5 languages × 320, 390 and 1280 px × light and dark, in every form
    state, with no overflow and no target under 44 px. At 200 % text, /eu and /gl fit.
- **Reviews**:
  - Quality FAIL; fixed:
    - P1: an entry saved before the draw's start is now ignored (engine, with a test, and an
      e2e case), so a test tonight never pays tomorrow;
    - last year's entry never fills the form;
    - "nothing typed" is unit-tested;
    - Clear is offered only when something is stored, as a quiet action beside the intro, so
      no two buttons stack;
    - the field grid lines up;
    - the toggle is always quiet, so the page keeps one filled button;
    - AGENTS.md is updated;
    - the engine exports `slotsFromRecord` and `drawnNumbers` instead of the web copying them.
  - Accessibility; fixed:
    - P0: a won ticket clipped at 200 % text (the décimo's grid track can now shrink);
    - P1: saving and clearing are announced;
    - P1: the replaced notice sits in a polite region;
    - P2: closing the panel keeps what was typed.
- **Not seen**: a screen reader on a real phone.
- **Deviations from plan**: the rule that a hand entry counts only from the draw's start is
  new (data-model.md § ManualDraw amended).
- **Notes for the next phase**: the production URL is the owner's; the go-live checks run
  against it.

## Phase 3 — follow-up before the merge (2026-12-21)

- The quality re-score found the hand-entry form starting empty after a reload, so a new save
  would have overwritten what was typed earlier. Now the form restarts from the stored entry,
  and an e2e case covers it.
- The accessibility re-probe found two problems, both fixed:
  - P0: a won ticket clipped at 200 % text at 320 px. A card under 20rem now trims its padding
    and its headline amount. The lead measured all five languages in light and dark, and no
    element passed the card's edge.
  - P1: focus was lost after clearing. It now moves to the toggle, and an e2e case covers it.
- The owner merged PR #1 and PR #2 at 21:30. PR #2 landed on the phase 1 branch, not on
  `main`, so PR #3 was retargeted to `main` and carried phases 2 and 3. The lead merged it
  at the owner's go-ahead ("merge all three in order"), with checks and end-to-end green.

## Phase 4 — Go live (2026-12-21)

- **Executor**: the lead.
- **Result**: done; PR #6 holds the documents. The phone check is the owner's.
- **Evidence** (against https://christmaslottery.vercel.app, about 22:00 Madrid time):
  - `WEB_URL=https://christmaslottery.vercel.app node scripts/smoke.mjs`: 9 of 9 answers right.
  - `curl https://christmaslottery.vercel.app/api/draw`: 200, `year: 2026`,
    `status: "not_started"`, `startsAt: 2026-12-22T09:00:00+01:00`.
  - The canonical URL and the sitemap point at the production origin.
  - Production serves the hand-entry button, so phase 3 is live.
- **Not seen**:
  - the live 2026 draw itself;
  - the page on a real phone, which needs the owner before 09:00;
  - VoiceOver or TalkBack.
- **Owner's, still open**:
  - branch protection and the `SMOKE`/`WEB_URL` repository variables
    (`docs/reference/deployment.md` § 7);
  - the legal review.
- **Project 001 is closed**, apart from the phone check on the morning of the draw.

## Final review of what is live (2026-12-21)

- The accessibility probe ran on `main` at c62c08f: 312 screens (5 languages × 320, 390 and
  1280 px × light and dark, in every draw and hand-entry state, plus 200 % text). It found no
  P0 and no P1, and two P2s, both fixed in PR #7:
  - a win produced by a hand entry was never announced, because there was no check before the
    save; a save now counts as news, and an e2e case covers it;
  - at 200 % text, amounts broke inside their digits (`400.000,` / `00 €`); container queries
    now size the totals and the décimo's breakdown so the digits stay together.
- The lead measured every `dd` holding an amount, character by character, at 320 px with
  200 % text, in all five languages: no break inside a number, and no element past its card.
- Quality's final score found one more (P2, introduced by the fix above): after clearing a hand
  entry, the old win was announced again once the "cleared" notice expired. The live region's
  logic now lives in `lib/announcements.ts` (`nextHeard`) with unit tests for the save, the
  first load and the clear, and an e2e line checks the clear.

## Human verification (2026-12-21)

- The owner tested the production web on a real phone: confirmed by the owner on 2026-12-21.
