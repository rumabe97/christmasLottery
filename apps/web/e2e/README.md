# End-to-end suites — apps/web

> **Purpose**: what the browser suites cover and how to run them. **Audience**: the `tests`
> agent and anyone changing a screen. **Committed**: yes. **Maintained by**: `tests`.

- Runner: Playwright (`playwright.config.ts`), against a **production build** on port 3000,
  in the installed Chrome (`channel: 'chrome'`) at a desktop and a phone size.
- Run: `pnpm --filter @christmas-lottery/web build && pnpm --filter @christmas-lottery/web test:e2e`.
  A server already on :3000 is reused locally; CI starts its own.
- No accounts and no database: every test gets a fresh browser context, so the tickets kept
  in `localStorage` start empty. There is no isolation case between people to write until
  there are accounts — the device is the boundary.
- From project 001 the draw's results are read server-side; tests set `DRAW_SOURCE=fixture`
  so no run ever depends on the live feed.
