# Implementation Plan: Richer checker

**Branch**: `002-richer-checker` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

> **Purpose**: how project 002 is built. **Audience**: the owner, the executor and the
> reviewers. **Committed**: yes. **Maintained by**: `/plan-project`; amended by
> `/execute-project` when the work diverges.

## Summary

- **The balance and the prize-type split are engine rules.** They are pure functions in
  `packages/lottery-engine`, exact in cents like every other amount, so the web only formats
  them.
- **The theme becomes a choice.** It is two attributes on `<html>`, set before the first paint
  by a small inline script that reads the device's stored choice:
  - `data-scheme` drives the CSS `color-scheme`, which every `light-dark()` token already
    follows;
  - `data-theme="christmas"` swaps the palette.

  This replaces the kickoff's "no theme switch" (decision 0007).
- **The language selector is a list of plain links** to the same page in the other languages.
  It is static and works without script.
- **The charts are SVG drawn by our own components, with no library.** Each is a `<figure>`
  with a text equivalent. The "over the morning" history is recorded on the device, one point
  per change of the totals.
- **The redesign stays on the design system's tokens.** It adds depth (elevation, paper, foil),
  motion (count-up, celebration, entrances) and feedback on every control. Everything that
  moves is off under reduced motion.

## Technical Context

- **Language/Version**: TypeScript 6.0, Node ≥ 24.
- **Primary Dependencies**: Next.js 16.5 App Router, React 19, zod 4. **No new dependency**:
  charts and animations are our own SVG and CSS.
- **Storage**: `localStorage`, with two new keys:
  - `christmas-lottery:theme:v1` holds the theme choice;
  - `christmas-lottery:history:v1` holds the totals over time, per draw year, capped at 500
    points.
- **Testing**:
  - Vitest: the engine stays at 100 %, the web pure modules at ≥ 90 %.
  - Playwright: selectors, balance, charts, and reduced motion.
  - The contrast check, extended to the Christmas theme.
- **Performance Goals**:
  - client JS ≤ 260 KB, measured by `check:budget` (220 KB today, so about 40 KB for
    everything);
  - mobile Lighthouse ≥ 90;
  - animations only on `transform` and `opacity`.
- **Constraints**:
  - pages stay prerendered (`check:static`): the theme script is a static string and reads
    nothing from the request;
  - nothing overflows from 320 px, in any theme or language, or at 200 % text.
- **Scale/Scope**: one page, five languages, four themes in two schemes.

## Constitution Check

| Principle | Verdict |
| --- | --- |
| I. Safety and privacy | Pass. The theme and the history stay on the device; no new route; no data leaves. |
| II. Official way, clean code | Pass. Theme before paint with an inline script in the root layout, as the Next.js docs show for avoiding a flash; amounts stay in the engine. |
| III. One design system | Pass, with decision 0007: the Christmas theme redefines every colour token under `[data-theme]`, as `variables.css` asks. Reviewed with `apple-web-design`. |
| IV. Accessible | Pass. Every chart has a text equivalent; bars are buttons; motion honours reduced motion; forced colours keep shapes. |
| V. Found and fast | Pass. Static pages; no library; budget checked by the gate. |
| VI. Verified by machines | Pass. Engine figures unit-tested against hand calculations; e2e on a production build. |
| VII. Dependencies | Pass. None added. |
| VIII. The least that guarantees | Pass. Three phases; agents priced by the `/team` rubric. |
| IX. The owner decides | Pass. Each phase is a pull request; the owner asked for each to be published once it passes. |
| X. The record | Pass. LOG per phase; decision 0007; `apps/web/AGENTS.md` loses "no theme switch". |

## Project Structure

### Documentation (this feature)

```
specs/002-richer-checker/
  spec.md  plan.md  data-model.md  tasks.md  LOG.md  checklists/requirements.md
```

### Source Code (repository root)

```
packages/lottery-engine/src/
  balance.ts           balance(tickets, results, status) → Balance (played, gross, net, two balances, share)
  prize-types.ts       byPrizeType(tickets, results) → the holder's share per group of categories
apps/web/src/
  app/[lang]/layout.tsx       the theme script in <head>; <html> attributes
  components/Header/          the page's header with LanguageMenu and ThemeMenu
  components/Balance/         the balance band
  components/Charts/          BalanceRing, TicketBars, PrizeTypes, HistoryLine, ChartFigure (shared frame and text table)
  lib/theme.ts, use-theme.ts  the choice, its storage and the attributes
  lib/draw-history.ts         append-if-changed, per year, capped (pure) · use-draw-history.ts
  lib/use-count-up.ts         the count-up, still under reduced motion
  styles/themes.css           [data-theme='christmas'], light and dark
scripts/check-contrast.mjs    every pair, per theme
```

## Workspace Sections

- **Contract**: the engine's `balance` and `byPrizeType` signatures in `data-model.md`; the
  storage formats of the theme and the history there too. There is no new route.
- **Invariants touched**:
  - tickets, the theme and the history never leave the device;
  - amounts come only from the engine;
  - public pages stay static.
- **What somebody sees**:
  - the header with the language and theme menus;
  - the balance band;
  - four charts;
  - a redesigned page with motion.

  All of it at 320, 390 and 1280 px × 5 languages × 4 themes × light and dark, and at 200 % text.
- **Data**: none on the server.
- **Legal**: none. Nothing new is collected; the footer's privacy note still holds, and it
  gains one sentence naming the theme and the history kept on the device.
- **The owner's acts**: none needed to build. Each phase's pull request is published when it
  passes, as the owner decided on 2026-12-21.

## Complexity Tracking

None. Hand-made charts are simpler than a library here: four fixed charts, a 40 KB budget, and
full control of accessibility.
