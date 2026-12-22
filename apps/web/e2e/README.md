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
| `support.ts` | Not a suite: the helpers the draw suites share (stub state, held tickets, requests, the page's clock) |
| `checker.spec.ts` | Languages, and a ticket added, kept across a reload and removed |
| `manual.spec.ts` | Prizes entered by hand with the feed down: the way in stays reachable, a typed first prize pays a held ticket and is marked, the feed replaces it and says so, a duplicate or malformed number is refused with focus, and clearing removes the mark |
| `balance.spec.ts` | The overall balance: a first prize at 20 € shows 400.000,00 € / 328.000,00 € and balances of +399.980,00 € / +327.980,00 € (partial and final feed), a losing set shows a loss of what was played, before the draw shows played and "not known yet" with no loss, and the provisional tag lasts only while the draw runs |
| `charts.spec.ts` | The four charts: the ring's table equals the balance band's figures, bars go best to worst, the types table splits a first prize from a refund, a bar opens and closes its detail by keyboard, "Ver como tabla" shows the table, the morning history records a point per change of totals, keeps them across a reload and replaces another year's, nothing scrolls sideways at 320 px, and before the draw the section shows no figures (and does not exist without tickets) |
| `motion.spec.ts` | The living design: under reduced motion nothing counts, bursts or animates and every amount is final at once; with motion a ticket that wins in front of the page celebrates once and never on a reload, and an amount's text is final from its first frame; the live preview fills as 0, 7, 2 are typed and the caret moves; during the draw the board lists the first prize first; a returning device lays the board before the form and Tab reaches the number from the last ticket, a first visit leads with the form |
| `donations.spec.ts` | Donations and add again: a donation counts in what was spent (band and ring) and never in the prize, a ticket stored without one still shows and is checked, an invalid donation shows its field error and stores nothing, "Añadir otra vez" fills the number, focuses the wager and a second add makes a second card; editing a ticket in place (copies, donation, Escape and Cancelar, refused copies), a prize above the exemption netting per slip, and the three card actions sitting in one row at 44 px |
| `add-copies.spec.ts` | The add form's Veces field: prefilled 1, refused values with a field error and nothing stored, copies 3 tripling prize and spend and surviving a reload, reset to 1 after an add and after "Añadir otra vez" |
| `prizes-zones.spec.ts` | The top prizes table (thirteen rows pending before the draw, the numbers out so far, all of them when final, the pedrea count, "Es tuyo" on a held winner, a hand-typed prize marked) and the folding zones (first-visit defaults, click and Enter/Space fold and unfold each, folds kept across a reload and hidden before any script runs, "Añadir otra vez" opening a folded form and focusing the wager) |
| `header.spec.ts` | The header menus: Galego goes to `/gl` with the held tickets, the language links navigate with JavaScript off, a chosen Dark is on `<html>` after a reload with the app's scripts blocked, Christmas keeps following the device scheme, Automatic clears the choice and follows the device |
| `live.spec.ts` | The live draw: waiting band, winners appearing without a reload, the final list and polling that stops, a feed that is down keeping the last good results, the provisional notice, and no request carrying a ticket number or a body |
