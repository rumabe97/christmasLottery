# Architecture

> **Purpose**: the shape of the system and the rules it may never break. **Audience**:
> every agent before feature work; the reviewers, always. **Committed**: yes.
> **Maintained by**: agents draft, the owner approves; updated in the same change that
> alters the design. Written by `/kickoff-workspace`; until then this is a skeleton.

## Surfaces

<!-- One row per surface of workspace.config.json: what it is, what it may reach, what it
     must never hold (a database connection, a secret, a key). -->

## Dependency chain

<!-- Who imports whom, and what crosses each boundary (types only? data over HTTPS?). -->

## Data

<!-- Where it lives, who owns each kind, what is sensitive, how an account's deletion
     reaches every table, what leaves the system and to whom. -->

## Invariants

Changing one is a security or privacy regression, not a refactor. The general ones are in
`docs/reference/security-invariants.md`; the product's own are listed here, each with the
test that would fail if it broke.

<!-- 1. … — enforced in <path>, proven by <test>. -->

## Decisions that shaped this

<!-- Links to docs/decisions/. -->
