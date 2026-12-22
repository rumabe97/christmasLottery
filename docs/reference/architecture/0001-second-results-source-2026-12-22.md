# 0001 — A second results source for the draw

> **Purpose**: the architect's answer to "which second public source can the results route read,
> and how is it merged". **Audience**: the lead, `backend`, `tests`, the owner. **Committed**:
> yes. **Maintained by**: the architect; dated, not updated after the fact.

- **Date**: 2026-12-22, written during the live draw (probes at 09:28–09:35 UTC).
- **Question from**: the lead, on the owner's request.

## 1. Verdict

**Yes, on these conditions — and only for the 13 top prizes, never for the pedrea or the status.**

The one usable second source is RTVE's own results widget,
`https://www.rtve.es/aplicaciones/infografias/loteria-navidad-new/index.php`: public, no key, no
login, not disallowed by RTVE's `robots.txt`, fresher than the current feed. It is an HTML
fragment, not JSON, and carries only the 13 top-prize slots.

Conditions:

1. It is a **slot overlay**: the pedrea, the per-number totals and the status keep coming from the
   current feed only.
2. **The pedrea is reconciled against the current feed's own slots, not the merged ones** (§ 6,
   risk 1). Reconciling against merged slots would refuse the whole snapshot the moment RTVE
   publishes the first prize before the feed does.
3. Any disagreement between the two sources drops the overlay for that refresh (the feed alone is
   served); nothing RTVE says can remove or replace a number the feed has.
4. The owner accepts the terms position in § 2 (RTVE reserves reproduction rights over its
   "contents"; we read 13 public draw facts, not its content). That is the owner's call.

The best-looking alternative, Europa Press's files that RTVE itself loads, is **rejected**: each
file says reproduction is forbidden without written consent.

## 2. Premises checked

| Premise | Status | Evidence |
| --- | --- | --- |
| The current feed has stalled | **wrong** | `LoteriaNavidadResumen.json` moved from `timestamp` 09:05:20 UTC (3 fifth prizes) to 09:27:40 UTC (4 fifth prizes: 46081, 80438, 94529, 91256); `LoteriaNavidad.json` `last-modified` 09:28:18 UTC. It moves in steps of about 20 minutes (**measured**, two points), behind a `max-age=600` CDN: worst-case lag about 30 minutes (**estimated**). It is slow, not stopped |
| El País's API has a 2026 form | **wrong** | `api.elpais.com/ws/LoteriaNavidadPremiados` answers `busqueda={"error":1}` to `n=resumen`, `n=resumen&anio=2026`, `n=00000`, `s=1` alike, always `etag "4ee728e4-15"`, `last-modified: Tue, 13 Dec 2011`: one static error file whatever the parameters. The service is gone. El País's own results article answers an 848-byte captcha page (DataDome): an access control, so no |
| SELAE can be read | **wrong** | 403 Access Denied (the lead's probe). Not retried, not worked around |
| RTVE has a results JSON | **wrong for us** | RTVE's `/api/` and every `*.json` are `Disallow` in `robots.txt` for every agent. Its results page loads the widget above (HTML) and, for the search box, Europa Press's scripts |
| RTVE's widget is public and readable | **confirmed** | 200, no cookie needed, `cache-control: max-age=60`; RTVE's own page polls it every 10 s (`init_loteria_navidad.js`). `/aplicaciones/` is not in RTVE's `robots.txt` disallow list |
| RTVE's widget is fresher | **confirmed** (one sample) | at 09:28:19 UTC its `last-modified` was 09:27:21 with the same four fifths the feed published at 09:27:40; the order matches the feed's `numero6…9` exactly, so the feed very probably republishes this widget (**hypothesis**: the gain is the feed's 20-minute step, not a different upstream) |
| Europa Press is usable | **wrong** | `navidad.europapress.es/rtve/loteria-navidad/primeros.js` and `pedrea.js` are the freshest data seen (`max-age=15`, at 09:27:20 UTC already a fifth fifth, `9445`, that neither RTVE's widget nor the feed had) and include the pedrea, but each opens with a notice that reproduction "total or partial" is forbidden without express written consent. A source whose terms forbid reuse is rejected |
| Reading server-side makes CORS irrelevant | **confirmed** | the route fetches upstream (`apps/web/src/lib/draw-source.ts:18`); the widget sends no CORS header and needs none |

## 3. What is there today

- `apps/web/src/lib/draw-source.ts:18-34` — `readFeedFile` (8 s timeout, 404 → `undefined`,
  other non-2xx throws) and `fetchDraw`, which hands the reader and `DRAW_FEED_URL` to
  `readDraw`.
- `apps/web/src/lib/draw-feed.ts:31-37` — `readDraw` reads the four feed files in parallel and
  calls the engine's `parseFeed`. Any reader failure rejects the read (route answers 503).
- `packages/lottery-engine/src/feed.ts:91-104` — `parseFeed`: validates the files, checks the
  year and start time, derives the status; `drawnSnapshot` (`:61-70`) builds the slots from
  `numero1…13` and calls `reconcile(list, slots)`; above `MAX_UNRECONCILED` (50) the snapshot is
  refused.
- `packages/lottery-engine/src/reconcile.ts:19-28` — a listed number whose official total
  differs from the derived total by anything other than one pedrea prize is `unreconciled`.
- `apps/web/src/env.ts:9` — `DRAW_FEED_URL`, default the community mirror.

## 4. Sample of the live answers

RTVE widget, 09:28:19 UTC (`content-type: text/html; charset=ISO-8859-1`,
`cache-control: max-age=60`, `last-modified: 09:27:21 GMT`), structure only:

```html
<div class="preLotNav no-js" id="infog-loteria-navidad">
 <div class="drumBox a2026"> <h2><span>A&ntilde;o 2026</span></h2>
  <ol id="viewLoteria2026">
   <li class="p1"><strong>EL GORDO</strong><span></span></li>
   <li class="p2">…<span></span></li>   <li class="p3">…<span></span></li>
   <li class="p4"><strong>CUARTO</strong><ul><li><span></span></li><li><span></span></li></ul></li>
   <li class="p5"><strong>QUINTO</strong><ul>
     <li><a href="…"><span>46081</span></a></li> <li>…<span>80438</span>…</li>
     <li>…<span>94529</span>…</li> <li>…<span>91256</span>…</li>
     <li><span></span></li> × 4 </ul></li>
  </ol></div></div>
```

- **Top prizes**: `p1`–`p3` one `<span>` each, `p4` two, `p5` eight; empty until drawn; in
  draw order.
- **Pedrea**: not there. RTVE's search page takes it from Europa Press (rejected).
- **Status, timestamp**: none in the body. Year: `a2026` / `viewLoteria2026`. Freshness only from
  the `last-modified` header.
- **A number with leading zeros** (e.g. 09445): how the widget prints it is **unknown** — none
  was in it when probed. The parser must accept 1–5 digits and pad.

## 5. Proposal

**RTVE's widget as a second, slot-only adapter, merged in the engine.**

Merge rule, per category (first, second, third as single slots; fourth and fifth as sets, since
the prizes within each are interchangeable):

1. Start from the feed's slots; that snapshot is built exactly as today, **including
   `reconcile(list, feedSlots)`** — the pedrea and `unreconciled` come from the feed alone.
2. Overlay RTVE: a category gains a number RTVE has and the feed lacks; a feed number missing
   from RTVE stays (RTVE is behind for that slot).
3. **Disagreement** — a single slot where both have different numbers, a set whose union is
   larger than the category (3+ fourths, 9+ fifths), or a number in two categories — drops the
   whole overlay for that refresh and the route serves the feed's snapshot, with a stable log
   code (`second_source_disagrees`), no body.
4. `updatedAt` becomes the later of the feed's `timestamp` and RTVE's `last-modified`, but only
   when the overlay added a number. The status stays the feed's. If the feed says
   `not_started` or is of another year, the overlay is ignored (RTVE cannot start a draw).
5. RTVE failing in any way (timeout, non-200, HTML that does not match, year not the draw
   year) is "no overlay", never a 503: the second source can only add, never take the route down.

Every number shown is in one of the two sources (the lead's rule holds), the engine still
derives every prize, and the pedrea is never inferred from RTVE.

**Why the lead's "disagreement goes to unreconciled" is not used for slots**: `unreconciled`
marks *listed numbers whose totals the rules cannot explain*; a slot conflict is a conflict about
the rules' input, and every number it touches would be miscomputed. Refusing the overlay keeps
the feed's consistent view. The unreconciled path still does its job for the list.

Alternatives and the one reason each lost:

- **Europa Press** — fresher and has the pedrea, but its files forbid reproduction without
  written consent.
- **El País** — the service no longer exists; its pages are behind a captcha.
- **SELAE** — 403.
- **RTVE `/api/` or `*.json`** — disallowed by RTVE's `robots.txt`.
- **Reconciling the pedrea against the merged slots** — refuses the snapshot whenever RTVE is
  ahead with the first prize (§ 6, risk 1).
- **Doing nothing and relying on manual entry** — already there (`manual.ts`), costs the owner
  nothing to deploy today; it is the right fallback if this change cannot ship before the Gordo.

## 6. Risks

1. **The first prize from RTVE before the feed's list knows it** (likely, every draw). With the
   new first prize, about one listed number in ten gains a refund, one in a hundred an ending,
   plus hundreds and approximations; their feed totals do not yet include those amounts, so they
   would turn `unreconciled`, pass 50, and the route would refuse the snapshot (503) — exactly
   when people look. Prevented by condition 2 (reconcile against the feed's slots). Seen by:
   a test (below). The same holds for the feed's own summary running ahead of its own list;
   worth one test of today's code too (**hypothesis**: not observed).
2. **RTVE changes the widget's markup** (possible, any year). The strict parser returns nothing,
   the overlay disappears, the feed alone is served. Seen by the log code. Undo: nothing to undo.
3. **RTVE publishes a wrong number and corrects it** (rare). Between the error and the feed's
   agreement, a ticket could show a prize for up to one feed step. Same exposure the feed has
   today, since it appears to copy this widget. Seen by `second_source_disagrees` when the feed
   disagrees.
4. **Terms** — RTVE's legal notice reserves reproduction rights over its contents. Reading 13
   numbers of a public draw, server-side, about twice a minute at most, is the narrowest use;
   whether it is acceptable is the owner's decision (no `legal` agent is active).
5. **Load and politeness** — one request per route cache miss (30 s) per region, generic user
   agent, below RTVE's own page polling every 10 s per visitor.
6. **Shipping mid-draw** — a production change during the event the product exists for. The
   overlay fails closed (risk 2), but a defect in the merge itself would reach everyone. Ship
   only with the tests below green and `pnpm smoke` after the deploy.

## 7. Requirements

- **Code**: engine + web, no new dependency (a strict regular-expression parser over a fixed
  fragment; no HTML library).
- **Config**: `DRAW_SECOND_SOURCE_URL` in `apps/web/src/env.ts`, optional, defaulting to the
  widget URL; empty disables it (the off switch without a deploy of code).
- **Money**: none (**measured**: no key, no account). **Owner's time**: the terms decision and the
  release.

## 8. Cost and effort

- **Estimated** 2–4 hours of agent work for code and tests, plus one release cycle; the variable
  is how the existing snapshot tests (`apps/web/src/lib/test-snapshot.ts`) are shaped.
- **Value, estimated**: the top prizes appear up to one feed step (≈20 min, **measured** once)
  earlier; the pedrea gains nothing.

## 9. Plan

**Phase 1 — engine** (`backend`)

- `packages/lottery-engine/src/rtve-widget.ts` (new): `parseRtveWidget(html, drawYear)` →
  partial slots (first, second, third, fourth[2], fifth[8]) or `null`. Strict: the year marker
  must equal `drawYear`, exactly 1/1/1/2/8 spans in that order, each empty or 1–5 digits
  (padded); a duplicate number or anything else → `null`.
- `packages/lottery-engine/src/merge-slots.ts` (new): `overlaySlots(feed, rtve)` →
  `{ slots, added: boolean }` or `'disagrees'`.
- `packages/lottery-engine/src/feed.ts`: `parseFeed` gains an optional overlay argument applied in
  `drawnSnapshot` **after** `reconcile(list, feedSlots)`; `updatedAt` as in § 5.
- Export both from `index.ts`.
- **Tests** (`rtve-widget.test.ts`, `merge-slots.test.ts`, `feed.test.ts`):
  - The 09:28 UTC fragment above parses to 4 fifths.
  - An all-empty fragment parses to nothing drawn.
  - Another year, a missing `p4`, 9 fifths, a 6-digit number, a duplicate → `null`.
  - The overlay adds a fifth the feed lacks.
  - A conflicting first prize → `'disagrees'` and the feed's snapshot is unchanged.
  - **The regression for risk 1**: a feed list of a 2025 final draw with the first prize removed
    from the feed's slots and supplied by RTVE gives the same pedrea and `unreconciled` as
    without the overlay, and is not refused.
  - With `not_started`, the overlay is ignored.
- **Success**: the engine's coverage ratchet holds; the replay of past draws stays at 0
  mismatches.
- **Stop if**: the replay changes.

**Phase 2 — web** (`backend`)

- `apps/web/src/lib/draw-source.ts`: `readSecondSource` (text, 8 s timeout, any failure →
  `undefined`, never throws).
- `apps/web/src/lib/draw-feed.ts`: `readDraw` reads it in parallel with the four files and
  passes it to `parseFeed`.
- `apps/web/src/env.ts`: the optional URL.
- **Tests**: the second reader throwing, answering 500, or answering garbage still gives the
  feed's snapshot; both answering gives the merged one.
- **Success**: `pnpm gate --full` green, `pnpm smoke` after the release shows a snapshot whose
  slots are a superset of the feed's.
- **Stop if**: any route answer differs from today's when the second source is disabled.

## 10. What I do not know

- How the widget prints a number below 10000 (leading zeros or not) — first seen when one is
  drawn into it.
- Whether the widget ever marks the end of the draw — it has no status field today; we never
  take the status from it.
- Whether the community feed's list ever runs ahead of or behind its own summary in a way that
  already trips the 50-number refusal (risk 1, last sentence) — a test settles it.
- Whether the owner accepts RTVE's terms position (§ 6, risk 4).
- Whether Europa Press would give written consent — only the owner can ask; it would be the
  better source (pedrea and 15-second freshness).
