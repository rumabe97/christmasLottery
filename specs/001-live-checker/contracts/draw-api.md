# Contract — `GET /api/draw` and the new text

> **Purpose**: what the web app's draw route promises and the keys it adds. **Audience**:
> backend, frontend, tests. **Committed**: yes. **Maintained by**: `/plan-project`.

## `GET /api/draw`

- Public, by design: it serves only public results.
- No query, no body, no cookies read. Any method other than GET → 405, from the framework.
- **200**: `application/json`, a `DrawSnapshot` ([data-model.md](../data-model.md)).
  `Cache-Control: public, s-maxage=15, stale-while-revalidate=15`: 15 s at the CDN plus
  a 30 s poll keeps a published prize under a minute from the screen (SC-002). The page asks with
  `cache: "no-store"` so the browser never answers a poll from its own cache.
- **503**: `{ "code": "draw_unavailable" }` when the feed cannot be reached, a file fails
  validation, the reconciliation refuses it, or upstream takes more than 8 s.
  `Cache-Control: no-store`.
- Never: an upstream error text, a stack trace, an upstream body in a log.

## Must not be possible

- A request from the page carrying a ticket's number, wager or any body (e2e).
- An amount that did not come from `checkTicket` (the UI imports no prize constant).
- A partly valid feed answer becoming a snapshot (unit tests).

## New dictionary keys (all five languages)

- `draw.status.notStarted` — "The draw starts {date} at {time}".
- `draw.status.inProgress`, `draw.status.finished`, `draw.status.final`.
- `draw.updated` — "Updated {time}".
- `draw.provisional` — results are provisional and not official.
- `draw.unavailable` and `draw.enterByHand`.
- `prize.<category>` — one per PrizeLine category.
- `ticket.share`, `ticket.net`, `ticket.nothing`, `ticket.unknown`.
- `totals.won` (plural), `totals.gross`, `totals.net`, `totals.mayGrow`.
- `board.count`: becomes plural.
- `manual.*`: the legend, a label for each of the 13 slots, save, clear, "entered by hand",
  and "replaced by the results".
