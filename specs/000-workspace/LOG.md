# Log — workspace tasks

> **Purpose**: the standing record of work too small for a project — a fix batch, a
> configuration sync, a polish round — and of post-ship work on delivered projects (with a
> link back to them). **Audience**: the owner and agents researching history.
> **Committed**: yes. **Maintained by**: whoever does the task, one dated entry each,
> newest last. Not a reading list: read it when researching history, never "for context".

<!-- ## YYYY-MM-DD — what was done
- Why, what changed (paths), how it was verified, the pull request. -->

## 2026-12-22 — donations, playing a number again, editing a ticket
- Why: the owner's requests on draw day, after project 002 closed: a slip's donation counts in what was spent but not in a prize; a number can be played more than once; a ticket can be edited (wager, donation, copies). Decisions in `docs/decisions/LOG.md`.
- What: engine `donationCents`, `copies` and `spentCents` (`packages/lottery-engine/src/ticket.ts`, `result.ts`, `prize-types.ts`, `balance.ts`); web donation field, add-again store, inline edit and three card actions (`apps/web/src/components/TicketForm`, `TicketBoard`, `lib/repeat-ticket.ts`, `lib/ticket-input.ts`); charts and balance now measure against spent; e2e `donations.spec.ts`.
- Executor: lead with backend-low (sonnet), frontend (opus), tests (sonnet); accessibility probe and quality-reviewer.
- Verified: full gate green (e2e 152/152, contrast 224 pairs). Not seen: a real phone, a screen reader.

## 2026-12-22 — hotfix: the 2026 results list carries a year key
- Why: on draw morning production answered `draw_unavailable`: the feed's `LoteriaNavidad.json` gained a `year` key the list schema refused, so no device saw results. What: `packages/lottery-engine/src/feed-files.ts` accepts it, `feed-list.ts` skips it, a unit test. Verified against the live files fetched at 09:46 and in production after the merge (PR #13).

## 2026-12-22 — copies in the add form
- Why: the owner asked for the copies field when adding a number, not only when editing. What: the add form, the inline edit and the preview share one amounts component with wager, donation and copies (`apps/web/src/components/TicketForm/AmountFields.tsx`, `lib/ticket-copies.ts`). Executor: frontend (opus), tests (sonnet).
- Verified: full gate green (e2e 166/166 on desktop and Pixel 7); probe of 60 combinations (five languages, 320 to 1440, 200 % text, light, dark, Christmas) with no finding. Not seen: a real phone, a real screen reader, browser text-only zoom.

## 2026-12-22 — hotfix: the results feed's list lags its summary
- Why: production's results route answered 503 from about 10:30 local. The feed's summary already held the 1st and 2nd prizes while its list still lacked their refund, endings and hundreds on 106 numbers, so they counted as unreconciled, passed the limit of 50 and the whole answer was refused.
- What: `packages/lottery-engine/src/reconcile.ts` reads a list total that some of the derived lines make as the list not having caught up, and one that some of them plus a pedrea prize make as a pedrea number. Executor: lead.
- Verified: the live feed files of 10:32 parse to a snapshot with 788 pedrea numbers and none unreconciled; engine tests 126/126, the 2025 replay still has no mismatch.

## 2026-12-22 — top prizes table and folding zones
- Why: the owner asked for a table to see whether the top prizes (Gordo to the fifths) have come out, and to fold the page's big zones because scrolling costs a lot. The owner placed the table below their tickets.
- What: `apps/web/src/components/TopPrizes` (amounts from the engine's `PRIZE_PER_DECIMO_CENTS`, a row marked when the number is the device's, the pedrea count, an unread state when no answer has been read), `apps/web/src/components/Zone` and `lib/zones.ts` (native disclosures, choices kept on the device, folded before the first paint by the head script). A real-click toggle defect was caught by e2e before release. Executor: frontend (opus), tests (sonnet), accessibility probe and quality-reviewer.
