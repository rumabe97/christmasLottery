# 0001 — Use Next.js as the only surface, with its own route handlers

> **Purpose**: one decision record (ADR). **Audience**: future agents and humans.
> **Committed**: yes. **Maintained by**: agents; immutable — superseded by a new record.

- **Status**: accepted
- **Date**: 2026-12-21
- **Project**: kickoff
- **Decided by**: the owner, at kickoff (2026-12-21)

## Context

The product needs a public, indexable page in five languages and one small server role: reading the draw results, which browsers cannot fetch directly (no CORS on the feeds).

## Decision

One surface, `apps/web`, Next.js App Router with Cache Components, created with `create-next-app`. The server role lives in its route handlers. Shared rules live in `packages/lottery-engine`. No separate API.

## Alternatives considered

- SvelteKit: equally able; smaller ecosystem, and the catalogue recommends Next.js.
- Next.js + NestJS: a second service to host and keep awake for one read-only route.
- A static SPA: no place to read the feed server-side, so the real-time check would be fragile.

## Consequences

One deploy, one host, free. If accounts or sync arrive, an API surface is added through `/plan-project` and the route handlers stay a thin backend-for-frontend.
