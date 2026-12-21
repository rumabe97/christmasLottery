# Roadmap

> **Purpose**: milestone-level direction — what is next, what is later, what was decided
> against. **Audience**: the owner and the planner. **Committed**: yes.
> **Maintained by**: the owner and agents. A milestone becomes a project in `specs/` when
> it is planned; a delivered one is a line under *Done* with its project's number.

## Now

- The 2026 draw itself (22 Dec): watch the feed, and confirm the live results on a real phone.

## Next

- A second results source behind the same adapter (RTVE directly, or a paid API) for when the
  community feed lags.
- Share a list of numbers (a link or a file), still without an account.

## Later

- El Niño draw (6 January) with its own prize table.
- Scanning a décimo's code with the camera.
- Installable app (PWA) with a notification when one of my numbers wins.

## Decided against, and why

- **Accounts and a database** for the first season: the job is done on one device, and
  holding nobody's data is the cheapest privacy (decision 0002).
- **A push channel (SSE/WebSockets)**: upstream updates every ~5 minutes (decision 0003).

## Done

- Kickoff (2026-12-21): the workspace, the web surface, the ticket entry screen.
- **001 — Live checker** (2026-12-21, `specs/001-live-checker/`): the prize engine with the
  official rules, `/api/draw` over the community feed, polling during the draw, the per-number
  breakdown (gross and net) with totals, hand entry of the drawn prizes, and the evaluator
  replaying Navidad 2024 and 2025. Live at https://christmaslottery.vercel.app.
