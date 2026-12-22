# AGENTS.md — apps/web

> **Purpose**: how to work in the web surface. **Audience**: `frontend` and anyone editing
> here. **Committed**: yes. **Maintained by**: agents; the root `AGENTS.md` holds what is
> true everywhere.

Next.js 16 App Router, created with `create-next-app` (TypeScript, ESLint, `src/`, React
Compiler, Cache Components). Owner: `frontend`; `apps/web/e2e/` and `playwright.config.ts`
are `tests`'.

## Commands (from the root, or `pnpm --filter @christmas-lottery/web <script>`)

| Script | What |
| --- | --- |
| `dev` | `next dev` on :3000 (`pnpm dev` at the root starts it) |
| `build` / `start` | production build / serve it on :3000 |
| `lint` | ESLint: Next's core-web-vitals + typescript-eslint strict type-checked + size limits, 0 warnings |
| `ts:check` | `next typegen` then `tsc` (route types: `PageProps<'/[lang]'>`, `LayoutProps`) |
| `test` / `test:coverage` | Vitest on the pure modules (`src/i18n`, `src/lib`), 90 % thresholds |
| `test:e2e` | Playwright against a production build (build first) — `e2e/README.md` |

## Layout

```
src/app/[lang]/        the root layout and the pages, one per language (es en ca gl eu)
src/app/api/           route handlers: health; the draw (project 001)
src/app/pages.ts       INDEXABLE_PATHS — every public page, read by the sitemap and the static check
src/app/sitemap.ts, robots.ts
src/proxy.ts           sends a path without a language to the browser's preferred one
src/i18n/              locales, dictionaries (product text: es is the shape, others must match), format
src/lib/               device storage of tickets and of prizes typed by hand (manual-draw-storage, use-manual-draw,
                       manual-entry) and its shared listeners (storage-subscription), the theme choice (theme: the inline
                       script and the attributes; use-theme), the morning's history (draw-history, use-draw-history),
                       what the charts draw (chart-data, chart-geometry), the board's order (board-order), what the add
                       form and a ticket's edit read from what was typed (ticket-input), when a ticket celebrates
                       (celebration), amounts counting up (count-up, use-count-up), the number a board ticket asks to add
                       again (repeat-ticket, use-repeat-ticket: a page-lived store the form reads), the ×N and total
                       a card and the preview share (ticket-copies), the top prizes table's rows (top-prizes), the
                       zones that fold and the choice kept for each (zones, use-zone), money parsing, the draw feed
                       (server-only) and its polling
src/components/        Ticket (the décimo: paper, foil, the burst of a win), TicketForm (the hero's one primary action,
                       with its live TicketPreview), TicketBoard (with BoardStatus, and each ticket's TicketActions —
                       edit, add again, remove, side by side — and its inline TicketEdit), DrawStatus, ManualDraw,
                       CountUp, Balance (spent — played plus any donation — against won, before and after tax), Header
                       (LanguageMenu, ThemeMenu, the popover they share), Charts (BalanceRing, TicketBars, PrizeTypes,
                       HistoryLine in a shared ChartFigure, hand-drawn SVG with a text table each), TopPrizes (the
                       thirteen top prizes and the pedrea count), Zone (a page zone that folds: a native
                       <details>) — one per directory, CSS module beside
src/styles/            the seed's tokens (colors, variables, base) + app.css (brand, décimo tokens) + themes.css
                       (Christmas, light and dark)
src/env.ts             environment, validated at boot
```

## Rules as they apply here

- **Pages**: every page lives under `[lang]` and is prerendered for each language
  (`generateStaticParams`). Nothing on a public page reads a cookie, a header or the time —
  `scripts/check-static-pages.mjs` fails the gate when one stops being static. A new public
  page goes in `INDEXABLE_PATHS` the same day.
- **Text**: every string a person reads is a dictionary key in all five languages; `es.ts`
  defines the shape and a missing key fails `ts:check`. Server components call
  `getDictionary(locale)`; a client component receives the slice it needs as a prop.
- **Prizes and rules come from `@christmas-lottery/lottery-engine`**, never computed here.
  Money is integer cents; `formatEuros` is the only place cents become text.
- **Tickets never leave the device** (`docs/ARCHITECTURE.md` § Invariants): no route accepts one.
- **Styling**: CSS Modules reading the semantic tokens only — no literal colour, size or
  duration. New colour pairs go into `scripts/check-contrast.mjs` in the same change.
- **Themes** (decision 0007): automatic, light, dark or Christmas, kept on the device under
  `christmas-lottery:theme:v1`. The inline script in the root layout sets `data-scheme` (the CSS
  `color-scheme`, which every `light-dark()` follows) and `data-theme` on `<html>` before the
  first paint; `lib/theme.ts` holds the rules both it and `use-theme` read. A new colour token is
  defined in `themes.css` too, or the contrast check fails. Reduced motion is handled by `base.css`.
- **Client boundary at the leaf**: `'use client'` only on components that hold state or touch
  the browser (`TicketBoard`, `BoardTicket`, `TicketEdit`, `TicketForm`, `ManualDraw`, `ThemeMenu`, `HeaderMenu` (for its id),
  `CountUp`, `Zone`, `use-tickets`, `use-repeat-ticket`, `use-draw`, `use-manual-draw`, `use-theme`, `use-count-up`, `use-holding`, `use-zone`).
- **A returning device** (`lib/holding`): the head script also sets `data-holding` on `<html>` before the
  first paint when the device holds a ticket, and `data-folded` with the zones folded on the last visit
  (`lib/zones`: the server's HTML has them open, so CSS hides their content until React closes them). Then the hero folds to its title and its form renders
  nothing; the one form renders under the board instead (`TicketForm where`), so the DOM, the reading
  order and the focus order are the order seen. It is read once per page load.
- **Motion** (project 002, phase 3): only `transform`, `translate`, `scale` and `opacity` move, with
  the durations and springs of `variables.css`. A control's press is one global rule in `app.css`, so a
  control's own stylesheet declares no `transition`. An amount that counts up keeps its final value in
  its text from the first frame (`CountUp`): the climb is painted over it, hidden from assistive
  technology, and never runs under reduced motion. The board's order holds while the keyboard is in
  it, and a card the order moves does not make its entrance again (`use-steady-list`).
- Every screen change: `apple-web-design` review, then `/local-probe` (servers:
  `.claude/skills/local-probe/scripts/servers.sh`) at 320/390/1280, light and dark, all five languages.

## Official documentation — fetch before writing code that touches these

The installed version's docs are in `node_modules/next/dist/docs/` (read them first: this
Next.js differs from training data). Online: https://nextjs.org/docs —
internationalization (`app/guides/internationalization`), route handlers with Cache
Components (`app/getting-started/route-handlers`), `use cache` / `cacheLife`, metadata,
sitemap, proxy. React: https://react.dev (`useSyncExternalStore`, You Might Not Need an Effect).
Playwright: https://playwright.dev/docs/intro. Vitest: https://vitest.dev/guide/.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
