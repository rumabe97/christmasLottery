# Data model — Live checker

> **Purpose**: the shapes this project adds. **Audience**: the executor. **Committed**: yes.
> **Maintained by**: `/plan-project`.

All money is integer cents. Numbers are five-digit strings (`"00042"`), as tickets already are.

## DrawSlots

Thirteen positional slots, each a number or `null` (not drawn yet).
`first`, `second`, `third`: one each; `fourth`: two; `fifth`: eight.

## DrawSnapshot (the route's body; the engine's input)

| Field | Type | Rule |
| --- | --- | --- |
| `year` | int | the draw's year |
| `status` | `not_started` \| `in_progress` \| `finished` \| `final` | from the feed's status (research §3) |
| `startsAt` | ISO date-time | the draw's start |
| `updatedAt` | ISO date-time \| null | the feed's timestamp |
| `slots` | DrawSlots | |
| `pedrea` | string[] | sorted, unique, at most 1,794 |
| `unreconciled` | string[] | numbers whose official total the rules cannot explain; at most 50, or the snapshot is refused |
| `source` | `feed` \| `manual` | |

## ManualDraw (localStorage `christmas-lottery:manual-draw:v1`)

`{ year, slots: DrawSlots, savedAt }`. Validated on read; an invalid value is discarded.
`mergeManual(feed, manual, drawYear)` (a hand entry of another year, or saved before the draw's
start, is ignored, so a test the evening before never pays on the day; the 4th and 5th
prizes merge as groups, so a number typed in another position than the feed's is confirmed, not
doubled; a number typed twice is refused by the schema):
- each slot the feed has wins over the manual one;
- an empty feed slot keeps the manual entry;
- the result is `source: "manual"` if any manual slot was used;
- the result lists the slots where the feed replaced a different manual value (story 3,
  scenario 3).

## PrizeLine

`{ category, perDecimoCents }`. `category` is one of:
`first`, `second`, `third`, `fourth`, `fifth`, `pedrea`,
`approx_first`, `approx_second`, `approx_third`,
`hundred_first` … `hundred_fourth`, `ending_first` … `ending_third`, `refund`.

## TicketResult

| Field | Rule |
| --- | --- |
| `lines` | PrizeLine[], in the official order |
| `perDecimoCents` | sum of lines |
| `grossCents` | `perDecimoCents × wagerCents / 2000`, exact. Wagers are whole cents and 2000 divides by 100, so the result is kept as a {numerator, denominator} fraction and rounded once, in display |
| `netCents` | gross − 20 % × max(0, gross − 40,000 € × wager / 20 €) |
| `state` | `won` \| `nothing` (only once the feed says finished or final) \| `pending` (no prize yet, one may come) \| `unknown` (the number is unreconciled) |

## Totals

Sums of gross and net over all tickets, the number of tickets that won, and `partial: true`
while the status is not `final`.
