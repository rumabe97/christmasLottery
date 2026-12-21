# Accessibility checklist

> **Purpose**: the WCAG 2.2 AA checklist as this workspace applies it, and the house rules that are stricter.
> **Audience**: agents
> **Committed**: yes
> **Maintained by**: agents draft, owner approves

Target: **WCAG 2.2 AA**, plus the house rules below where they are stricter. Companion
standards: [web](standards/web.md), [performance](performance.md).

## 1. The owner's first condition

**Nothing overflows or clips at any width, theme or language.** That means no horizontal
scroll, no cut-off text, no control running past its card, at 320px and at 200% text or
zoom, in every theme and in every language (longer translations wrap; they do not
truncate). A hit fails the change, whatever else is right with it.

How to hold it:

- Side gutters are capped by the screen width so large text does not spend half the row
  on padding.
- Grid tracks never ask for more than their box: `repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`,
  never `minmax(14rem, 1fr)`. A card's column is `minmax(0, 1fr)`, and a `fieldset`
  needs `min-inline-size: 0`.
- Use a width media query in `rem` (for example under `17rem`) to mean "the text is large
  for this screen": rows that pair a title with an action wrap, quantities go under
  names, button labels wrap.
- **A probe that reports document overflow of 0 is not the whole answer.** If the page
  clips overflow on `html` or `body`, the document reads 0 while content is cut off.
  Measure each element's right edge against the viewport width, and compare
  `scrollWidth` with `clientWidth` box by box.
- A defect inside a panel that opens on a tap needs a script that opens it **and fails
  loudly if it did not open**. A closed panel reports a clean 0.

**No two buttons stacked one over the other in one card or row** with nothing between
them. Put them side by side, let them wrap as a group, or demote one to a link. Check
every card and row where two actions sit together.

## 2. Checklist

### Names, roles, values
- [ ] Every control has an accessible name that says what it does. An icon alone has one.
- [ ] A toggle exposes its state (`aria-pressed`, or `role="switch"`).
- [ ] Use a `button` or link, never a clickable `div`.
- [ ] A current link has `aria-current="page"`. Nothing is said by CSS alone.
- [ ] Landmarks: one `main`; a `nav`, `aside` or `section` that repeats on a page has a
      name; a `section` is a landmark only when named.
- [ ] A topic under a section is a heading; each page has one `h1` and an outline.

### Labels and errors
- [ ] A field has a visible `<label>`, never a placeholder in its place.
- [ ] An error names the field, says how to fix it, is tied with `aria-describedby`, and
      is announced without moving focus. What the person typed survives the error.
- [ ] Failure is announced: the live region exists in the branch that renders the failure.

### Keyboard and focus
- [ ] Everything is reachable and operable by keyboard, in reading order, with visible focus.
- [ ] The skip link is first. Route changes are announced.
- [ ] A dialog names itself, traps focus, starts focus somewhere that is not the exit,
      and returns focus to its opener on close.
- [ ] Tab order follows the DOM. If order carries meaning, reorder the markup, not the CSS.

### Targets
- [ ] **44px under `(pointer: coarse)`** for every button, input, select, chip, switch
      line, disclosure toggle and standalone link; a mouse keeps the desktop heights.
- [ ] Measure what a finger hits: a wrapping `<label>` or a pseudo-element can grow it.
- [ ] State a minimum height once, as a custom property both rules read. A second, more
      specific `min-height` silently beats the floor.

### Colour and contrast
- [ ] Text 4.5:1; large text and the boundary of a control 3:1, **in every theme**,
      measured against every surface the edge touches.
- [ ] A control's edge uses the interactive border token (about 3:1), not the divider token.
- [ ] A filled control with a label uses the fill token that clears 4.5:1 under it.
- [ ] Nothing is said by colour alone: a chosen state also changes weight, stroke or border.
- [ ] A forced-colours block exists for any state drawn only with a background.

### Motion, zoom, language
- [ ] `prefers-reduced-motion` stops what moves, including animation delays, so nothing
      stays invisible waiting for its delay.
- [ ] At 320px and at 200% zoom nothing scrolls sideways and nothing is cut off (see § 1).
- [ ] `<html lang>` matches the page; a phrase in another language is marked.
- [ ] Data tables have a caption. A chart carries a "show data" table so no number lives
      only in a shape.
- [ ] Images have `alt` (or `alt=""` when decorative); iframes have a `title`.

## 3. Severity

| Level | Meaning |
| --- | --- |
| P0 | Somebody cannot do the thing at all. |
| P1 | They can, with real difficulty. |
| P2 | It is worse than it should be. |
| P3 | Polish. |

Each finding names the file and line, who it fails and how, and the smallest change.
P0 and P1 are fixed before shipping.

## 4. How to check

1. Read the markup, then look: open a production build in a real browser at 320px and
   390px, in the light and dark themes first, then the rest. Keep the probe's warnings
   and judge each one in writing.
2. Check large text with the browser's own font-size setting (Chrome DevTools Protocol
   `Page.setFontSizes`). Injecting a `font-size` on `html` does not move media queries.
3. Run the contrast script across every theme and pair declared in the tokens.
4. Walk every flow with the keyboard only.

## 5. What only a real device can tell

A screen reader's actual reading (VoiceOver, TalkBack, NVDA), safe areas and notches,
the installed-app shell, real touch accuracy, and the feel of reduced motion. State
that a check was not possible rather than assume it passed, and ask the owner to try
it on their device.
