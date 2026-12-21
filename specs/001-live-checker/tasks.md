# Tasks: Live checker

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/draw-api.md](./contracts/draw-api.md)

> **Purpose**: the phases of project 001 and their status — the only place it lives.
> **Audience**: the owner and `/execute-project`. **Committed**: yes. **Maintained by**: the
> executor.

**Deadline**: in production before 2026-12-22 09:00 Europe/Madrid. Phases 1–2 are the minimum
for the draw. Phase 3 is the safety net, and Phase 4 is the go-live.

## Phase 1 — The prize engine and the feed parser (US1 core, FR-001/002/003/008/009)

- [x] done — PR #1

**Dispatch**: backend · opus @ medium · /execute-project 001 phase 1. Then domain-evaluator
(sonnet) runs the replay, and quality-reviewer (opus @ high) scores it.

- [x] T001 [US1] `packages/lottery-engine/src/prizes.ts`: the categories and their amounts per
  décimo in cents (research §1).
- [x] T002 [US1] `src/slots.ts`, `src/draw.ts`, `src/manual.ts`: the zod schemas for `DrawSlots`,
  `DrawSnapshot` and `ManualDraw`; `mergeManual` (data-model).
- [x] T003 [US1] `src/check.ts`: `checkNumber(number, snapshot) → PrizeLine[]` with the rules of
  research §2, including wrap-around and "not the number itself". `checkTicket` returns a
  `TicketResult` with the exact share. `totals`.
- [x] T004 [P] [US1] `src/tax.ts`: the withholding on the part above 40,000 € per décimo,
  prorated to the share.
- [x] T005 [US1] `src/feed.ts`: `parseFeed(files)` validates the four files, maps the status
  (research §3), reads the slots (`-1` → null), and derives the pedrea and the unreconciled
  numbers (decision 0006). Anything invalid gives no snapshot.
- [x] T006 [P] [US1] Fixtures: the recorded 2024 and 2025 final feeds and one 2025 mid-draw
  state, under `packages/lottery-engine/fixtures/`.
- [x] T007 [US1] Tests: `check.test.ts` covers every category, 00000/99999 wrap, a number
  winning several categories, 5 € and 60 € shares, and the 40,000 € boundary.
  `feed.test.ts` covers malformed, wrong year, out-of-range slot, too many unreconciled, and
  the partial state. Coverage ≥ 95 %.
- [x] T008 [US1] `scripts/evaluate.ts` and the `evaluate` script: replay every fixture year
  over 100,000 numbers against the official totals; exit 1 on any mismatch.

**Verify**: `pnpm --filter @christmas-lottery/lottery-engine test:coverage` ·
`pnpm --filter @christmas-lottery/lottery-engine evaluate` → 0 mismatches in both years ·
`pnpm gate`.
**Gates**: owner-approves: the pull request.

## Phase 2 — Live results on every décimo (US1 display, US2, US4; FR-003–006, 010–012)

- [x] done — PR #3 (PR #2 was merged into the phase 1 branch after #1 had landed; #3 carried it to `main`)

**Dispatch**: /team — frontend · opus @ medium (route, hook, components, dictionaries) ∥
tests · sonnet (stub and e2e, from the contract). Then accessibility (sonnet) and
quality-reviewer (opus @ high). /execute-project 001 phase 2.

- [x] T010 [US2] `apps/web/src/lib/draw-source.ts` (server-only): fetch the four files with
  `cache: "no-store"` (the route calls `connection()`; the CDN caches 15 s) and an 8 s timeout,
  then `parseFeed`.
- [x] T011 [US2] `apps/web/src/app/api/draw/route.ts`: GET; 200 or 503 per the contract, with
  its headers; no input read.
- [x] T012 [US2] `src/lib/use-draw.ts`: fetch on mount; poll every 30 s while it may change and
  the tab is visible; refetch when the tab becomes visible; stop at `final` (research §4).
- [x] T013 [P] [US2] `src/components/DrawStatus/`: status, start time, last update, the
  provisional notice, and one polite live region that announces only changes to a ticket's
  result.
- [x] T014 [US1] `src/components/Ticket/`: the prize lines (per décimo), the share gross and
  net, the won highlight (motion off under reduced motion), and the nothing, pending and
  unknown states.
- [x] T015 [US1] `src/components/TicketBoard/`: totals (gross, net, count won) and "may grow"
  while not final.
- [x] T016 [P] [US4] Dictionaries: the contract's keys in es, en, ca, gl and eu; `{one, other}`
  plurals through `Intl.PluralRules` in `src/i18n/format.ts` (with tests).
- [x] T017 [P] [US2] `apps/web/e2e/feed-stub.mjs`: serves a fixture state chosen by the test;
  the Playwright config points `DRAW_FEED_URL` at it.
- [x] T018 [US1/US2] `e2e/live.spec.ts`:
  - not started → no prizes;
  - partial → a ticket shows its prize without a reload;
  - final → polling stops;
  - feed down → 503 and the "unavailable" band;
  - the provisional notice is always shown with amounts;
  - no request carries a ticket.
- [x] T019 Design review (`apple-web-design`) and `/local-probe` at 320, 390 and 1280 px,
  light and dark, five languages; P0 and P1 fixed.

**Verify**: `pnpm gate --full` (includes e2e, budget, static and contrast) · the quickstart's
steps 2–3.
**Gates**: owner-approves: the pull request; human-verify: the page on the owner's phone
against the 2025 stub.

## Phase 3 — Enter the top prizes by hand (US3; FR-007)

- [x] done — PR #3

**Dispatch**: frontend · sonnet @ medium (the contract and `mergeManual` are complete) ∥
tests · sonnet. Then quality-reviewer (opus @ high). /execute-project 001 phase 3.

- [x] T020 [US3] `src/lib/manual-draw-storage.ts`: read and write
  `christmas-lottery:manual-draw:v1`, validated, with tests.
- [x] T021 [US3] `src/components/ManualDraw/`: 13 labelled five-digit fields grouped by
  category; save and clear; opened from the status band when the feed is unavailable, and
  always reachable.
- [x] T022 [US3] `use-draw` applies `mergeManual`; tickets are marked "entered by hand"; the
  band says when the results replaced a hand entry.
- [x] T023 [US3] `e2e/manual.spec.ts`: feed down → enter the first prize → the lines appear;
  feed back with a different value → the feed wins and the notice appears.
- [x] T024 Design review and probe, as in T019.

**Verify**: `pnpm gate --full` · quickstart step 4.
**Gates**: owner-approves: the pull request.

## Phase 4 — Go live (SC-005)

- [ ] in review — PR #6 (the phone check before 09:00 is the owner's)

**Dispatch**: lead only, haiku-level work (docs and checks) · /execute-project 001 phase 4.

- [x] T030 `docs/reference/deployment.md` and `workspace.config.json` `production.pages`:
  the production URL the owner gives.
- [x] T031 `WEB_URL=<url> pnpm smoke`, plus `curl <url>/api/draw` → 200 with
  `status: "not_started"` and `year: 2026`.
- [x] T032 `docs/ROADMAP.md` and `docs/PRODUCT.md` updated; the project's LOG closed.

**Gates**:
- owner-gated: create the Vercel project, set `NEXT_PUBLIC_SITE_URL`, merge each phase.
- human-verify: on the phone before 09:00, the band shows the start time, and the real tickets
  are entered.

## Coverage of the specification

| Acceptance scenario | Phase |
| --- | --- |
| US1 1–5 (prizes, shares, net) | 1 (rules), 2 (display) |
| US1 6–8 (nothing, highlight, totals) | 2 |
| US2 1–5 (status, live, background tab, final, provisional) | 2 |
| US3 1–3 (manual entry and takeover) | 3 |
| US4 1 (plurals) | 2 |
| SC-001 | 1 (evaluator) · SC-002/003 2 · SC-004 3 · SC-005 4 |

## Dependencies

Phase 1 → 2 → 3 → 4. Phase 2's T013, T016 and T017 can start while Phase 1 is in review, since
they need only the contract. If time runs short, Phase 3 can ship after 09:00: the feed is
live by then and Phase 2 already says when results are unavailable.
