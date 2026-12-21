# 0004 — Host the web app on Vercel Hobby

> **Purpose**: one decision record (ADR). **Audience**: future agents and humans.
> **Committed**: yes. **Maintained by**: agents; immutable — superseded by a new record.

- **Status**: accepted
- **Date**: 2026-12-21
- **Project**: kickoff
- **Decided by**: the owner, at kickoff (2026-12-21)

## Context

A Next.js app with static pages and one cached route; personal, non-commercial use; free is the default.

## Decision

Vercel Hobby. The owner creates the project and connects the repository; production deploys from `main` after the required checks.

## Alternatives considered

- Cloudflare Workers: free with caps, but Next.js there needs the OpenNext adapter.
- Local only: nobody else could use it.

## Consequences

Hobby is for personal, non-commercial use: anything commercial needs a paid plan or another host first. The smoke check runs once `WEB_URL` is set.
