# 0007 — A theme the person chooses, set before the first paint

> **Purpose**: record how the page's theme is chosen and applied. **Audience**: anyone touching
> `apps/web/src/styles/`, the root layout or the header. **Committed**: yes. **Maintained by**:
> frontend.

- **Date**: 2026-12-21 · **Decided by**: the owner, who asked for a theme selector with light,
  dark, automatic and Christmas (project 002). The lead chose how it is applied, and the owner
  approves it with the plan.
- **Context**: the kickoff decided there would be no theme switch, so the scheme followed the
  device through `light-dark()`. The owner now wants to choose. A choice stored on the device
  is read in the browser, after the static page has been sent. Applying it after hydration
  would flash the wrong theme.
- **Decision**:
  - A small inline script in `<head>` of the root layout reads `christmas-lottery:theme:v1`
    and sets two attributes on `<html>` before the first paint. The script is a static string,
    so the page stays static.
    - `data-scheme="light|dark"` sets the CSS `color-scheme`, which every `light-dark()`
      token follows. Without it, the device decides.
    - `data-theme="christmas"` redefines every colour token in `styles/themes.css`, in light
      and dark.
  - The per-mode shadow and glass tokens move from `@media (prefers-color-scheme)` to
    `light-dark()`, so they follow a forced scheme too.
  - `<html>` carries `suppressHydrationWarning`, as React documents for attributes set
    before hydration.
- **Consequences**:
  - A new colour token is defined for both palettes, and the contrast check measures both.
  - Without script, the page follows the device, which is the old behaviour.
  - Replaces the 2026-12-21 log line "No theme switch".
