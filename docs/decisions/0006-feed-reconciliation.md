# 0006 — Derived prizes from our rules, pedrea from the feed, totals as a cross-check

> **Purpose**: record how results from the community feed become prizes. **Audience**: anyone
> touching `packages/lottery-engine/src/feed.ts` or `check.ts`. **Committed**: yes.
> **Maintained by**: backend.

- **Date**: 2026-12-21 · **Decided by**: the lead, while planning project 001; the owner
  approves with the plan.
- **Context**: the feed gives the 13 top prizes by slot and a per-number total for every
  prized number, per series in euros. It does not list the pedrea separately. Taking the totals
  as amounts would put a third party's arithmetic on screen. Taking only the 13 top prizes would
  miss the pedrea.
- **Decision**:
  - The engine derives every category from the 13 slots.
  - The pedrea is the set of numbers whose official total exceeds the derived total by exactly
    one pedrea prize.
  - Any other residual marks that number unknown. Above 50 such numbers, the whole snapshot is
    refused.
  - Proven on the 2024 and 2025 final lists: 0 unexplained numbers.
- **Consequences**:
  - Amounts on screen are always the engine's (product invariant 1).
  - A list out of step with its slots is refused only when more than 50 numbers cannot be
    explained, or the pedrea passes 1,794. A number the slots cannot explain shows as unknown. A
    hundred or ending published before its slot reads as pedrea for that refresh, at the right
    amount. A slot ahead of the list is trusted.
  - Only numbers present in the list are cross-checked; a winner the list omits keeps the
    engine's amount.
  - If the programme changes, `prizes.ts` changes and the replay of that year's list proves it.
