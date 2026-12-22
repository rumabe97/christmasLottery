# Architecture

> **Purpose**: the shape of the system and the rules it may never break. **Audience**:
> every agent before feature work; the reviewers, always. **Committed**: yes.
> **Maintained by**: agents draft, the owner approves; updated in the same change that
> alters the design.

## Surfaces

| Surface | Path | What it is | May reach | Must never hold |
| --- | --- | --- | --- | --- |
| web | `apps/web` | Next.js App Router (Cache Components), static pages per language, route handlers | the public results feed (`DRAW_FEED_URL`), server-side only | a person's tickets, any secret |
| lottery-engine | `packages/lottery-engine` | Pure TypeScript: ticket rules, prize rules, money in integer cents | nothing — no I/O, no framework | state |

## Dependency chain

`apps/web` → `@christmas-lottery/lottery-engine` (TypeScript source, `transpilePackages`) → `zod`.
Shared presets: `configurations/typescript`, `configurations/eslint`. The engine imports nothing
from the web app; the browser and the server run the same engine.

## How the real-time check works

1. `GET /api/draw` (project 001) fetches the results feed through a `DrawSource` adapter,
   validates it with zod, normalises it to a `DrawSnapshot` (status, update time, the drawn
   numbers per category) and caches it 30 s (`s-maxage=30, stale-while-revalidate`). The browser
   cannot read the feed itself (no CORS), and one cached answer serves every visitor.
2. The page polls that route every 30 s **only while the draw is running and the tab is
   visible**; it stops when the snapshot says final. Upstream changes about every 5 minutes, so
   a push channel (SSE, WebSockets) would buy nothing and cannot be held open on the host.
3. Each snapshot is applied to every ticket **in the browser** by the engine: the drawn list is
   ~1,807 numbers; every derived prize (approximations, hundreds, endings, refund) is computed,
   not downloaded. Tickets never leave the device.
4. When the feed is down, prizes entered by hand are stored on the device and merged over it.

## Data

- **Tickets**: `localStorage`, key `christmas-lottery:tickets:v1`, validated by the engine's
  schema on every read (`apps/web/src/lib/ticket-storage.ts`). Removing the app's site data
  removes everything. No personal data in the sense of the GDPR is collected or sent.
- **Results**: public data, fetched server-side, cached, never written anywhere.
- **Money**: integer cents everywhere; a share is kept as the fraction wager / 2000 and rounded
  once, where shown. A ticket's donation (`donationCents`, 0 for tickets stored before it existed)
  is spent but never played: prizes scale by the wager alone, and the balance is measured
  against what was spent (`spentCents` in the engine). A ticket's `copies` (1 for older ones) are
  identical slips: prizes, tax and its exemption are worked out per slip, then multiplied.

## Invariants

The general ones are in `docs/reference/security-invariants.md`; this product's own:

1. **A ticket never leaves the device.** No route accepts a ticket; the draw route takes no
   input. Enforced by the route shape (`apps/web/src/app/api/`), proven by an e2e test that
   asserts no request carries a ticket (project 001).
2. **Every prize shown is the engine's.** The UI formats; it never computes a prize. Proven by
   the engine's unit tests and the domain evaluator's replay of past draws (0 mismatches).
3. **External data is validated at the edge.** A feed answer that fails the schema is treated
   as no answer, never partially trusted.
4. **Public pages stay static** in every language — `scripts/check-static-pages.mjs`.

## Decisions that shaped this

- [0001 — Next.js as the only surface](./decisions/0001-nextjs-single-surface.md)
- [0002 — Tickets stay on the device](./decisions/0002-tickets-on-device.md)
- [0003 — Results from a public feed, prizes from our engine](./decisions/0003-results-feed-and-engine.md)
- [0004 — Vercel Hobby](./decisions/0004-vercel-hobby.md)
- [0005 — TypeScript held at 6.0](./decisions/0005-typescript-6.md)
