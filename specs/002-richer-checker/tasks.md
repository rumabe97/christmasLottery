# Tasks: Richer checker

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [data-model.md](./data-model.md)

> **Purpose**: the phases of project 002 and their status — the only place it lives.
> **Audience**: the owner and `/execute-project`. **Committed**: yes. **Maintained by**: the
> executor.

**Publishing**: each phase is merged and published as soon as it passes its reviews, even
during the draw on 22 December (owner, 2026-12-21).

## Phase 1 — Balance, language and theme (US1, US2; FR-001–005)

- [x] done — PR #8

**Dispatch**: team — backend · sonnet (engine `balance`, complete contract) ∥ frontend · opus @
medium (header, menus, theme system) → tests · sonnet (e2e) → accessibility · sonnet (probe) →
quality-reviewer · opus @ high.

- [x] T001 [US1] `packages/lottery-engine/src/balance.ts` + tests: `balance()` per
  data-model; the first prize on a 20 € décimo gives 400,000 € before tax and 328,000 € after,
  with balances of 399,980 € and 327,980 €.
- [x] T002 [US1] `components/Balance/`: the band. It shows played, won before and after tax,
  both balances with the sign and the colour of a gain or a loss (zero is neutral), and the
  share recovered. It says "provisional" during the draw and "not known yet" before it. It
  replaces `BoardTotals`. Dictionaries in all five languages.
- [x] T003 [US2] `components/Header/`: `LanguageMenu` (links to `/{lang}`, each language in
  its own name, the current one marked with `aria-current`) and `ThemeMenu` (four choices,
  a radio group). Both are in the page's header.
- [x] T004 [US2] The theme system:
  - `lib/theme.ts` with its tests and `use-theme.ts`;
  - the inline script in `app/[lang]/layout.tsx`, with `suppressHydrationWarning` on
    `<html>`;
  - `styles/themes.css` with Christmas light and dark;
  - the `@media (prefers-color-scheme)` blocks in `variables.css` moved to `light-dark()`.
- [x] T005 [US2] `scripts/check-contrast.mjs`: every pair in the default and Christmas
  palettes, light and dark.
- [x] T006 Decision 0007; `apps/web/AGENTS.md` (themes, the new components); the footer's
  privacy sentence.
- [x] T007 [US1][US2] `e2e/`: the balance for a winning and a losing set; the language menu
  without script; a reload in dark paints dark (no flash: the attribute is present in the first
  HTML response's DOM, before hydration); Christmas in light and dark.

**Verify**: `node .claude/skills/release/scripts/gate.mjs --full`; the accessibility probe at
320/390/1280 × 5 languages × 4 themes × light and dark, plus 200 % text.

## Phase 2 — Charts (US3; FR-006–008)

- [x] done — PR #9

**Dispatch**: team — backend · sonnet (`byPrizeType`) ∥ frontend · opus @ medium (four SVG
charts, the history) → tests · sonnet → accessibility · sonnet → quality-reviewer · opus @
high.

- [x] T010 [US3] `packages/lottery-engine/src/prize-types.ts` + tests: the six groups sum
  exactly to the gross total.
- [x] T011 [US3] `lib/draw-history.ts` with its tests, and `use-draw-history.ts`: record a
  point when the totals change, per year, capped (data-model).
- [x] T012 [US3] `components/Charts/ChartFigure`: a `<figure>` with a heading, an SVG
  marked `aria-hidden`, and a text table that a screen reader reads and a person can show.
- [x] T013 [US3] `BalanceRing` (played against won, share recovered), `TicketBars` (cost
  against won, sorted, each bar a button with its detail), `PrizeTypes`, and `HistoryLine`
  (accumulated gross and net over time, the draw's hours on the axis).
- [x] T014 [US3] The empty and not-yet states of each chart; forced colours (system colours
  on strokes); dictionaries.
- [x] T015 [US3] `e2e/`: chart values equal the balance and the tickets'; picking a bar by
  keyboard shows its detail; the history keeps its points after a reload.

**Verify**: the gate; the budget (≤ 260 KB); the probe as in Phase 1.

## Phase 3 — A page that feels alive (US4; FR-009–011)

- [x] done — PR #10

**Dispatch**: frontend · opus @ high (an open design problem), reviewed with
`apple-web-design` → tests · sonnet → accessibility · sonnet → quality-reviewer · opus @ high.

- [x] T020 [US4] Depth: the page's background and hero, the décimo as paper (texture from
  gradients, perforated edge), cards that lift on hover and press, the foil band.
- [x] T021 [US4] Motion:
  - amounts count up (`lib/use-count-up.ts`, final value at once under reduced motion);
  - a winning ticket celebrates with a short burst;
  - entrances are staggered;
  - every control gives feedback on press.
- [x] T022 [US4] Ease of use: the add-ticket form is the page's one primary action, with the
  number's digits filling the décimo as they are typed; the board is ordered by winnings once
  the draw starts.
- [x] T023 [US4] `apple-web-design` review of every screen and theme; P0 and P1 fixed in the
  phase.
- [x] T024 [US4] `e2e/`: under reduced motion, nothing animates and every value is final.

**Verify**: the gate; the probe; Lighthouse mobile ≥ 90 on `/es`.

## Coverage of the specification

| Acceptance scenario | Phase |
| --- | --- |
| US1 1–4 | 1 |
| US2 1–5 | 1 |
| US3 1–4 | 2 |
| US4 1–3 | 3 |
| SC-001 | 1 (balance), 2 (charts) · SC-002/003 every phase · SC-004 every phase · SC-005 1 |

## Dependencies

Phase 1 → 2 → 3. Each phase passes its reviews and is published before the next starts, so
production is never more than one reviewed change away from the last good state.
