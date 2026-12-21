# 0002 — Keep tickets on the device, with no accounts and no database

> **Purpose**: one decision record (ADR). **Audience**: future agents and humans.
> **Committed**: yes. **Maintained by**: agents; immutable — superseded by a new record.

- **Status**: accepted
- **Date**: 2026-12-21
- **Project**: kickoff
- **Decided by**: the owner, in the brief ("for now, the data will be stored locally")

## Context

The tickets are the only thing the product holds about a person. Holding them on a server means accounts, a database, a privacy policy with teeth, and cost.

## Decision

Tickets live in `localStorage` (versioned key, validated on read). No route accepts a ticket. No database, no auth.

## Alternatives considered

- Accounts with a database: sync across devices, at the price of personal data and hosting.
- IndexedDB: more room than needed for a few dozen numbers.

## Consequences

Nothing to breach and nothing to delete on request; a second device starts empty. Sharing a list later must work without a server (a link or a file). The `migration-reviewer` agent was removed.
