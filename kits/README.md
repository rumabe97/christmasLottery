# Kits — working scripts from the workspace this seed came from

> **Purpose**: scripts that proved themselves in one real product and are tied to one
> stack. They are **reference implementations, not installed tooling**: nothing in the
> seed runs them. `/kickoff-workspace` adapts the ones that match the chosen stack into
> `scripts/` or the probe skill, wires them into the gate, and deletes this directory.
> **Audience**: the kickoff, and agents adapting a kit. **Committed**: yes, in the seed
> only. **Maintained by**: agents.

They still carry the names, paths, routes and ports of the product they were written for.
Adapting one means reading it whole and replacing those — not running it as it is.

| Kit | For | What it does |
| --- | --- | --- |
| `drizzle/check-migrations.mjs` | Drizzle ORM migrations | Refuses a merged migration that was edited, a destructive statement with no reviewed-destructive line, a journal that does not match its files, and (with `--drift`) a schema changed with no migration |
| `next/check-static-pages.mjs` | Next.js App Router | After a build: every public page, in every language, is still prerendered |
| `next/check-contrast.mjs` | A `themes.css` with one block per theme | Every text and control colour pair of every theme meets its contrast ratio |
| `nest-next-probe/servers.sh` | NestJS API + Next.js web | Builds both for production and starts them locally; refuses a taken port or a production database |
| `nest-next-probe/guard.mjs` | Any Postgres | Says whether the configured database is production by comparing hosts, printing neither |
| `nest-next-probe/baseline.mjs`, `widths.mjs` | Any web app | Screenshot baselines, and a sweep of every width between two sizes looking for overflow |
| `postgres-local/local-pg.mjs` | PostgreSQL, from the `embedded-postgres` package: no Docker, no sudo | `pnpm db:local start\|stop\|status\|reset` — the local database every test and dev script uses instead of the hosted one. Its `status` and `reset` still name the origin's tables and seed files |
| `hosting/smoke.mjs` | Any hosted web + API | Asks production what a person would after a deploy: hosts up, public pages, the doors that must be shut |

A stack with no kit gets the same checks written fresh, from `docs/reference/standards/`.

The probe's account script is not here: it is the product's own routes and rules, written
by `/kickoff-workspace` from the end-to-end harness once accounts exist.
