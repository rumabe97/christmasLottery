# Feature Specification: Richer checker

**Feature Branch**: `002-richer-checker`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "Add a language selector and a theme selector. I want charts with total winnings or losses, and more: every chart you can think of. I want to see an overall balance of what was won and what was lost. I want animations, and the web should look much better; it looks very flat. It has to be very interactive and easy to use." (translated from the owner's Spanish)

## Clarifications

### Session 2026-12-21

- Q: When do the changes go live? → A: Each phase as soon as it passes its reviews, even during the draw on 22 December.
- Q: Which themes? → A: Light, dark and automatic (follow the device), plus a Christmas theme that works in light and dark.
- Q: How is the balance counted? → A: Both ways: the prize before tax (the first prize is 400,000 € per décimo, and that figure must appear) and the net after tax, each minus what was played.
- Q: Which charts? → A: All four: the balance with played against won; one bar per ticket; winnings by prize type; and accumulated winnings over the morning of the draw.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See my overall balance (Priority: P1)

A person holding several numbers wants one answer at a glance: did I win or lose overall, and by
how much? The page shows what they played in total, what they won before tax and after tax, and
the two balances (won before tax minus played, won after tax minus played), with the sign and
colour of a gain or a loss and the share of what they played that came back.

**Why this priority**: it is the question asked the moment the draw ends, and it needs no chart.

**Independent Test**: hold known tickets against a known draw (2025) and compare every figure
with a hand calculation.

**Acceptance Scenarios**:

1. **Given** tickets of 20 € each, one of which holds the first prize, **When** the results
   are in, **Then** the balance shows 400,000 € won before tax, 328,000 € after tax, and both
   balances minus the 20 € per ticket played.
2. **Given** tickets that won nothing, **When** the list is final, **Then** both balances are
   minus what was played, shown as a loss.
3. **Given** the draw is still running, **When** the balance shows, **Then** it says the figures
   may still grow.
4. **Given** the draw has not started, **When** the page loads, **Then** the balance shows what
   was played and that the prizes are not known yet, never a loss.

---

### User Story 2 - Choose my language and my theme (Priority: P1)

A person wants the page in their own language and in the look they like. A language selector in
the header moves to the same page in any of the five languages. A theme selector offers light,
dark, automatic and a Christmas theme. The choice of theme is remembered on the device and
applies from the first paint, with no flash of the wrong theme.

**Why this priority**: small, needed by everybody, and every later screen is reviewed in every
theme it adds.

**Independent Test**: pick each language and each theme, reload, and check the page keeps them.

**Acceptance Scenarios**:

1. **Given** the page in Spanish, **When** the person picks Galego, **Then** the same page shows
   in Galician, with the tickets still there.
2. **Given** the dark theme is chosen, **When** the page is reloaded, **Then** it paints dark
   from the first frame.
3. **Given** "automatic", **When** the device switches between light and dark, **Then** the page
   follows it.
4. **Given** the Christmas theme, **When** the device is in light or dark mode, **Then** the
   theme has a light and a dark form, and every text keeps its contrast.
5. **Given** a browser without script, **When** the person uses the language selector, **Then**
   it still works.

---

### User Story 3 - Charts of what I won (Priority: P2)

A person wants to see where their winnings came from. Four charts:

- **Balance**: a ring of played against won, with the share recovered.
- **Per ticket**: one bar per number, with what it cost and what it won, best to worst. Tapping
  or focusing a bar shows its detail.
- **By prize type**: how much came from each kind of prize (direct prize, pedrea,
  approximations, hundreds, endings, refund).
- **Over the morning**: accumulated winnings as the prizes came out, recorded on the device
  while the page was open.

**Why this priority**: it adds understanding on top of the balance, which already answers the
main question.

**Independent Test**: a known draw and known tickets produce charts whose values equal the
balance and the tickets' breakdowns.

**Acceptance Scenarios**:

1. **Given** won tickets, **When** the charts show, **Then** each value equals the figure the
   tickets and the balance give.
2. **Given** a screen reader, **When** it reaches a chart, **Then** it can read the same values
   as text.
3. **Given** the page was open during the draw, **When** prizes came out, **Then** the "over the
   morning" chart has one point per change, kept after a reload on the same device.
4. **Given** no tickets, or nothing known yet, **When** the charts' place shows, **Then** it says
   what will appear and when, with no empty axes.

---

### User Story 4 - A page that feels alive and is easy to use (Priority: P2)

A person finds the page flat. It should have depth, colour and motion:
- a décimo that looks like paper;
- cards that lift;
- winnings that count up;
- a celebration when a number wins;
- clear feedback on every tap.

It should stay just as easy to use: adding a ticket is one obvious action, and nothing important
is hidden.

**Why this priority**: it changes how the product feels, not what it answers.

**Independent Test**: the design review (`apple-web-design`) finds no P0 or P1 in any theme or
language at 320, 390 and 1280 px; with reduced motion set, nothing moves that is not essential.

**Acceptance Scenarios**:

1. **Given** a number that wins, **When** its result arrives, **Then** the ticket celebrates
   briefly and the amount counts up.
2. **Given** reduced motion, **When** the same happens, **Then** the result appears at once,
   without movement.
3. **Given** any control, **When** it is hovered, pressed or focused, **Then** it shows it.

### Edge Cases

- A balance of exactly zero reads as neither gain nor loss.
- Amounts of millions fit at 320 px and at 200 % text, as the tickets already do.
- A ticket removed during the draw leaves the "over the morning" history as it was. That history
  belongs to one draw year and starts again the next year.
- Prizes entered by hand count in the balance and the charts, and are marked as entered by hand.
- In the high-contrast mode of the system (forced colours), the charts keep their shapes and
  labels.
- A chart with a single ticket or a single prize type still reads well.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The header MUST offer a language selector with the five languages, each named in
  its own language, leading to the same page in that language. It MUST work without script.
- **FR-002**: The header MUST offer a theme selector with light, dark, automatic and Christmas.
  The choice MUST be kept on the device and MUST apply before the first paint.
- **FR-003**: The Christmas theme MUST exist in a light and a dark form. Every theme MUST pass
  the contrast check.
- **FR-004**: The page MUST show a balance with:
  - played;
  - won before tax;
  - won after tax;
  - balance before tax (won before tax − played);
  - balance after tax (won after tax − played);
  - the share recovered.

  Each figure MUST be exact to the cent, and a gain, a loss and zero MUST read differently.
- **FR-005**: While the draw runs, the balance MUST say its figures are provisional. Before it,
  the balance MUST NOT show a loss.
- **FR-006**: The page MUST show four charts:
  - balance ring;
  - per ticket;
  - by prize type;
  - over the morning.

  Each MUST have a text equivalent that a screen reader reads.
- **FR-007**: The "over the morning" history MUST be recorded on the device while the page is
  open: one point each time the total changes. It MUST be kept per draw year, and MUST never
  leave the device.
- **FR-008**: The per-ticket chart MUST let a person pick a bar by tap, click or keyboard and see
  that ticket's detail.
- **FR-009**: Motion MUST honour reduced motion. Every animation MUST be decorative or have a
  still equivalent.
- **FR-010**: The redesign MUST use the design system's tokens only, and MUST pass the design
  review with no P0 or P1. Nothing may overflow or be clipped from 320 px, in any theme or
  language, or at 200 % text.
- **FR-011**: The page MUST stay static and complete without script for what does not depend on
  the device, and MUST stay within the client JavaScript budget (260 KB).

### Key Entities

- **Balance**: played, won before tax, won after tax, the two balances and the share recovered;
  derived from the tickets and the draw, never stored.
- **ThemeChoice**: light, dark, automatic or Christmas; kept on the device.
- **HistoryPoint**: a moment and the totals at that moment (before and after tax); a list per
  draw year, kept on the device.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For the 2025 draw and a set of known tickets, every balance and chart figure equals
  the hand calculation to the cent.
- **SC-002**: The probe finds 0 overflow or clipping, and 0 targets under 44 px, at 320, 390 and
  1280 px, in 5 languages × 4 themes × light and dark, and at 200 % text.
- **SC-003**: Every colour pair passes contrast in every theme.
- **SC-004**: Client JavaScript stays at or under 260 KB, and mobile Lighthouse stays at or
  above 90.
- **SC-005**: A reload in a chosen theme paints it from the first frame, with no flash.

## Assumptions

- The results feed gives no times for each prize. The "over the morning" chart can only hold
  what this device saw while the page was open.
- "Automatic" is the default theme.
- The Christmas theme is a palette over the same tokens: red, gold and green, in light and dark.
- Charts are drawn by the app itself, with no chart library, to stay inside the JavaScript
  budget.
