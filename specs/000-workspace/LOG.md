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
