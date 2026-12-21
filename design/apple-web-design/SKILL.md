---
name: apple-web-design
description: Web design system built on Apple's Human Interface Guidelines (Dynamic Type scale, system colors, 44pt targets, materials, dark and high-contrast appearances) and adapted for the web with semantic HTML, CSS tokens, and responsive recomposition. Use this skill whenever the user wants to create, review, fix, refactor, or audit a web UI, landing page, dashboard, form, or component and mentions Apple-like, HIG, clean, minimal, premium, calm, or "like Apple" design — or asks for a design review, UI audit, or accessibility/responsive check of HTML, React, Next.js, Vue, Svelte, or Angular code. Also use it when the user says "apple-web-design", "AWD", or references its CSS classes (button--primary, stack, cluster, surface-glass).
compatibility: Any web stack. Ships a plain CSS library in assets/css (no build step, no framework). Works in HTML, React, Next.js, Vue, Svelte, Angular.
license: MIT. See LICENSE.
---

# Apple Web Design

Create, review, fix, refactor, and audit web interfaces using Apple HIG principles adapted correctly to the web. This is not imitation of Apple's marketing sites or products; it is a design and engineering system built on purpose, hierarchy, familiarity, simplicity, craft, accessibility, and responsive recomposition.

> Do less, but make every decision intentional.

## Golden rule

If an element does not improve comprehension, action, feedback, hierarchy, accessibility, or trust, question whether it belongs. When in doubt, remove it.

## What is in this skill

Read only what the task needs — each file is self-contained.

| Need | Read |
|---|---|
| Design decisions: typography, color, spacing, surfaces, glass, motion, branding, responsive | `references/design-principles.md` |
| Building or fixing a specific component (button, form, dialog, nav, table, states…) | `references/components.md` |
| Which CSS classes and tokens exist and how to compose them | `references/css-classes.md` |
| Reviewing or auditing existing code (order, severity, anti-patterns, output template) | `references/review-protocol.md` |
| Accessibility checklist | `references/accessibility-checklist.md` |
| Where a rule comes from in the HIG, or whether it is a web decision | `references/hig-mapping.md` |
| The CSS itself (import as a whole or copy tokens) | `assets/css/index.css` |
| A complete reference page and framework adapters | `examples/` |
| Fixtures to calibrate a review (one good, one intentionally bad, plus the expected verdict) | `playground/` |

## Pick the operating mode

Identify the mode from the request before doing anything. Each mode has a different first move.

### CREATE — the user wants new UI

1. Understand the goal: what is this page for, what is the single most important thing, what should the user do, what happens on error, what happens on a small screen.
2. Define the content model with realistic states: long and short labels, empty, loading, error, validation, disabled, destructive, long lists, zoom.
3. Choose semantic HTML first (see `references/components.md`), then tokens, then layout, then components, then states, then responsive recomposition, then accessibility, then motion.
4. Run the anti-pattern list and the pre-delivery audit below before delivering.

When the CSS library fits, link `assets/css/index.css` and compose with the documented classes. When the user has an existing system, adopt their tokens and only bring the principles.

### REVIEW — the user wants feedback on existing UI

Inspect before changing. Do not rewrite. Produce the review in the format from `references/review-protocol.md`: every finding needs evidence (file/selector/element), impact, and the smallest useful recommendation. Preserve architecture that already works.

### FIX — the user reports a concrete problem

Find the root cause, change the smallest relevant layer (token → class → component → page), preserve behaviour, then validate normal/edge/error states, responsive behaviour, and keyboard use. Re-run the review on what you touched.

### REFACTOR — the user wants cleaner code

Refactor only when repetition, inconsistency, coupling, missing tokens, or duplicated responsive rules justify it. Preserve behaviour and visual intent. Do not refactor to make code merely look different.

### AUDIT — the user wants a verdict

Return PASS / WARN / FAIL with evidence across purpose, hierarchy, usability, accessibility, responsive behaviour, consistency, typography, color, motion, performance, and polish. Use the same output template as REVIEW.

## Core principles (always in effect)

- **Purpose.** Every screen and element has a clear job.
- **Hierarchy.** One dominant thing per view; one primary action when one exists; supporting content does not compete.
- **Semantic first.** `button` for actions, `a` for navigation, native `dialog`, `select`, `label`, `fieldset`. Never a clickable `div` when a semantic control exists.
- **Content first.** Design around real content and every state, not the perfect screenshot.
- **Familiarity.** Use conventions users already know; keep controls recognizable.
- **Restraint.** Fewest surfaces needed; cards group, they are not layout; glass is a material for navigation and floating UI, never the default surface.
- **Craft.** Spacing on a scale, a coherent type scale, deliberate weight, visible focus, defined states, short purposeful motion.
- **Accessibility is quality.** Keyboard, focus, names, contrast, reduced motion, zoom, touch targets — part of design, not a pass at the end.
- **Responsive means recomposition,** not shrinking. Navigation, tables, dialogs, and control density change strategy on small screens.
- **Framework independence.** The design lives in semantic HTML, tokens, and CSS. React, Vue, Svelte, Angular, or Next.js may change syntax but never semantics, states, or hierarchy.

## Anti-patterns to flag on sight

card-everything · glass on content surfaces · nested glass · excessive radius or shadow · display type on every heading · several competing primary actions · low contrast · placeholder-only labels · clickable `div`s · custom controls without keyboard/ARIA · decorative animation · single-viewport layouts · content hidden to protect a screenshot · gradients without purpose · arbitrary spacing values · inconsistent radii · toasts for critical information · destructive actions without stated consequence · framework-specific design language leaking into the system.

Detection heuristics and the fix for each are in `references/review-protocol.md`.

## Pre-delivery audit

Run this on anything you deliver (CREATE, FIX, REFACTOR). If any answer is no, fix it first.

- Is the purpose obvious? Is the hierarchy obvious? Is the primary action obvious?
- Is it usable without color? With keyboard only? Are focus states visible?
- Are labels explicit and errors actionable? Is user input preserved on error?
- Does it survive long content and text zoom? Does it recompose on small screens?
- Does `prefers-reduced-motion` work?
- Is every surface, shadow, radius, and glass treatment justified?
- Did you preserve the existing good architecture?

## Craft signals

Interfaces produced quickly tend to share a look, and people recognise it. Avoid these tells in anything you deliver:

- Placeholder copy. Write the real headline, the real button label, the real error message for this product. "Lorem ipsum", "Feature one", "Your Company" and "Get started" on every button are defects, not scaffolding.
- Decorative gradients, glow, and glass on content. A white page with black text and one tint is the baseline, not a lack of design.
- Emoji as icons. Use inline SVG or a symbol font, sized to the text.
- Symmetric three-card feature grids under a hero with a centered headline. Let the content decide the layout; a two-column split with a real screenshot usually beats three identical cards.
- Every heading at display size and every element in a rounded box.
- Random spacing. Every gap should be a token; the eye reads inconsistency as cheapness.
- Missing states. A design is not finished until the empty, loading, error, and disabled states exist.
- Explaining the design in the UI ("This clean, modern interface…"). The interface should not talk about itself.

Specificity is what reads as human: a real number in a table, a plausible name in a list, an error message that names the field.

## Output conventions

- Deliver code as complete files or clearly bounded patches, never fragments the user has to guess how to place.
- Use the CSS classes and tokens from `references/css-classes.md` when the library is in use; otherwise use the user's tokens. Never introduce arbitrary hex values or pixel spacing when a token exists.
- When a value is not covered by a token, say so and choose from the HIG scale rather than inventing one.
- Reviews and audits use the template in `references/review-protocol.md` verbatim.
- Explain a decision only when it is not obvious from the principles; do not narrate the checklist.
