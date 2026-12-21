# 0003 — Read the draw from a public feed and compute every prize with our own engine

> **Purpose**: one decision record (ADR). **Audience**: future agents and humans.
> **Committed**: yes. **Maintained by**: agents; immutable — superseded by a new record.

- **Status**: accepted
- **Date**: 2026-12-21
- **Project**: kickoff
- **Decided by**: the owner, at kickoff (2026-12-21), on the lead's analysis

## Context

SELAE publishes no public JSON API. El País's old API is closed. A community project republishes RTVE's lists as static JSON every ~5 minutes on draw day; paid APIs exist with a key and an admitted lag. A number wins up to five derived prizes (approximations, hundreds, endings, refund) that no feed lists per number.

## Decision

The server reads the community feed (`DRAW_FEED_URL`) behind a `DrawSource` adapter, validates it, caches it 30 s and serves a normalised snapshot. The browser polls while the draw runs and applies the snapshot to every ticket with `packages/lottery-engine`, which derives every prize from the drawn numbers. Prizes can also be entered by hand.

## Alternatives considered

- A paid API: a monthly cost and a key, with no better freshness.
- Manual entry only: no real time.
- Server-sent events or WebSockets: upstream changes every ~5 minutes; holding connections on the host buys nothing.

## Consequences

The product depends on a third party with no service level; the manual fallback and a second adapter (roadmap) cover it. The engine is the product's core: `domain-evaluator` replays past official lists through it, zero mismatches allowed.
