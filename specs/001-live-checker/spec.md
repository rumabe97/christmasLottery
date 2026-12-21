# Feature Specification: Live checker

**Feature Branch**: `001-live-checker`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "Live checker for the Spanish Christmas Lottery (project 001). A person who has entered their numbers and amounts wants, during the draw on 22 December, to see in real time what each number has won: every prize category it wins (the direct prize from the official list, approximations to the first, second and third prizes, the hundred of the top prizes, the last two digits of the first three prizes, the refund on the last digit of the first prize), each per décimo and scaled to what they played, gross and net of the 20 % withholding on the part above 40,000 EUR per décimo, with a total for each number and for all their numbers. Results come from a public results feed and update by themselves while the draw is on; when the feed is unavailable the person can enter drawn prizes by hand. The app must never show a prize that is not the official one and must say results are provisional until the official list is final. The prize rules are checked against the official lists of the 2024 and 2025 draws with zero mismatches. Counts read correctly in singular and plural in all five languages. Deadline: usable before the draw starts on 2026-12-22 09:00 Europe/Madrid."

## Clarifications

### Session 2026-12-21

- Q: What can be typed by hand when the feed fails? → A: The 13 top prizes (1st, 2nd, 3rd, two 4th, eight 5th); pedrea stays unknown until the source returns.
- Q: How does a winning ticket look? → A: The breakdown and the gross/net total on the décimo itself, highlighted with a short animation (none under reduced motion); a ticket that wins nothing is muted.
- Q: Where is it used on the day? → A: Hosted on Vercel Hobby; the owner creates the project tonight.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See what each of my numbers has won (Priority: P1)

A person has entered their numbers, each with what they played on it. Once prizes are known,
each ticket shows whether it won, every prize category it won with the amount per décimo, the
amount that is theirs for what they played, and that amount net of tax. A total sums all
their numbers.

**Why this priority**: it is the one job of the product; everything else feeds it.

**Independent Test**: load a known past draw's results (2025) and a set of numbers with known
official prizes; every ticket shows exactly the official amounts.

**Acceptance Scenarios**:

1. **Given** I hold the first prize's number with 20 €, **When** results are known,
   **Then** that ticket shows the first prize per décimo, my share equal to it, and its net
   after withholding. The first prize's own number takes no refund, hundred or ending of itself.
2. **Given** I hold the number right before or after the first, second or third prize,
   **When** results are known, **Then** the ticket shows the approximation prize for it.
3. **Given** I hold a number sharing the first three digits of a top prize (its hundred) or its
   last two digits, or the last digit of the first prize, **Then** the ticket shows the hundred,
   ending or refund prize respectively, and all prizes a number wins add up.
4. **Given** I played 5 € on a winning number, **Then** my share is one quarter of the prize
   per décimo; **Given** 60 €, three times it.
5. **Given** a prize above 40,000 € per décimo, **Then** the net shows 20 % withheld on the part
   above 40,000 € per décimo, that exemption scaled to my share; at or below it, net equals gross.
6. **Given** a number wins nothing, **Then** its ticket says so plainly, with no amount, and is muted.
7. **Given** a number wins, **Then** its décimo is highlighted, with a short animation that does
   not play under reduced motion.
8. **Given** several tickets, **Then** a total shows gross and net for all of them, and how many
   numbers won.

---

### User Story 2 - It updates by itself during the draw (Priority: P1)

While the draw is on, the person keeps the page open; as prizes come out, their tickets
update without reloading. The page says whether the draw has not started, is in progress,
or has finished, when results were last updated, and that results are provisional until
the official list is final.

**Why this priority**: "in real time" is the owner's request, and the draw is the only day
the product matters.

**Independent Test**: serve a sequence of result states (not started → partial → complete)
and watch the page follow them without a reload.

**Acceptance Scenarios**:

1. **Given** the draw has not started, **Then** the page says so, shows when it starts, and no
   ticket shows a prize.
2. **Given** the draw is in progress and a new prize is published, **When** the person waits on
   the page, **Then** within about a minute the affected tickets show it, with no reload.
3. **Given** the page is in a background tab, **Then** it does not keep asking for results, and
   it catches up as soon as it is visible again.
4. **Given** the draw has finished and the list is complete, **Then** the page stops asking.
5. **Given** any results are shown, **Then** a notice says they are provisional and not official.

---

### User Story 3 - Enter drawn prizes by hand when the feed fails (Priority: P2)

If the results source is unreachable or late, the person can type the top prizes as they
hear them (first, second, third, the two fourth and the eight fifth prizes) and see their
tickets checked against those; derived categories are computed from them. What they typed is
clearly marked as entered by hand, kept on the device, and can be cleared. When the source
answers again, its results take over.

**Why this priority**: the source is a third party with no guarantee; without this, a failure
on the day leaves the person with nothing.

**Independent Test**: with the source offline, enter a first prize by hand; tickets update.

**Acceptance Scenarios**:

1. **Given** the source is unreachable, **Then** the page says so and offers manual entry.
2. **Given** I enter the first prize by hand, **Then** tickets show its direct prize,
   approximations, hundred, ending and refund, marked as entered by hand.
3. **Given** the source later publishes a prize that differs from what I typed, **Then** the
   source wins and the page says my entry was replaced.

---

### User Story 4 - Correct counts in every language (Priority: P3)

Counts read correctly in the singular and the plural in Spanish, English, Catalan, Galician
and Basque ("1 número", "3 números").

**Independent Test**: one ticket and three tickets, in each language.

**Acceptance Scenarios**:

1. **Given** one ticket, **Then** the count reads in the singular in every language.

### Edge Cases

- Approximations wrap around the ends: the number before 00000 is 99999 and after 99999 is 00000.
- A number that wins a top prize is not also paid that prize's hundred or ending for itself.
- The two fourth prizes and the eight fifth prizes are separate prizes; a number can sit in the
  hundred of more than one of them.
- A partial list during the draw: a number shows only what is known so far, and the total says
  it may grow.
- The source answers with something unreadable or for the wrong year: treated as no answer.
- No tickets entered: the draw status still shows; no totals.
- A share that does not divide a prize evenly: amounts are rounded to the cent only when shown,
  never accumulated with rounding.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST compute, for any five-digit number, every prize category it wins
  under the official programme of the Christmas draw, per décimo, from the drawn prizes alone.
- **FR-002**: The system MUST scale each prize to the amount played (amount ÷ 20 € décimos).
- **FR-003**: The system MUST show for each ticket its categories, amounts per décimo, the
  person's share, and the share net of the 20 % withholding on the part above 40,000 € per
  décimo (exemption scaled to the share); and a gross and net total over all tickets.
- **FR-004**: The system MUST obtain results from a public source without the person doing
  anything, refresh them while the draw is in progress, and stop when it is complete.
- **FR-005**: The system MUST show the draw's status, the time of the last update, and a
  notice that results are provisional and not official.
- **FR-006**: The system MUST NOT send a person's tickets anywhere; results flow to the device,
  never the other way.
- **FR-007**: The system MUST let the person enter the top prizes by hand when the source fails,
  mark them as such, keep them on the device, let them clear them, and prefer the source's
  results when available.
- **FR-008**: The system MUST treat a source answer that fails validation as no answer.
- **FR-009**: The prize computation MUST reproduce the official 2024 and 2025 lists for all
  100,000 numbers with zero mismatches, checked by a repeatable instrument.
- **FR-010**: Counts MUST use correct singular and plural forms in all five languages; all new
  text exists in all five.
- **FR-012**: The system MUST mark a winning ticket visually and mute one that won nothing;
  motion is skipped under reduced motion.
- **FR-011**: A screen reader MUST be told when a ticket's prize changes, without being flooded
  by every refresh.

### Key Entities

- **Drawn prize**: a number, its category (first … fifth, pedrea) and its amount per décimo.
- **Draw snapshot**: the draw's status, its last update time, its year, and the drawn prizes
  known so far; from the source or entered by hand.
- **Prize line**: one category a number wins and its amount per décimo.
- **Ticket result**: a ticket's prize lines, its gross share and its net share.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For the 2024 and 2025 draws, the computed total for every one of the 100,000
  numbers equals the official list, to the cent.
- **SC-002**: During the draw, a prize published by the source appears on an open page within
  60 seconds of the source publishing it.
- **SC-003**: A person with 10 tickets sees all of them checked within 2 seconds of results
  arriving, on a mid-range phone.
- **SC-004**: With the source offline, a person can enter the first prize and see their tickets
  checked in under 1 minute.
- **SC-005**: Usable in production before 2026-12-22 09:00 Europe/Madrid.

## Assumptions

- The official 2026 programme keeps the 2025 structure: 1st 400,000 €, 2nd 125,000 €, 3rd
  50,000 €, two 4th of 20,000 €, eight 5th of 6,000 €, 1,794 pedrea prizes of 100 € per décimo;
  approximations 2,000 / 1,250 / 960 €; hundreds and endings 100 €; refund 20 €. Verified
  against the official 2026 programme before implementation.
- The source used is the community JSON republication of RTVE's lists, refreshed about every
  five minutes on draw day; "real time" therefore means within a minute of the source.
- The withholding is 20 % on the part above 40,000 € per décimo, as in force in 2026.
- No accounts; tickets stay on the device (decision 0002).
- Notifications when the page is closed, and checking other draws, are out of scope.
