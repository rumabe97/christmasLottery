# Implementation Plan: Live checker

**Branch**: `001-live-checker` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

> **Purpose**: how project 001 is built. **Audience**: the owner, the executor and the
> reviewers. **Committed**: yes. **Maintained by**: `/plan-project`; amended by
> `/execute-project` when the work diverges.

## Summary

Every ticket is checked in the browser by `packages/lottery-engine` against a normalised
`DrawSnapshot`. The snapshot comes from `GET /api/draw`, a route handler in `apps/web` that
reads the community RTVE feed server-side, validates it and caches it for 30 s. While the draw
is in progress and the tab is visible, the page asks again every 30 s. The engine derives every
prize from the 13 top prizes (approximations, hundreds, endings, refund) and takes only the
pedrea from the feed. The feed's per-number totals are then used as a cross-check, not as the
source of amounts. When the feed fails, the person can type the 13 top prizes; they are kept on
the device and the feed takes over again when it answers.

The rules were verified before planning (research §2): they reproduce the official 2024 and
2025 lists for all 100,000 numbers with zero mismatches.

## Technical Context

**Language/Version**: TypeScript 6.0 (decision 0005), Node ≥ 24.
**Primary Dependencies**: Next.js 16.5 App Router, React 19.3, zod 4.6. No new dependency.
**Storage**: `localStorage` only. It holds the tickets (existing) and the hand-entered prizes
(new key `christmas-lottery:manual-draw:v1`).
**Testing**: Vitest (engine ≥ 95 % coverage, web ≥ 90 %); Playwright against a local stub of the
feed; the domain evaluator's replay of 2024 and 2025.
**Target Platform**: browsers on phone and desktop; Vercel Hobby (Node runtime) for the route.
**Project Type**: web app with a pure TypeScript package.
**Performance Goals**: all tickets re-checked within 50 ms of a snapshot arriving (SC-003 allows
2 s). The `/api/draw` body stays under 25 KB gzipped (the 13 top slots plus about 1,800 pedrea
numbers).
**Constraints**: public pages stay static; client JS stays under the 260 KB budget. The upstream
feed is fetched at most once per 30 s for every visitor, through the shared cache.
**Scale/Scope**: one owner and their family; a handful to tens of tickets; one draw a year.

## Constitution Check

| Principle | Verdict |
| --- | --- |
| I. Safety and privacy | Pass. The draw route takes no input and returns public data; no ticket leaves the device (e2e asserts it). |
| II. Official way, clean code | Pass. A route handler with `fetch` cache options, as the Next.js docs describe; the engine stays pure. |
| III. One design system | Pass. The breakdown lives on the existing décimo with tokens only; reviewed with `apple-web-design`. |
| IV. Accessible | Pass. Status changes go through one polite live region; highlight motion is skipped under reduced motion. |
| V. Found and fast | Pass. The page stays prerendered; results load on the client after first paint. |
| VI. Machines first, real data | Pass. The evaluator replays real 2024 and 2025 lists; e2e uses recorded feed states. |
| VII. Dependencies | Pass. None added. |
| VIII. The least that guarantees | Pass. Routing below. |
| IX. The owner decides | Pass. The Vercel project, the merges and production are the owner's. |
| X. Record | Pass. Decision 0006 (how the feed is reconciled) is written now. |
| Product invariants 1–5 | Pass. Each has a test (Workspace Sections). |

Re-checked after design: no change.

## Project Structure

### Documentation (this feature)

```text
specs/001-live-checker/
├── spec.md · plan.md · research.md · data-model.md · quickstart.md
├── contracts/draw-api.md
├── tasks.md
└── LOG.md
```

### Source Code (repository root)

```text
packages/lottery-engine/
├── src/prizes.ts            # the 2026 programme: categories and amounts per décimo, in cents
├── src/slots.ts · draw.ts   # DrawSlots · DrawSnapshot schemas
├── src/manual.ts            # ManualDraw schema; mergeManual (groups, draw year)
├── src/check.ts             # checkNumber → PrizeLine[]
├── src/money.ts · share.ts · tax.ts   # exact cents; gross share; net of the withholding
├── src/result.ts · totals.ts          # checkTicket → TicketResult; totals
├── src/feed-files.ts · feed-list.ts · feed-status.ts · reconcile.ts · feed.ts   # parseFeed
├── src/replay.ts            # the evaluator's comparison over 100,000 numbers
├── src/*.test.ts
├── fixtures/navidad-2024/ · fixtures/navidad-2025/   # recorded feed files (public results)
├── fixtures/navidad-2025-partial/                    # a mid-draw state
└── scripts/evaluate.ts      # pnpm --filter @christmas-lottery/lottery-engine evaluate
apps/web/
├── src/app/api/draw/route.ts         # GET, cached 30 s, no input
├── src/lib/draw-source.ts            # server-only: fetch the four feed files, parseFeed
├── src/lib/use-draw.ts               # polling while in progress and visible
├── src/lib/manual-draw-storage.ts    # hand-entered slots on the device
├── src/components/DrawStatus/        # status, last update, provisional notice, live region
├── src/components/Ticket/            # breakdown, highlight, muted state
├── src/components/TicketBoard/       # totals
├── src/components/ManualDraw/        # 13-slot form
├── src/i18n/dictionaries/*.ts        # new keys; plural forms via Intl.PluralRules
└── e2e/feed-stub.mjs · e2e/live.spec.ts · e2e/manual.spec.ts
```

**Structure Decision**: the rules, the feed parsing and the reconciliation are pure, so they
live in the engine (backend), where the unit tests and the evaluator reach them. `apps/web`
(frontend) only fetches, caches, polls and shows.

## Workspace Sections

**Contract**: [contracts/draw-api.md](./contracts/draw-api.md). `GET /api/draw` takes no
parameters and no body. It returns `DrawSnapshot` JSON, or `503 {code: "draw_unavailable"}`
when the feed fails validation or is unreachable. What must NOT be possible: sending a ticket
anywhere; a prize amount coming from anywhere but the engine; a partly valid feed answer being
used. New translation keys are listed in the contract.

**Invariants touched**:
- Product invariant 1: `check.test.ts` covers every category and the edge numbers. The evaluator
  fails on any mismatch with the official 2024 and 2025 lists.
- Product invariant 2: `e2e/live.spec.ts` records every request the page makes and asserts that
  none carries a ticket's number or a body.
- Product invariant 3: `tax.test.ts` and `check.test.ts` use only integer cents and assert
  rounding happens once, in `formatEuros`.
- Product invariant 4: e2e asserts the provisional notice is present whenever amounts are shown.
- Product invariant 5: `feed.test.ts` feeds a malformed file, a wrong year and a slot out of
  range; each must give no snapshot. A route test asserts the 503.
- Security invariants: nothing internal reaches a response. The 503 carries only a code, and the
  route never logs the upstream body.

**What somebody sees**: the existing page gains:
- a draw-status band at the top (not started with its start time / in progress / finished),
  showing the last update and the provisional notice;
- on each décimo, its prize lines with the amount per décimo, then "your share" gross and net,
  a gold highlight when it wins and a muted look when it does not;
- totals in the board heading;
- the manual-entry form, opened from the status band when the feed fails.

Reviewed with `apple-web-design` and `/local-probe` at 320, 390 and 1280 px, light and dark,
all five languages. The public page stays static; results are fetched on the client after first
paint, so SEO and Lighthouse are unaffected.

**Data**: no migration. A new localStorage key `christmas-lottery:manual-draw:v1`, validated on
read. The tickets key is unchanged.

**Legal**: nothing new is collected or shared. Reading a third party's public feed is the only
external call; the footer already says tickets stay on the device. No `legal` review is
needed. One caution: the feed is a community republication, so the notice says results are
provisional and not official (product invariant 4).

**Owner's acts**:
1. Create the Vercel Hobby project from the repository (root `apps/web`) and set
   `NEXT_PUBLIC_SITE_URL` (`docs/reference/deployment.md`).
2. Merge each phase's pull request.
3. Tomorrow before 09:00, open the production URL on the phone and add the real tickets.

## Complexity Tracking

None.
