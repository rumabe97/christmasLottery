# Data model: Richer checker

> **Purpose**: the shapes project 002 adds. **Audience**: backend, frontend, tests.
> **Committed**: yes. **Maintained by**: the executor.

## Balance (engine, derived, never stored)

`balance(tickets: readonly NewTicket[], results: readonly TicketResult[], status: DrawStatus): Balance`

| Field | Type | Meaning |
| --- | --- | --- |
| `playedCents` | integer | sum of every ticket's `wagerCents` |
| `grossCents`, `netCents` | ExactCents | as `totals` (prize before and after the withholding) |
| `grossBalanceCents`, `netBalanceCents` | ExactCents, may be negative | won − played |
| `recovered` | number 0…∞ | `gross / played` (0 when nothing was played) |
| `known` | boolean | false before the draw: the page then shows "not known yet", never a loss |
| `partial` | boolean | true until the list is final |

The balance is exact, like everything else in the engine: rounding happens only at display, with
`roundCents`.

## PrizeTypeShare (engine, derived)

`byPrizeType(tickets, results): Record<PrizeType, ExactCents>`, the holder's gross share, where
`PrizeType` is one of:

| Prize type | Categories |
| --- | --- |
| `direct` | first, second, third, fourth, fifth |
| `pedrea` | pedrea |
| `approximations` | approx_first, approx_second, approx_third |
| `hundreds` | hundred_first … hundred_fourth |
| `endings` | ending_first … ending_third |
| `refund` | refund |

Invariant: the six values sum exactly to `totals().grossCents`.

## ThemeChoice (device)

- **Key**: `christmas-lottery:theme:v1`. **Value**: `"auto" | "light" | "dark" | "christmas"`.
  The default, and any value it cannot read, is `auto`.
- **On `<html>`**:
  - `data-scheme` is `light` or `dark`, or absent for `auto` and `christmas`, which
    follow the device;
  - `data-theme` is `christmas`, or absent.

## HistoryPoint (device)

- **Key**: `christmas-lottery:history:v1`.
- **Value**: `{ year: number, points: { at: ISO string, grossCents: number, netCents: number }[] }`.
- **Rules**:
  - A point is added only when the rounded totals differ from the last point.
  - Another year's history is replaced.
  - At most 500 points are kept, oldest dropped.
  - The value is validated with zod on read; anything invalid reads as empty.
