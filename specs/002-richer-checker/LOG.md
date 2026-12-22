# Log — Richer checker

> **Purpose**: what actually happened while this project was executed — evidence,
> deviations, decisions and what the next phase must know. **Audience**: the owner and the
> next agent. **Committed**: yes. **Maintained by**: the executor, one entry per phase,
> appended in the same change as the work. A closed project's log is never reopened.

## Phase 1 — Balance, language and theme (2026-12-21)

- **Executor**:
  - the lead wrote `balance()` (T001) and the review fixes;
  - frontend (opus @ medium) built T002–T006;
  - tests (sonnet) wrote `balance.spec.ts` and `header.spec.ts`;
  - accessibility (sonnet) ran the probe;
  - quality-reviewer (opus @ high) scored the phase.
- **Result**: done; in review on its pull request.
- **Evidence**:
  - The full gate is green.
  - Contrast: 144 pairs, measured in the default and Christmas palettes, light and dark.
  - The probe ran 504 captures with 0 overflow and 0 targets under 44 px. It covered 3 states ×
    5 languages × 320, 390 and 1280 px × 6 theme and scheme combinations, plus 200 % text and
    every menu open. It saw no theme flash with the app's script blocked.
- **Reviews and what was fixed**:
  - The menu buttons now use the interactive edge, say whether they are open
    (`aria-expanded`), and the theme button names the current theme.
  - At 200 % text the narrow menu rows keep their words whole.
  - Storage errors no longer break the theme hook.
  - The engine's `Balance` carries `won`, so `totals()` is not called a second time.
  - A share above 100 % shows no decimals.
  - The footer names only the theme until the history arrives in phase 2.
  - The contrast check also measures the focus ring and the warning text.
  - An e2e case covers the even balance and the share recovered.
- **Not seen**: VoiceOver or TalkBack reading the menus; a real phone.
- **Deviations from plan**: the menus use the platform's popover instead of a `<details>`.
  It needs no script either, and nothing can clip it.
- **Decisions**: [0007](../../docs/decisions/0007-theme-choice.md).
- **Notes for the next phase**:
  - The engine's `byPrizeType` is ready on `002-richer-checker-phase-2-engine`.
  - When the history ships, the footer sentence names it again.
- Quality's second pass found the two header buttons stacked at 320 px with 200 % text (P2).
  Under a 12rem header, measured with a container query so it follows any text size, they keep
  their icons and hide their words visually. The lead measured es, eu, gl, ca and en at 320 px,
  at 100 % and 200 %: both buttons sit on one row, and nothing overflows. At 200 % the balance's
  amounts step down, so the "€" stays with its number.

## Phase 2 — the charts

- **Executor**: frontend (opus @ medium) for T011–T014 and the probe fixes; tests (sonnet) for
  T015; the lead merged, scoped two older e2e locators to the board and to a hydrated menu,
  fixed quality's F1–F8 and added the charts' contrast pairs.
- **Evidence**: full gate green, with e2e at 96 tests across desktop and phone and 164 contrast
  pairs in default and christmas, light and dark. Client JS is 230.3 KB of 260.
  - Accessibility probe of a0b268a: 559 captures, no overflow, no clipped box and no small
    target. Its P0 (the ring's share crossing the arc at 200 % text) and its P1s (tables split
    mid-word, contrast on the selected ground, hidden tables widening the body) are fixed.
  - The lead re-measured at 320 px, 100 % and 200 %, in es, eu and en: the share's farthest
    corner sits inside the inner ring (50 px against a 64 px hole at 200 %), and the body is
    320 px wide.
- **Decisions**:
  - The history records a point when the draw changes, never when a ticket is added or removed
    (spec, edge cases).
  - At 200 % on a phone, a shown table scrolls sideways inside its own named region. This is
    the reflow exception for data tables.
- **Not seen**: a real screen reader, Windows High Contrast for real (only Chrome's emulation),
  and a real phone.

## Phase 3 — a page that feels alive

- **Executor**: frontend (opus @ high, `apple-web-design`) for T020–T023, the returning-device
  layout and quality's four findings; tests (sonnet) for T024 (`motion.spec.ts`); the lead
  merged, measured the backdrop glows' contrast pairs and kept the add button's word whole at
  200 % text.
- **Evidence**: full gate green, with e2e at 116 tests, 220 contrast pairs and 232.6 KB of client
  JS. Lighthouse mobile on `/es` scored 98, 100, 100 and 100 (LCP 0.9 s, CLS 0).
  - Accessibility probe of 255d3fa: 222 captures, with no overflow, no clipped box, no small
    target and no stacked filled buttons. The burst fires once while watching and never on a
    reload. Under reduced motion nothing moves. Focus holds through a reorder.
  - Quality: PASS.
- **Decisions**:
  - A device that already holds tickets is marked before the first paint (`html[data-holding]`),
    and the results lead the page there.
  - The board orders by winnings during the draw, but holds still while focus is inside it.
- **Accepted P2s**: on a returning phone the burst can happen below the fold, since the balance
  and the live region already say "won"; and a reorder after focus leaves the list is not
  announced.
- **Note**: commit dc9914d says it merges the fixes and the motion suite, but it carries only the
  `productPaths` line; the merge itself is 255d3fa.
- **Not seen**: a real screen reader, true Windows High Contrast, and the owner's phone.
