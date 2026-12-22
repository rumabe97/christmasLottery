# Product

> **Purpose**: what this workspace exists to build — the problem, the people, the scope and
> who answers for it. **Audience**: the owner and every agent, before any feature work.
> **Committed**: yes. **Maintained by**: the owner decides; agents draft.

## What it is

A web app for the Spanish Christmas Lottery (Sorteo Extraordinario de Navidad, 22 December).
A person writes down the numbers they hold and what they played on each — a whole décimo
(20 €), several, or a share — and, while the draw is on, the app tells them in real time what
each number has won, broken down prize by prize, gross and net of tax. Each number is drawn
as a décimo, the ticket people know.

It runs at https://christmaslottery.vercel.app (since 2026-12-21, project 001).

## Who it is for, and the job it does for them

One person (the owner, then anyone they share it with) holding several numbers — their own,
the office's, the family's shares. The first screen does one job: **"which of my numbers won,
and how much is mine?"**, without checking each number by hand against a list of 1,807 prizes.

## Scope

- **In (first season)**: entering numbers and amounts; the per-number breakdown (direct prize,
  approximations, hundreds, last-two-digit endings, refund) scaled to the amount played; gross
  and net of the 20 % withholding above 40,000 € per décimo; a donation a participation slip
  carries on top of what it plays (counted in what was spent, never in a prize); the same number
  entered more than once, each entry its own card, or one card held as several identical slips
  (copies); a ticket edited in place; live updates during the draw;
  entering drawn prizes by hand when the feed fails; five languages (es, en, ca, gl, eu).
- **Out, and why**: accounts and sync across devices (data stays on the device — decided at
  kickoff); buying tickets or anything with money; other draws (El Niño is a later milestone);
  scanning a ticket's barcode (later).

## Who runs it

A private individual, for personal use. Offered in Spain, in Spanish, English, Catalan,
Galician and Basque. Not commercial; hosting on a personal free tier (Vercel Hobby).

## What it must never do

- **Show a prize that is not the official one.** Every amount comes from the prize engine
  (`packages/lottery-engine`) applied to the official list; a figure it cannot compute is
  shown as unknown, never guessed.
- **Present the app as official.** It is not SELAE's checker; results are provisional until
  the official list is published, and the app says so.
- **Send a person's numbers anywhere.** Tickets live in the browser only; the server reads the
  public results and never receives a ticket.

## How it makes money, and what it costs to run

It does not make money. Running cost: 0 € — Vercel Hobby (personal, non-commercial use) and a
free public results feed. No paid API, no database.
