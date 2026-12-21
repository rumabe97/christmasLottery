# Review and audit protocol

Use this for REVIEW and AUDIT modes, and to self-check CREATE/FIX output before delivery.

## Contents

1. Method
2. Review order
3. Severity scale
4. Output template
5. Anti-pattern catalogue with detection heuristics and fixes
6. Calibration

---

## 1. Method

Inspect before changing. Read the whole thing (HTML, CSS, and framework templates) before writing a single finding. For each finding record:

- **Evidence:** file, selector, element, or line — something the user can locate.
- **Impact:** who is affected and how (a keyboard user cannot reach X; the primary action is not findable; contrast is 2.8:1).
- **Recommendation:** the smallest change that fixes the root cause. Prefer editing a token over a class, a class over a component, a component over a page.

Preserve what works. A review that recommends a rewrite must show why the architecture, not the details, is the problem.

## 2. Review order

Work through these in order; earlier items determine the verdict more than later ones.

1. Purpose — is it clear what the page is for and what to do?
2. Hierarchy — one dominant element, one primary action, supporting content steps back?
3. Usability — labels, feedback, error prevention, input preservation, consequences of destructive actions?
4. Accessibility — run `accessibility-checklist.md`.
5. Responsive behaviour — recomposes at 320px, no horizontal page scroll, targets 44px?
6. Consistency — tokens used, radii and shadows uniform, one button vocabulary?
7. Typography — scale respected, display type reserved, reading width kept?
8. Color — one accent, contrast met in both schemes, no color-only meaning?
9. Motion — purposeful, short, reduced-motion respected?
10. Performance — native primitives, limited blur/shadow, no layout shift?
11. Polish — alignment, spacing rhythm, states defined?
12. Delight — does any detail improve comprehension or confidence? (Bonus, never required.)

## 3. Severity scale

| Level | Meaning | Examples |
|---|---|---|
| **P0 Critical** | Blocks use of a core task or fails accessibility hard | Dialog cannot be closed by keyboard; form has no labels; primary action unreachable on mobile; contrast below 3:1 on body text |
| **P1 Major** | Materially harms clarity or usability | Three competing primary buttons; placeholder-only labels; navigation hidden on mobile with no toggle; errors clear the form |
| **P2 Moderate** | Noticeable system or interaction issue | Card-everything layout; glass on content; inconsistent radii; toast used for an error; hover-only actions |
| **P3 Minor** | Polish or consistency | One arbitrary spacing value; a heading one step too large; missing `aria-current`; decorative hover lift |

**Verdict:** FAIL if any P0 or ≥ 3 P1. WARN if any P1 or ≥ 4 P2. PASS otherwise.

## 4. Output template

Use exactly this structure. Omit a severity section only by writing "None".

```md
## Design Review — <page or component>

### Overall
PASS / WARN / FAIL — one sentence on the dominant issue or strength.

### P0 Critical
- <Finding>
  - Evidence: <file/selector/element>
  - Impact: <who/what>
  - Recommendation: <smallest fix>

### P1 Major
- …

### P2 Moderate
- …

### P3 Minor
- …

### What is working
- <2–4 things to preserve>

### Top 3 actions
1. …
2. …
3. …

### Final verdict
<Verdict restated with the condition for reaching PASS.>
```

Example finding:

> - Seven content cards use `backdrop-filter`
>   - Evidence: `.feature-card { backdrop-filter: blur(20px) }`, applied to every `article` in `#features`
>   - Impact: text on glass drops to ~3.2:1 over the hero image; seven blurred layers cost paint time on scroll
>   - Recommendation: replace with `card card--bordered`; reserve `surface-material` for `.site-header` only

## 5. Anti-pattern catalogue

| Anti-pattern | How to detect | Severity | Fix |
|---|---|---|---|
| Card-everything | Sections, single paragraphs, or form fields wrapped in bordered/shadowed boxes; nested cards | P2 | Flatten to space + headings; keep cards for distinct objects and collections |
| Glass on content / nested glass | `backdrop-filter` on articles, cards, fields, or inside another blurred element | P2 (P1 if contrast fails) | Reserve glass for header, floating controls, overlays; one layer |
| Excessive radius / shadow | Radii > 24px on controls, multiple shadow values, shadows on non-floating surfaces | P3 | Use `--radius-control/card/dialog`; border instead of shadow for content |
| Giant typography everywhere | More than one display-size heading per page; section titles above Title 1 (28px) | P1 | Demote to `text-title-1`/`-2`; one hero |
| Competing primary actions | ≥ 2 `button--primary` (or accent-filled buttons) in one view | P1 | One primary; others secondary/tertiary |
| Low contrast | Text or borders under 4.5:1 / 3:1 in light or dark scheme; tertiary label used for readable text; status color used for text | P0/P1 | Secondary label for text, `--color-*-text` for status text; test dark mode |
| Placeholder-only labels | `input` with `placeholder` and no `label`/`aria-label` | P1 | Visible `label`; keep placeholder as example only |
| Clickable div | `div`/`span` with `onClick`, `role="button"` without keyboard support, or `cursor:pointer` | P0 | Replace with `button` or `a[href]` |
| Custom control without a11y | Custom select/checkbox/tabs without roles, states, or arrow keys | P0 | Native element, or full ARIA pattern |
| Decorative animation | Motion that conveys no state or relationship; hover lifts; auto-playing loops | P3 | Remove; keep state transitions ≤ 200ms |
| Single-viewport layout | Fixed widths, `grid-template-columns` with px, no media/container queries | P1 | Fluid widths, `.grid` collapse, recompose nav/tables |
| Content hidden for the screenshot | `overflow:hidden` on text, `max-height` clips, `hide-mobile` on essential content | P1 | Let content wrap; recompose instead of hiding |
| Purposeless gradients | Gradient backgrounds on buttons, cards, or text | P3 | Flat accent or neutral surface |
| Arbitrary spacing | Values outside the scale (`13px`, `1.3rem`, `margin-top: 7px`) | P3 (P2 if widespread) | Map to nearest `--space-*` |
| Inconsistent radii / button semantics | Mixed radii on similar controls; links styled as buttons and vice versa | P2 | One token per element type; button = action, link = navigation |
| Inaccessible dialog | Custom modal `div` without focus trap, Esc, or focus return; `aria-hidden` mismanaged | P0 | Native `dialog` + `showModal()` |
| Toast for critical info | Errors, confirmations of destructive actions, or required steps in a toast | P2 | Inline alert with `role="alert"` |
| Destructive action without consequence | "Delete" with no statement of what and whether it can be undone | P1 | Name the object and reversibility; confirm or offer undo |
| Framework-specific design language | Utility soup defining the look; component library defaults left as the design; tokens living only in JS | P2 | Move tokens to CSS custom properties; classes express semantics |

## 6. Calibration

`playground/intentionally-bad/index.html` should produce a FAIL matching `playground/expected-review.md`; `playground/good/index.html` should PASS with at most P3 findings. If your review of the fixtures diverges from the expected output, recalibrate before reviewing the user's code.
