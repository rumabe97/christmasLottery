---
name: local-probe
description: Look at a web change in a real Chrome before it ships - a production build of the web surface against the local API, at 320, 390 and 1280 px, light and dark, every theme and language, with a throwaway account for the signed-in screens. Use after changing any screen, component, stylesheet or dictionary, when the owner asks how something looks, or to reproduce something seen on a phone.
argument-hint: "[paths to open] [what not to press]"
---

# Local probe

A production build of the web surface and the local API, opened in a real browser, with
nothing leaving the machine: no mail, no paid call, never the production database. Paths to
open, if the caller gave any: `$ARGUMENTS`. Otherwise, the screens the change touches — in
every language when a dictionary changed.

`PROBE_DIR` is your **scratchpad directory**: logs, screenshots, session cookies and the
browser driver live there, and none of them belongs in the repository.

```bash
export PROBE_DIR="<your scratchpad directory>/probe"
S=.claude/skills/local-probe/scripts
```

## 1. Start the surfaces, built for production

A development server hides what a production build shows (static pages that stopped being
static, a hydration mismatch, a missing asset). Build the web surface, start it and the API
on the ports `workspace.config.json` gives them, against the **local** database, with every
mail and paid provider stubbed. The exact commands are in the web surface's `AGENTS.md`
§ Probe; `/kickoff-workspace` writes a `servers.sh start|stop` beside `probe.mjs` that
does it and refuses when a port is taken or the environment points at production.

## 2. The browser driver, once per scratchpad

```bash
npm install --prefix "$PROBE_DIR" --no-save playwright-core
```

It drives the Chrome already on the machine (`CHROME_PATH` to name another), so nothing is
downloaded.

## 3. Look

```bash
node $S/probe.mjs --paths /,/en --base http://localhost:<web port>
node $S/probe.mjs --paths /settings --views narrow --schemes dark --themes <name> --theme-key <key>
```

Each line is one page in one viewport, scheme and theme: the status, where it landed if it
was redirected, how far it overflows sideways — scrolled **or clipped** — and its `h1`. It
exits 1 on a 4xx/5xx, on any sideways overflow, or when the page throws.

`hint:` lines are for you to judge, not to obey: a control under 44px on a touch viewport
may have its target elsewhere (a wrapping label, a pseudo-element that grows it).

**Then open the screenshots** in `$PROBE_DIR/shots` with the Read tool. A green line says
the page fits; it does not say the page is right. Look at the narrow one and the dark one
first — that is where things break. When the workspace has design sheets, compare each
screen to its sheet: "it looks fine" is not the bar, "it looks like the design" is.

## 4. The signed-in screens

Accounts are made through the API the way the end-to-end harness makes them, by a script
beside `probe.mjs` (`account.mjs create <cookie-file>`), with an address under a reserved
domain (`@probe.invalid`) that every helper refuses to go beyond. Pass the cookie file with
`--cookie-file`, and `--dismiss` when a first-run tour covers the screen.

**Never write a row by hand** to reach a state — no SQL, no repository call around the
rules. If the script cannot build the state you need, stop and tell the lead, who extends it.

## 5. Always finish

Delete every account the probe made and stop the servers — even when the probe failed
half-way, especially then.

## What this cannot tell you

- **A phone.** Safe areas, the installed app, web push, a screen reader's actual reading
  are only real on the device. Say so in the report; the owner tests on one.
- **Offline, and the first visit.** A flow that signs in and then navigates has warmed
  every cache: test a first visit in a fresh context that opens the screen once.
- **A provider's round trip.** A button can be followed as far as the provider's own page.

## Report

What was opened and at which sizes, themes and languages; what the lines said; what the
screenshots showed that the lines could not; every hint you judged, and how. That the
accounts are deleted and the servers are stopped.
