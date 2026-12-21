# 0005 — Hold TypeScript at 6.0 until typescript-eslint supports 7

> **Purpose**: one decision record (ADR). **Audience**: future agents and humans.
> **Committed**: yes. **Maintained by**: agents; immutable — superseded by a new record.

- **Status**: accepted
- **Date**: 2026-12-21
- **Project**: kickoff
- **Decided by**: the lead, at kickoff (2026-12-21)

## Context

The latest stable TypeScript is 7.1; typescript-eslint 8.76 (and eslint-config-next 16.5) declare `typescript < 6.1`.

## Decision

Every package pins `typescript ~6.0.3`. Lint at the strict, type-checked level matters more than the compiler's newest major.

## Alternatives considered

- TypeScript 7 with lint unsupported: the type-checked rules could silently misbehave.

## Consequences

Dependabot will propose 7; it is merged the week typescript-eslint and eslint-config-next accept it. Revisit then.
