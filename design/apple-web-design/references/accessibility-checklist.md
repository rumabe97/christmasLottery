# Accessibility checklist

Accessibility is part of design quality, not a separate pass. Use this list during CREATE and as the gate in REVIEW/AUDIT. Any failure here is at least P1; anything that blocks a task is P0.

## Structure and semantics

- [ ] One `main`; `header`, `nav`, `footer`, `section`, `article`, `aside` used by meaning.
- [ ] Headings form an outline: one `h1`, no levels skipped for styling.
- [ ] DOM order matches visual order; CSS `order` and absolute positioning do not reorder content.
- [ ] Lists are `ul`/`ol`; tables are `table` with `th scope` and a `caption`.
- [ ] Skip link to `#main` is the first focusable element.

## Controls

- [ ] Actions are `button`, navigation is `a[href]`. No clickable `div`/`span`.
- [ ] Every control has an accessible name: visible text, `aria-label`, or `aria-labelledby`.
- [ ] Icon-only buttons have `aria-label`; decorative icons are `aria-hidden="true"`.
- [ ] Toggle state is exposed (`aria-pressed`, `aria-expanded`, `aria-checked`, or a native `input`).
- [ ] Target size ≥ 44×44 CSS px (inline text links may be smaller if well spaced).

## Keyboard and focus

- [ ] Everything interactive is reachable with Tab in a logical order.
- [ ] Focus is always visible (`:focus-visible` accent outline, 3px offset — provided by `reset.css`).
- [ ] No keyboard traps; `Esc` closes dialogs, menus, popovers.
- [ ] Dialogs trap focus while open and return focus to the trigger on close (native `dialog.showModal()` does this).
- [ ] Custom composite widgets (tabs, menus) implement arrow-key navigation per WAI-ARIA patterns — or use native elements instead.

## Forms

- [ ] Every field has a visible `label`; placeholder is never the only label.
- [ ] Required/optional is stated in text; `required` attribute present.
- [ ] Hints and errors are linked with `aria-describedby`; invalid fields set `aria-invalid="true"`.
- [ ] Errors say what happened and how to fix it; user input is preserved.
- [ ] `autocomplete` on identity, address, and payment fields.

## Color and contrast

- [ ] Text ≥ 4.5:1; large text, icons, and control borders ≥ 3:1. Checked in dark mode too. With the library's tokens this holds by construction (`npm run contrast`); it must be re-checked for any custom color.
- [ ] Nothing is communicated by color alone (status has text or icon; links in body text are underlined).
- [ ] Works in `forced-colors: active` (focus outlines use system colors — in `accessibility.css`).

## Motion, zoom, and content

- [ ] `prefers-reduced-motion` disables non-essential animation (global rule in `motion.css`).
- [ ] Layout survives 200% zoom and 320px width without page-level horizontal scroll.
- [ ] Text can wrap: no `white-space: nowrap` on user content, no `max-height` clipping text.
- [ ] Images have `alt`; video has captions or a transcript.

## Live regions and feedback

- [ ] Toasts and status updates use `role="status"` (polite); critical errors use `role="alert"`.
- [ ] Loading regions set `aria-busy="true"` and do not steal or drop focus.
