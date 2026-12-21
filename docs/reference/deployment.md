# Deployment

> **Purpose**: where the product runs, what each surface needs, how a change reaches
> production and how to check and undo it. **Audience**: agents and the owner.
> **Committed**: yes. **Maintained by**: agents draft, owner approves. Never a secret here.

## 1. Hosting

| Surface | What it is | Host | Project | Deployed from |
| --- | --- | --- | --- | --- |
| web | Next.js 16 (`apps/web`) | Vercel, Hobby plan (free, personal use) — https://christmaslottery.vercel.app | created by the owner, root directory `apps/web` | `main` after the required checks |
| Database | none (decision 0002) | — | — | — |

One origin. The web app reads the public results feed server-side; the browser calls only
its own origin.

## 2. Environment variables — web

| Variable | Public to the browser? | Where it is set | What breaks without it | Production rule |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes (not secret) | Vercel project settings, production | canonical URLs and the sitemap point at localhost | the production origin, https |
| `DRAW_FEED_URL` | no (not secret either) | only to change source | defaults to the community feed | unset, unless the source moves |

Both are validated at boot (`apps/web/src/env.ts`); `apps/web/.env.example` lists them.
CI needs no secret. Repository variables for the smoke check: `SMOKE=on`, `WEB_URL`.

## 3. How production is reached

- **Only a green pull request.** `main` protected; required checks `checks` and `end-to-end`;
  direct pushes off. Only the owner changes these settings.
- Vercel builds every push to `main`; previews for pull requests work as-is (no origin rules).
- Agents never deploy by hand. Dependabot minors and patches merge themselves on green.

## 4. What each deploy does

```
1. pnpm install, next build (environment validated, every language prerendered)
2. publish
```

No migrations: nothing is stored server-side.

## 5. Post-deploy smoke check

`scripts/smoke.mjs`: health, every language's page (lang and h1), a bare visit redirects to a
language, sitemap and robots. Runs after each production deploy and hourly
(`.github/workflows/production.yml`) once the owner sets `SMOKE=on` and `WEB_URL`.

## 6. Rollback

The owner promotes the previous deployment in Vercel's dashboard. No data to restore.

## 7. Go-live checklist

- [x] Vercel project created, repository connected, root `apps/web`, Node 24 (2026-12-21).
- [x] `NEXT_PUBLIC_SITE_URL` set to the production origin (the canonical and the sitemap say
      https://christmaslottery.vercel.app); `production.pages` in `workspace.config.json` set to it.
- [ ] Branch protection on `main` with `checks` and `end-to-end`.
- [ ] `SMOKE=on` and `WEB_URL` as repository variables; first smoke run green.
- [ ] Legal notice and privacy note reviewed (`legal`): no personal data collected; the app
      is not official.
- [x] Before 22 Dec 09:00: `/api/draw` answers with the 2026 season's status (project 001):
      200, `year: 2026`, `status: "not_started"` on 2026-12-21.
