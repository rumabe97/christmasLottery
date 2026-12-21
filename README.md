# christmas-lottery

Check your Spanish Christmas Lottery (Sorteo Extraordinario de Navidad) tickets live: enter
each number and what you played on it, see each one drawn as a décimo, and — during the draw —
what every number has won, prize by prize, gross and net of tax. Five languages (es, en, ca,
gl, eu). Tickets stay in your browser.

## Run it

```bash
pnpm install && pnpm hooks:install
pnpm dev                 # http://localhost:3000 → redirects to your language
pnpm gate                # lint, types, tests, contrast — before a push
pnpm gate --full         # + coverage, build, static pages, budget, end-to-end, audit
```

Node 24+, pnpm. Copy `apps/web/.env.example` to `apps/web/.env.local` only to change a default.

## Where things are

- `apps/web` — the Next.js app ([`apps/web/AGENTS.md`](./apps/web/AGENTS.md))
- `packages/lottery-engine` — ticket and prize rules, pure TypeScript
- [`docs/PRODUCT.md`](./docs/PRODUCT.md), [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md),
  [`docs/ROADMAP.md`](./docs/ROADMAP.md), [`docs/reference/deployment.md`](./docs/reference/deployment.md)
- [`AGENTS.md`](./AGENTS.md) — how work is done here (agents, skills, gate)

Not affiliated with SELAE (`Loterías y Apuestas del Estado`). Results are provisional until the
official list is published.
