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
