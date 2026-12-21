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
- From project 001 the draw's results are read server-side. Playwright starts `feed-stub.mjs`
  (:4999, plain node) beside the app and points `DRAW_FEED_URL` at it, so no run ever
  depends on the live feed. A test selects the stub's state (`not-started`, `partial`,
  `final`, `down`) with `POST /__state?name=…`; the recorded draws are re-dated to 2026.
  One worker, because both projects share the stub.

| Suite | What it proves |
| --- | --- |
| `checker.spec.ts` | Languages, and a ticket added, kept across a reload and removed |
| `live.spec.ts` | The live draw: waiting band, winners appearing without a reload, the final list and polling that stops, a feed that is down keeping the last good results, the provisional notice, and no request carrying a ticket number or a body |
