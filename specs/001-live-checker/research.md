# Research — Live checker

> **Purpose**: what was found out before planning, and what it decided. **Audience**: the
> executor and the reviewers. **Committed**: yes. **Maintained by**: `/plan-project`.

## 1. The 2026 prize programme — confirmed

- **Decision**: per `décimo` (20 €):
  - 1st 400,000 €; 2nd 125,000 €; 3rd 50,000 €; two 4th of 20,000 €; eight 5th of 6,000 €;
    1,794 pedrea prizes of 100 €.
  - Approximations to the 1st, 2nd and 3rd: 2,000 / 1,250 / 960 €.
  - Hundreds of the 1st–4th: 100 €.
  - Last two digits of the 1st–3rd: 100 €.
  - Refund on the last digit of the 1st: 20 €.
  - Withholding: 20 % on the part above 40,000 € per `décimo`.
- **Rationale**: the 2026 press coverage of the official programme gives the top amounts, the
  pedrea and the tax. The derived amounts are the ones that reproduce the 2024 and 2025 official
  lists exactly (§2), and the programme has not changed since 2011.
- **Alternatives considered**: reading the official programme document directly. Its site
  refuses automated downloads (403), so before Phase 2 ships the owner can glance at it on
  loteriasyapuestas.es. If it differs, the amounts live in one file (`prizes.ts`).

## 2. The rules — verified on real data

- **Decision**: a number's prize is the sum of:
  - its direct prize (1st–5th);
  - the approximations (the numbers directly before and after the 1st, 2nd and 3rd, wrapping
    99999↔00000);
  - the hundreds (the same first three digits as the 1st, 2nd, 3rd or either 4th, but not that
    number itself);
  - the endings (the same last two digits as the 1st, 2nd or 3rd, but not that number itself);
  - the refund (the same last digit as the 1st, but not the 1st);
  - the pedrea, if drawn.
- **Evidence**: run against the recorded final feed for 2024 and 2025, these rules leave a
  difference of exactly one pedrea prize (100 €) or zero on all 100,000 numbers. There were 1,794
  pedrea numbers in 2024. In 2025 there were 1,793, because one pedrea number also holds a prize
  the residual already counts. The fifth prizes have no hundred, and that matches the data.
- **Consequence**: the engine computes everything except the pedrea. The pedrea comes from the
  feed as "the numbers whose official total exceeds the derived one by exactly 100 €", so a pedrea
  number that also wins another prize is still found. A residual that is neither 0 nor 100 € is a
  reconciliation error: it is counted in the snapshot and that number's line shows as unknown.
  This is product invariant 1, recorded as decision 0006.

## 3. The feed — its shape during a draw

- **Source**: `DRAW_FEED_URL`, four files:
  - `LoteriaNavidadCurrentStatus.json`: `year`, `status`, `state`, `drawDate`.
  - `LoteriaNavidadResumen.json`: slots `numero1`…`numero13`, positional:
    1 = 1st, 2 = 2nd, 3 = 3rd, 4–5 = 4th, 6–13 = 5th. A slot reads `-1` until its prize is
    drawn. It also has `status` and `timestamp` (Unix seconds).
  - `LoteriaNavidad.json`: a map from number to that number's total **per series of 10
    `décimos`, in euros, as strings**, plus `status`.
  - `LoteriaNavidadStatus.json`.
- **Observed on 2025-12-22** (the feed's own git history):
  - slots fill out of order (the 4th and 5th prizes before others);
  - updates came about every 2–5 minutes from 10:18 to past 14:00 (UTC);
  - status is 1 during the draw and 4 once the list is final;
  - today (2026-12-21) the feed already answers `year: 2026, status: 0, state: "not_started"`.
- **Decision**: map statuses as follows. 0 → `not_started`; 1 → `in_progress`; 2 or 3 →
  `finished` (provisional list); 4 → `final`; anything else → treated as no answer. The
  `final` label still shows the provisional notice: the feed is not the official list.
  The 2 and 3 meanings are a hypothesis, labelled as one in `feed.ts`.
- **Year check**: a snapshot whose `year` is not the current draw's is shown as "not started",
  never as last year's results.
- **Alternatives considered**:
  - The official SELAE pages: no public API, and scraping them is fragile and unlicensed.
  - Paid lottery APIs: they cost money and the owner said free tiers by default.
  - RTVE's own endpoints: undocumented.
  The adapter keeps a second source possible later.

## 4. Refresh

- **Decision** (amended in Phase 2):
  - The route waits for a request with `connection()` and fetches the feed with
    `cache: "no-store"`. Under Cache Components a `fetch` revalidation would be prerendered into
    the build.
  - It answers with `Cache-Control: public, s-maxage=15, stale-while-revalidate=15`, and the
    CDN does the caching.
  - The client asks with `cache: "no-store"` every 30 s while the status is `not_started`
    within 15 minutes of the start, `in_progress` or `finished` (a provisional list can still
    change), and only while the tab is visible.
  - It asks again at once when the tab becomes visible, and never after `final`.
- **Rationale**: upstream changes every 2–5 minutes, so 30 s keeps the delay under 60 s
  (SC-002) while each visitor makes about 120 requests an hour, served from the CDN.
- **Alternatives considered**: SSE or WebSockets. They gain nothing over a 5-minute upstream,
  and Vercel functions cannot hold connections on Hobby.

## 5. Plurals

- **Decision**: dictionary entries that count become `{ one, other }` pairs, chosen with
  `Intl.PluralRules(locale)` in `format.ts`. Basque uses `one`/`other` as Spanish does.
