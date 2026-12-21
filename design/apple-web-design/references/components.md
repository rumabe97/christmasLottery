# Components

Specification for every reusable component: semantic element, purpose, anatomy, variants, states, keyboard behaviour, responsive behaviour, accessibility, content rules, and when not to use it. Class names refer to `assets/css` (see `css-classes.md`).

## Contents

1. Buttons
2. Links
3. Forms and fields (inputs, textarea, select, checkbox, radio, switch)
4. Navigation (header, nav, breadcrumbs, tabs)
5. Cards and lists
6. Tables
7. Dialogs and sheets
8. Menus, popovers, and tooltips
9. Feedback: alerts, toasts, loading, empty, and error states
10. Search and pagination
11. Icons

---

## 1. Buttons

**Element:** `<button type="button|submit">`. An `<a class="button">` is acceptable only when it navigates to a URL.

**Purpose:** perform an action.

**Anatomy:** label (verb + object: "Save changes", "Delete project"), optional leading icon, optional loading indicator.

**Variants**

| Class | Use |
|---|---|
| `button button--primary` | The one main action of the view. One per view. |
| `button button--secondary` | Gray fill with tint text (HIG "gray" style): alternatives to the primary action. |
| `button button--tertiary` | Plain style: low-emphasis actions inside dense UI (toolbars, table rows). |
| `button button--destructive` | Irreversible actions. Never the default focused button in a dialog. |
| `button--sm` (modifier) | Dense contexts; 34px tall, keep a 44px hit area on touch. |
| `button--icon` (modifier) | Square icon-only button; requires `aria-label`. |

**States:** default, hover (background shift only, no movement), active, focus-visible (accent ring), disabled (`disabled` attribute, 50% opacity, `cursor: not-allowed`), loading (`aria-busy="true"`, label stays visible, control stays the same width).

**Keyboard:** Enter and Space activate. Never remove focus outline.

**Responsive:** full width inside forms on small screens (`.w-full`); action clusters wrap with `.cluster`.

**Content:** sentence case, no trailing punctuation, ≤ 3 words when possible; destructive labels name the consequence ("Delete 3 files").

**Do not:** use more than one primary per view; use a button for navigation; label with "OK"/"Yes" when the action can be named; put a hover lift or shadow on buttons.

## 2. Links

**Element:** `<a href>`.

**Purpose:** navigate.

**Anatomy:** descriptive text naming the destination ("Read the pricing details", not "click here").

**Variants:** `.link` (accent, thin underline) for links inside text; nav links may drop the underline but must have a hover/focus indication; `.link--quiet` inherits text color and underlines on hover for dense lists.

**States:** hover (underline thickens or color deepens), focus-visible, visited (optional, only in long-form content), current (`aria-current="page"` in nav).

**Keyboard:** Enter activates. Links must be real `href`s so middle-click, copy, and history work.

**Do not:** style a link as a button unless it navigates and is a primary call to action; open new tabs without saying so; use `href="#"` with a click handler — that is a button.

## 3. Forms and fields

**Elements:** `form`, `fieldset` + `legend` for groups, `label` for every control, native `input`, `textarea`, `select`.

**Field anatomy** (`.field`): label (`.field__label`, with "(optional)" suffix when applicable) → control → hint (`.field__hint`, linked with `aria-describedby`) → error (`.field__error`, `role="alert"` on submit, linked with `aria-describedby`; control gets `aria-invalid="true"`).

**Controls**

- **Input / textarea:** `.input`, `.textarea`. Full width, 44px min height, separator-colored border, tint focus ring. Use the correct `type` and `inputmode`; `autocomplete` where meaningful.
- **Select:** native `<select class="select">`. Custom listboxes only for search-as-you-type or rich options, and then with full ARIA listbox behaviour.
- **Checkbox / radio:** native inputs inside `<label class="choice">`; group radios in a `fieldset`. Never restyle away the native indicator without an equivalent `:checked` and `:focus-visible` treatment.
- **Switch:** `<button role="switch" aria-checked class="switch">` for instant on/off settings that apply immediately. If it needs a Save button, it is a checkbox.

**Validation:** validate on blur for format, on submit for completeness; never on every keystroke. Error text explains what happened and how to fix it. Preserve input on every error and after navigation back.

**Layout:** `.stack--6` between fields, `.stack--2` inside a field; submit and cancel in a `.cluster` below, primary first. Full-width fields on mobile; two-column only for short related fields (city / postcode).

**Do not:** use placeholder as the label; disable the submit button while the form is incomplete (validate instead); hide required markers behind color alone; clear the form on error.

## 4. Navigation

### Site header (`.site-header`)

**Element:** `<header>` containing brand + `<nav aria-label="Primary">`.

**Anatomy:** brand/home link, primary links, optional actions (search, account). Sticky, glass material, 56px (52px mobile).

**Responsive:** ≥ 640px inline links. < 640px a `<button aria-expanded aria-controls>` opens the nav as a native `dialog` or a `details` panel. Never `display:none` the links without providing the toggle.

**Accessibility:** `aria-current="page"` on the active link; the toggle's accessible name is "Menu"; Esc closes.

### Breadcrumbs

`<nav aria-label="Breadcrumb"><ol>` of links; last item is the current page (`aria-current="page"`, not a link). Separators are CSS `::before`, `aria-hidden`. On mobile show only the parent ("‹ Back to Products").

### Tabs

Use tabs only for parallel views of the same object. `<div role="tablist">` + `button role="tab" aria-selected aria-controls` + `div role="tabpanel"`. Arrow keys move between tabs, Tab moves into the panel. Overflowing tabs scroll horizontally with a visible edge; never wrap tabs to two rows. If tabs change the URL, they are navigation — use links.

**Do not:** nest navigation levels in the header; use tabs for steps in a process (use a stepper or separate pages).

## 5. Cards and lists

### Card (`.card`)

**Element:** `article` if self-contained, `div` if a grouping.

**Anatomy:** optional media → title (`.card__title`) → description (`.card__description`) → optional meta → optional actions. Padding via `--card-padding`.

**Variants:** `card--bordered` (default content surface), `card--elevated` (only for floating or featured items), `card--interactive` (whole card is a link: a single `<a>` inside the title, stretched with `::after`; the card itself is not focusable).

**Grid:** `.grid.grid--3` collapses 3 → 2 → 1.

**Do not:** put cards inside cards; card a single paragraph; make the entire card a `button`.

### List (`.list`)

Inset grouped list, as in iOS Settings: `ul.list > li.list__item` on a `.surface-grouped` page. Each item: `.list__label` (with optional footnote), trailing `.list__value` or control. Rows with an action are a `button` or `a` filling the row. Dividers are hairlines.

## 6. Tables

**Element:** `<table class="table">` inside `.table-wrap`, with `<caption>` (visually hidden if needed) and `<th scope="col|row">`.

**Anatomy:** header row (semibold subhead, secondary color), body rows with 12/16px padding, row hover only when rows are interactive, numeric columns right-aligned with `font-variant-numeric: tabular-nums`.

**Responsive:** `.table-wrap` gives horizontal scroll with a bordered edge. For ≤ 3 columns of short content, recompose to stacked definition lists on mobile.

**Actions:** row actions are real buttons (tertiary/icon), not hover-only.

**Sorting:** `th` contains a `button` with `aria-sort` on the `th`.

**Do not:** use tables for layout; hide columns silently on mobile; use zebra striping and borders together.

## 7. Dialogs and sheets

**Element:** native `<dialog class="dialog">` opened with `showModal()`. Backdrop via `::backdrop`.

**Anatomy:** title (`h2`, referenced by `aria-labelledby`), body (scrollable), action row (primary + cancel; destructive never pre-focused), close button (`button--icon`, `aria-label="Close"`) for non-blocking dialogs.

**Behaviour:** focus moves to the first meaningful control (or the title), is trapped, and returns to the trigger on close. Esc closes unless data would be lost — then ask. Background does not scroll.

**Sizes:** default `min(100%, 560px)`; content-fit otherwise. On < 640px the dialog becomes a bottom sheet (`.dialog--sheet`): full width, top radius only, max-height 90dvh, action row pinned.

**Sheets** are the same component with a different position; use for mobile menus, filters, and option pickers.

**Do not:** nest dialogs; use a dialog for a one-line confirmation that could be inline undo; open a dialog on page load.

## 8. Menus, popovers, and tooltips

- **Menu:** list of actions attached to a trigger. `button aria-haspopup="menu" aria-expanded` + `div role="menu"` with `button role="menuitem"` (or use the native `popover` attribute with `popovertarget`). Arrow keys navigate, Esc closes, focus returns. Floating shadow, `--radius-md`, ≤ 8 items — beyond that, a dialog.
- **Popover:** non-modal panel with content, opened by a button, dismissed by Esc or outside click. Use native `popover` where possible. Not for critical information.
- **Tooltip:** supplementary text only; never the only label. Appears on hover and focus after ~300ms, closes on Esc. Content is plain text, no interactive elements inside.

**Do not:** show menus on hover only; put form fields in a tooltip; use a popover for something that must be read.

## 9. Feedback and states

### Alert (`.alert`)

Inline, persistent message tied to a region. Variants `alert--info` (default), `alert--success`, `alert--warning`, `alert--danger`. Icon + text; `role="alert"` only for errors that need immediate attention. Dismiss button optional and never for errors that block progress.

### Toast (`.toast`)

Transient confirmation ("Saved", "Copied") with `role="status"`. Auto-dismisses in 4–6s, pauses on hover/focus, offers undo when reversible. Bottom-center on mobile, bottom-right on desktop. **Never** for errors, required actions, or information the user must retain.

### Loading

- Inline actions: keep the control, set `aria-busy`, show a spinner beside the label.
- Regions: skeleton shapes matching the final layout, `aria-busy="true"` on the region; keep already-loaded content visible.
- Whole page: only on first load. Never a full-screen spinner for a filter change.

### Empty state

Say what is empty and why ("No projects yet"), then one primary action to fix it ("Create a project"), optional illustration. Centered within its region, not the page. Filtered-empty ("No results for 'x'") offers "Clear filters".

### Error state

Say what happened, what the user can do, and whether their work was preserved. Offer retry. Never blame the user. Field-level errors stay next to the field; page-level errors sit at the top in an alert and are focused on submit.

## 10. Search and pagination
11. Icons

**Search:** `<form role="search">` with `input type="search"` and a visible label or `aria-label`, a submit button, and a clear affordance (native `type=search` provides it). Results announce count via `role="status"`. Suggestions use `role="listbox"` with arrow-key selection.

**Pagination:** `<nav aria-label="Pagination">` with a list of links; current page has `aria-current="page"`; Previous/Next are links, disabled ones rendered as `span aria-disabled`. Prefer "Load more" for feeds, numbered pagination for tables and searchable collections. Show total when known.

## 11. Icons

**Asset:** `assets/icons/` holds 36 symbols drawn on a 20px grid with a 1.6px round stroke, matching the optical weight of SF Symbols next to 17px text. Use the sprite (`sprite.svg#icon-<name>`) or the individual files.

**Markup:** `<svg class="icon" aria-hidden="true"><use href="…/sprite.svg#icon-chevron-right"/></svg>`. Sizes: `.icon` 1.25em (default beside text), `.icon--sm` 1em, `.icon--lg` 1.5em. They inherit `currentColor`.

**Names:** chevron-right/left/down/up, arrow-right/left/up-right, xmark, plus, minus, checkmark, magnifyingglass, line-3-horizontal, ellipsis, gear, person, bell, calendar, clock, doc, folder, trash, pencil, square-and-arrow-up, square-and-arrow-down, arrow-clockwise, lock, eye, info-circle, exclamationmark-triangle, checkmark-circle, xmark-circle, star, heart, sun-max, moon. Names follow SF Symbols so a designer's spec maps directly.

**Rules:** an icon alone is a label only when its meaning is universal (close, search, menu, chevron); otherwise pair it with text. Icon-only buttons take `button--icon` and an `aria-label`. Decorative icons are `aria-hidden="true"`. Do not use emoji as icons, and do not mix icon sets in one view. If you need a symbol that is not here, draw it on the same 20px grid with the same stroke rather than pulling one from another library.
