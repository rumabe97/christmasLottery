# Where each rule comes from

Every opinion in this skill is either taken from Apple's Human Interface Guidelines or marked as a web decision the HIG does not cover. This table is the audit trail. When the HIG and this skill disagree, the HIG wins and this file should be corrected.

| Rule in this skill | Source | Notes |
|---|---|---|
| Text styles: Large Title 34/41, Title 1 28/34, Title 2 22/28, Title 3 20/25, Headline 17/22 semibold, Body 17/22, Callout 16/21, Subhead 15/20, Footnote 13/18, Caption 1 12/16, Caption 2 11/13 | HIG › Typography › Specifications › iOS, iPadOS, Dynamic Type "Large" | Points used as CSS pixels. macOS uses a smaller scale (Body 13); we follow iOS because web viewports are read at arm's length like a tablet. |
| Text never below 11pt | HIG › Typography › Best practices | `--text-caption-2` is the floor. |
| One neutral system typeface, weight for hierarchy | HIG › Typography | System font stack; no webfont required. |
| System colors, light and dark: systemBlue `#007AFF` / `#0A84FF`, systemGreen `#34C759` / `#30D158`, systemOrange `#FF9500` / `#FF9F0A`, systemRed `#FF3B30` / `#FF453A` | HIG › Color › Specifications › iOS, iPadOS system colors | **Deviation:** systemBlue measures 4.0:1 on white, so light tint is `#0071E3`, the blue Apple uses on its own web properties (4.7:1). Filled buttons use `--color-accent-fill`/`--color-danger-fill`, deepened so a white label reaches 4.5:1 in both schemes (dark `#0A74E0`, `#E02E26`). Green, orange and red are kept for icons and fills; text uses `--color-*-text`. `scripts/check-contrast.mjs` proves every pair. |
| Accessible (Increase Contrast) variants: blue `#0040DD` / `#409CFF`, red `#D70015` / `#FF6961`, green `#248A3D` / `#30DB5B`, orange `#B25000` / `#FFB340` | HIG › Color › Specifications › accessible system colors | Applied under `prefers-contrast: more`. |
| Label colors: label, secondaryLabel, tertiaryLabel `.3`, quaternaryLabel `.18`; dark `rgba(235,235,245,…)` | HIG › Color › System colors › Label colors | **Deviation:** HIG secondaryLabel is 60% and measures 3.4:1 on white, below WCAG AA. Light secondary is raised to 75% (5.2:1). Dark keeps 60% (6.0:1). Tertiary and quaternary are decorative only. |
| Separator `rgba(60,60,67,.29)` light, `rgba(84,84,88,.6)` dark; hairline (.5px) dividers | HIG › Color › separator; iOS grouped lists | Separators are decorative and exempt from contrast. Control edges use `--color-border-strong`, set to reach 3:1 (WCAG non-text contrast). |
| Fill colors systemFill `rgba(120,120,128,.2)` and tiers | HIG › Color › Fill colors | Used for secondary buttons, switches, skeletons. |
| Backgrounds: systemBackground `#FFF`, secondary `#F2F2F7`; grouped `#F2F2F7` page with `#FFF` insets; dark `#000` / `#1C1C1E` / `#2C2C2E` | HIG › Color › System backgrounds | `.surface-grouped` + `.list` reproduce the inset grouped list. |
| Minimum hit target 44×44pt | HIG › Accessibility › Buttons and controls; HIG › Layout | `--control-height`. Compact 34pt controls keep a 44pt hit area on touch. |
| Layout margins 16pt compact / 20pt regular | HIG › Layout › Guides and safe areas | `--page-padding-inline`. |
| 8pt grid with 4pt half-steps | Convention across Apple platforms (not a written HIG mandate) | `--space-*`. |
| Continuous (superellipse) corners | HIG › Layout; iOS system corner style | `corner-shape: squircle` behind `@supports`. |
| One tinted (filled) primary button per view; secondary uses fill, tertiary is plain | HIG › Buttons › Styles (filled, tinted, gray, plain) and prominence | Mapped to `--primary`, `--secondary`, `--tertiary`. |
| Destructive actions use systemRed and never receive default focus | HIG › Buttons; HIG › Alerts | `.button--destructive`; Cancel gets `autofocus` in dialogs. |
| Buttons perform actions, links navigate | HIG › Buttons; web platform semantics | `<button>` vs `<a href>`. |
| Materials are a functional layer for navigation and controls floating above content; not for content surfaces; one layer at a time | HIG › Materials; WWDC25 "Meet Liquid Glass" | `.surface-material` with thin/regular/thick, nested material neutralised. |
| Materials respond to Reduce Transparency (frostier/opaque), Increase Contrast (solid border), Reduce Motion | WWDC25 "Meet Liquid Glass"; HIG › Materials › Accessibility | `prefers-reduced-transparency`, `prefers-contrast`, `prefers-reduced-motion`. |
| Text on a material must keep contrast; prefer vibrancy-like secondary text over lightening the material | HIG › Materials | We raise `--material-opacity` before dropping the effect. |
| Switch 51×31 with 27px knob; use for instant on/off, not for settings needing Save | HIG › Toggles | `.switch`. |
| Sheets on compact widths, dialogs centered on regular widths; sheets scroll with pinned actions | HIG › Sheets; HIG › Modality | `.dialog` becomes a bottom sheet under 640px. |
| Alerts for information the person must act on; no more than two or three buttons; Cancel on the left/bottom | HIG › Alerts | `.dialog__actions` orders Cancel first. |
| Menus attach to their control, ≤ 8 items before grouping | HIG › Menus | `.menu`, `.menu__separator`. |
| Tabs for peer views of one object; not for steps | HIG › Tab bars; HIG › Segmented controls | `.tabs`. |
| Empty states explain and offer a next step | HIG › Loading; HIG › Feedback | `.empty-state`. |
| Motion communicates, is brief, and respects Reduce Motion | HIG › Motion | Durations 120/200/320ms; `awd-*` keyframes on opacity/transform only. |
| Never rely on color alone; 4.5:1 text, 3:1 large text and UI | HIG › Accessibility › Color and effects; WCAG 2.2 AA | `accessibility-checklist.md`. |
| Branding through tint, imagery, and tone rather than restyled controls | HIG › Branding | Override `--color-accent*`. |
| Icon set on a 20px grid, 1.6 stroke, SF Symbols names | HIG › SF Symbols (naming, optical alignment with text) | Drawn for this project; not Apple's glyphs, which are licensed for Apple platforms only. |
| Display sizes 40–80px for web heroes | Web decision; nearest HIG reference is visionOS Extra Large Title | `--text-display*`, one per page. |
| Content width 1120px, reading width 680px | Web decision | ~70 characters at 17px. |
| Cascade layers, container queries, `text-wrap: balance`, `light-dark()` | Web platform | No HIG equivalent. `light-dark()` requires a 2024 browser; older ones get the light values. |
