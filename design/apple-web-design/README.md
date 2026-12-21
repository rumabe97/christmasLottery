# Apple Web Design

A CSS-first design system for the web, built from Apple's Human Interface Guidelines, and a skill that teaches an AI coding agent to design, review, fix, and audit interfaces with it.

It is not a copy of apple.com. The type scale is Dynamic Type at the default size, the colors are the iOS system colors with their dark and high-contrast variants, hit targets are 44pt, materials follow the Liquid Glass guidance for the navigation layer, and everything that the HIG does not cover for the web is marked as a decision of this project. `references/hig-mapping.md` lists the source of every rule.

## Using the stylesheet

```html
<link rel="stylesheet" href="./apple-web-design/assets/css/index.css">
```

No build step and no framework. The stylesheet is organised in cascade layers, so your own CSS overrides it without specificity fights. Dark appearance, Increase Contrast, Reduce Transparency, and Reduce Motion are handled by the tokens; colors are declared once with `light-dark()`. The class catalogue and recipes are in `references/css-classes.md`; a complete page is in `examples/index.html`.

## Using the skill

Copy the `apple-web-design` folder into your agent's skills directory. For Claude Code that is `~/.claude/skills/` for every project or `.claude/skills/` inside a repository. Other agents document their own path. `SKILL.md` is the entry point and tells the agent which reference to read for which task.

The skill works in five modes (create, review, fix, refactor, audit), reviews with a fixed severity scale and output template, and checks itself against a pre-delivery audit. `playground/` contains one good and one deliberately bad page with the review each should produce; use them to confirm an agent is calibrated before trusting its reviews.

## Tokens for design tools

`tokens/apple-web-design.tokens.json` is the same token set in the W3C Design Tokens format with `light` and `dark` sets. Import it into Tokens Studio for Figma, or feed it to Style Dictionary. It is generated from the CSS with `npm run tokens`.

## Keeping the rules honest

`npm run check` runs four things, and the repository ships passing all of them:

- `lint`: Stylelint fails on hex or `rgb()` colors outside `tokens.css`, raw pixel values for spacing, radius, type, duration, z-index and shadows, `!important` outside utilities, and non-BEM class names.
- `contrast`: every text and control color pair is measured against WCAG 2.2 AA in light and dark. This is how two HIG values were found to fail on white and were adjusted; the deviations are documented in `references/hig-mapping.md`.
- `tokens`: regenerates the W3C token export from the CSS.
- `validate`: html-validate with the a11y preset on the example pages.

Run it in CI so "no arbitrary values" and "AA contrast" stay facts rather than intentions.

## Layout of the repository

```
apple-web-design/
├── SKILL.md                         entry point for the agent
├── references/
│   ├── design-principles.md         typography, color, spacing, surfaces, materials, motion, responsive
│   ├── components.md                specification of every component
│   ├── css-classes.md               tokens, classes, recipes
│   ├── review-protocol.md           review order, severities, output template, anti-patterns
│   ├── accessibility-checklist.md
│   └── hig-mapping.md               source of every rule
├── assets/css/                      the stylesheet; index.css imports the rest
├── assets/icons/                    36 SF-named symbols, sprite and individual SVGs
├── tokens/                          W3C Design Tokens export (generated)
├── scripts/                         export-tokens.mjs, check-contrast.mjs
├── .stylelintrc.json                enforces tokens, BEM, no !important
├── examples/                        full HTML page, React and Vue adapters
├── playground/                      calibration fixtures with expected reviews
├── evals/evals.json                 prompts for testing the skill
├── docs/GUIA-USO.es.md              installation and usage guide (Spanish)
└── CHANGELOG.md
```

## Sources

- Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- Typography specifications: https://developer.apple.com/design/human-interface-guidelines/typography
- Color specifications: https://developer.apple.com/design/human-interface-guidelines/color
- Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- Meet Liquid Glass (WWDC25): https://developer.apple.com/videos/play/wwdc2025/219/
- Liquid Glass technology overview: https://developer.apple.com/documentation/technologyoverviews/liquid-glass

Apple, the Human Interface Guidelines, SF Pro, and Liquid Glass are trademarks of Apple Inc. This project is not affiliated with or endorsed by Apple.

## License

MIT. See `LICENSE`.
