# Decisions log

> **Purpose**: dated one-line decisions below the bar of a full record — who decided, what,
> and why in a clause. A decision that constrains future work gets its own
> `NNNN-slug.md` (copy `TEMPLATE.md`) and a line here pointing at it. **Audience**: agents
> and the owner. **Committed**: yes. **Maintained by**: agents, as decisions land; newest last.

<!-- - YYYY-MM-DD — (owner) What was decided, because why. → 0001 when it has a record. -->

- 2026-12-21 — (owner) Next.js as the only surface. → 0001
- 2026-12-21 — (owner) Tickets stay on the device; no accounts, no database. → 0002
- 2026-12-21 — (owner) Results from the public feed plus our own prize engine, with manual fallback. → 0003
- 2026-12-21 — (owner) Vercel Hobby. → 0004
- 2026-12-21 — (lead) TypeScript held at 6.0 for typescript-eslint. → 0005
- 2026-12-21 — (owner) Languages es (default), en, ca, gl, eu; prizes shown gross and net; repository private.
- 2026-12-21 — (lead) No theme switch: the scheme follows the device (light-dark tokens); brand remapped to the draw's red, the décimo in amber.
- 2026-12-21 — (lead) @types/node pinned to 24, the Node line the host runs and the engines floor.
- 2026-12-21 — 0006: prizes derived by the engine, pedrea taken from the feed, totals as a cross-check (project 001 planning).
- 2026-12-21 — 0007: the theme is a choice kept on the device, applied before the first paint; replaces "No theme switch" (project 002 planning).
- 2026-12-22 — (owner) A donation is entered beside what is played (as a participation slip prints them); it counts in what was spent, never in a prize.
- 2026-12-22 — (owner) A number held several times: an "add again" control that makes another card, and a copies count on one card; each copy is its own slip, so tax and its 40,000 € exemption are worked out per slip.
- 2026-12-22 — (lead) Donation and copies join the stored ticket with defaults (0, 1) under the same storage key, so tickets saved before keep working during the live draw.
- 2026-12-22 — (owner) No second results source during the 2026 draw: the feed is slow (about 20 min a step), not stalled, and the only usable second source (RTVE's widget) has slots only and a reserved-rights notice; manual entry covers the gap. Proposal kept in `docs/reference/architecture/0001-second-results-source-2026-12-22.md`.
- 2026-12-22 (lead) Every amount and count is grouped from four digits in every language (`useGrouping: 'always'`, `apps/web/src/i18n/format.ts`): Node and the browser disagreed on grouping four-digit numbers in eu and gl, which broke hydration on every load. Spanish usage leaves them ungrouped outside tables; one rule everywhere was preferred to a mismatch.
