# Design principles

How to make visual and structural decisions. Read the section you need; each stands alone.

## Contents

1. Philosophy
2. Hierarchy
3. Design tokens
4. Typography
5. Spacing and layout
6. Color
7. Surfaces and cards
8. Liquid glass
9. Elevation, radius, and borders
10. Motion
11. Iconography and branding
12. Responsive recomposition
13. Performance

---

## 1. Philosophy

Design for clarity before aesthetics. The interface should communicate purpose, hierarchy, action, state, and consequence with as little complexity as possible. "Apple-inspired" means intentionality, not imitation: no product screenshots, no marketing-site pastiche, no SF-only typography requirement.

Three questions before any screen:

1. What is this page for?
2. What is the most important thing on it?
3. What should the user do next?

Three questions after:

- What can we remove?
- What can we clarify?
- What can we improve?

## 2. Hierarchy

Every view needs one dominant element (usually the title or the primary content), one primary action when an action exists, and supporting content that steps back. Hierarchy is built with size, weight, color, and space — reach for size last; a heading two steps larger on the scale is enough.

Signs of broken hierarchy: two elements compete for attention; the primary button is not the first thing the eye finds; secondary content uses the same weight as primary; every section starts with display-size type.

## 3. Design tokens

Prefer semantic tokens over raw values. Tokens describe intent, not implementation: `--color-text-secondary`, not `--gray-600`; `--space-6`, not `24px`; `--radius-control`, not `12px`.

Categories used by this system: color, typography (family, size, line-height, weight), spacing, layout widths, radius, shadow, motion, z-index. Full list in `css-classes.md`.

When the user already has tokens, map onto theirs. Never introduce a parallel token set.

## 4. Typography

Typography establishes hierarchy before decoration.

The scale is Apple's Dynamic Type at the default (Large) size, used point-for-pixel: Large Title 34, Title 1 28, Title 2 22, Title 3 20, Headline 17 semibold, Body 17, Callout 16, Subhead 15, Footnote 13, Caption 1 12, Caption 2 11. Body is 17px, not 16, and nothing goes below 11px. Two fluid display sizes exist for marketing heroes because the HIG has no web hero; use one per page and never for section headings.

Weight does the work that color does in weaker systems: titles are bold or semibold, body is regular, and a headline is body-size at semibold. Tracking is slightly negative on titles and body, as SF Pro is drawn. The system font stack renders SF on Apple devices and a good grotesque elsewhere; shipping a webfont to look "Apple" is exactly the imitation this skill avoids.

Reading measure is about 70 characters (`.reading`). Text must survive 200% zoom and long localized strings, so never clip a text container to keep a layout tidy.

## 5. Spacing and layout

- Use the spacing scale (`--space-1` … `--space-24`). Arbitrary values (`13px`, `1.3rem`) are a defect.
- Larger space separates conceptual groups; tighter space groups related controls. Space is the primary grouping tool — borders and cards come second.
- Compose with `stack` (vertical rhythm), `cluster` (inline wrap), `grid` (columns), `container` (page width), `section` (vertical breathing room).
- Page padding shrinks on mobile via `--page-padding-inline`; do not hard-code side padding per component.

## 6. Color

Color communicates hierarchy, action, status, emphasis, and state. It is not decoration.

The palette is the HIG's: one tint (systemBlue by default) for the primary action, links, focus, and selection; four label tiers (label, secondary, tertiary, quaternary) that are the same black or white at decreasing opacity, so they sit correctly on any background; separators and fills that are also translucent grays; and the system status colors. Everything adapts to dark appearance and to Increase Contrast without any component knowing.

Two of Apple's values do not survive the web unchanged, and the system says so instead of pretending: secondaryLabel at 60% is 3.4:1 on white, and systemBlue is 4.0:1, both under WCAG AA. Light secondary text is therefore 75%, and the light tint is `#0071E3`, which is the blue Apple itself uses on apple.com. Filled buttons use a dedicated `--color-accent-fill` deep enough for a white label in both schemes. Tertiary and quaternary labels are decoration only, and status colors are for icons and fills; text in a status color uses the `--color-*-text` variants. `npm run contrast` checks every pair the system depends on.

Nothing is communicated by color alone. Backgrounds come in a page tier, a secondary tier, and the grouped pair (gray page with white insets) that iOS uses for settings-style screens; set off a region with a background before reaching for a card. Gradients need a reason such as depth in a hero image; a gradient on a control is noise.

## 7. Surfaces and cards

Use the smallest number of surfaces needed to communicate structure. A surface can be a background change, a border, subtle elevation, or a material — pick one.

Cards are grouping primitives, not a layout system. Use a card when content is a distinct object (a product, a person, a plan), when a module is independently actionable, or when items repeat in a collection. Do not wrap page sections, single paragraphs, or a form's fields in cards.

If everything is a card, nothing is grouped. Flatten to space and section headings first.

## 8. Liquid glass

Apple describes Liquid Glass as a functional layer for controls and navigation that floats above content. That sentence settles most questions: the header, a floating toolbar, a tab bar, a popover, a sheet can be material; a content card, a form field, a page section cannot. On the web the material is a translucent surface with backdrop blur and saturation, a hairline border, and three thicknesses (`.surface-material--thin`, default, `--thick`). There is no refraction in CSS, and faking it with duplicated backgrounds doubles paint cost, so the skill does not attempt it.

One material layer at a time; nested material is flattened by the stylesheet. Text on material must still meet contrast, so raise `--material-opacity` before you drop the effect. The material goes opaque under Reduce Transparency, gains a solid border under Increase Contrast, and falls back to a solid surface where `backdrop-filter` is unsupported. Keep blurred elements small and do not animate their size.

## 9. Elevation, radius, and borders

- Four shadow levels: subtle, card, floating (popovers, toasts), dialog. Apple's shadows are soft and low-contrast; they imply floating, so content surfaces use a hairline border instead.
- Radii follow iOS: 10px for controls and grouped lists, 14px for cards, 20px for sheets and dialogs. Corners are continuous (squircle) where the browser supports `corner-shape`. Consistency matters more than the number.
- Dividers are hairlines (.5px), which render at one device pixel on retina displays.

## 10. Motion

Motion communicates state (hover, pressed), cause and effect (a sheet rises from the button that opened it), spatial relationship (a menu attaches to its trigger), or continuity (content reflowing). If it does none of these, cut it.

- Durations: 120ms for micro-feedback, 200ms for most transitions, 320ms for large surfaces.
- The standard curve is UIKit's default (`cubic-bezier(.25,.1,.25,1)`); ease-out for entering, ease-in for leaving.
- Animate `opacity` and `transform` only; avoid animating layout, blur, or shadows.
- Respect `prefers-reduced-motion` globally (done in `motion.css`); do not add per-component exceptions that reintroduce movement.
- No hover lift on buttons, no bouncing icons, no parallax by default.

## 11. Iconography and branding

- The bundled set (`assets/icons`, 36 symbols named after SF Symbols) is drawn on a 20px grid with a 1.6px stroke so it sits at the optical weight of text. Use it before reaching for another library, and draw missing symbols on the same grid.
- Icons replace labels only when the meaning is universal (close, search, chevron). Otherwise pair icon with text.
- Icon-only controls need an accessible name (`aria-label`) and a 44px target.
- Brand shows through accent color, imagery, and tone — not through restyled native controls or decoration on every component. Familiar controls stay recognizable.

## 12. Responsive recomposition

Responsive means the interface changes strategy, not just size.

- Navigation: inline links on wide screens; on narrow screens collapse to a menu button that opens a real `nav` (native `dialog` or `details`), not hidden links.
- Tables: horizontal scroll inside `.table-wrap` with a visible edge, or recompose to stacked rows when columns ≤ 3.
- Dialogs become bottom sheets on small screens; keep them scrollable with a fixed action row.
- Grids collapse 3 → 2 → 1; sections tighten vertical padding.
- Control density: touch targets 44px, inputs full width, primary action reachable without scrolling when possible.
- Prefer container queries for components that appear in multiple contexts; media queries for page-level layout.
- Test at 320px wide, at 200% zoom, and with a keyboard.

## 13. Performance

- CSS before JavaScript; native primitives (`dialog`, `details`, `select`, `input type=…`) before custom widgets.
- Limit `backdrop-filter`, large shadows, and `filter` to a few elements.
- `loading="lazy"` for non-critical media; explicit `width`/`height` or `aspect-ratio` to avoid layout shift.
- Progressive enhancement: the page must be usable before scripts run.
