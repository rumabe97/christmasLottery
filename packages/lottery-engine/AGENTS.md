# AGENTS.md — packages/lottery-engine

> **Purpose**: how to work in the prize engine. **Audience**: `backend`, `domain-evaluator`.
> **Committed**: yes. **Maintained by**: agents.

The product's core: pure TypeScript, no I/O, no framework, no clock. Owner: `backend`.
Imported as source by `apps/web` (`exports: ./src/index.ts`, `transpilePackages`).

## Commands

`pnpm --filter @christmas-lottery/lottery-engine <lint | ts:check | test | test:coverage>` —
Vitest, coverage thresholds 95 % (a ratchet). From project 001: `evaluate`, the instrument
`domain-evaluator` runs (replays a past draw's official list for all 100,000 numbers).

## Rules

- **Money is integer cents.** A share of a décimo is the fraction wager / 2000 (`shareOfDecimo`),
  multiplied before dividing, rounded once and only where it is shown.
- **Numbers are five-character strings** (`ticketNumberSchema`): `00042` is not `42`.
- **Every rule cites its source** in a comment: the official programme of the draw (SELAE's
  prize table for the year). A rule changed is a rule re-verified against a past draw.
- External data (the results feed) is validated with the zod schemas exported here; the web
  app imports them rather than writing its own.
- One concept per file (`ticket.ts`, `share.ts`, later `prizes/…`), named exports, a test beside each.

## Official documentation

- SELAE, Sorteo Extraordinario de Navidad — prize programme and rules:
  https://www.loteriasyapuestas.es/es/loteria-nacional/historia-del-juego/el-sorteo-extraordinario-de-navidad-y-sus-premios
  (fetch the 2026 programme before changing a prize rule).
- Agencia Tributaria — the 20 % special levy on lottery prizes above 40,000 € (verify the
  current exemption before changing the net calculation).
- Zod: https://zod.dev · Vitest: https://vitest.dev/guide/
