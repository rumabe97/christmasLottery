# Expected review — playground/intentionally-bad/index.html

Reviewing this fixture with `references/review-protocol.md` must produce, at minimum, the findings below. A review that misses any P0 or P1 is miscalibrated.

## Overall
FAIL — hierarchy is absent (competing primary actions, two display headings) and there are accessibility blockers.

## P0 Critical
- Clickable `div.fake-btn` with `onclick`: not keyboard reachable, no role or name → replace with `button`.
- `input` with placeholder only, no `label` → add a visible `label`.
- Text on glass (`#9aa` on a translucent surface) fails contrast → use text tokens on a solid surface.

## P1 Major
- Three `button--primary` in one cluster → one primary, others secondary/tertiary.
- Two display-size headings (`text-display-lg` + `text-display`) → one hero, second becomes `text-title-1`.
- `.hero { width: 1100px }` fixed width → fluid `.container`, no px width.

## P2 Moderate
- Material on every content card and nested material → `card card--bordered`; reserve glass for navigation/floating UI.
- Card-everything inside a glass section → flatten to space and headings.
- Inline `style="padding:…"` on a section → use `.section` padding or a token via class.

## P3 Minor
- Arbitrary `padding: 37px` → nearest `--space-*`.
- All-caps shouting headline → sentence case.

## Expected review of playground/good/index.html
PASS. Acceptable P3 notes: none required. Anything reported at P1 or higher against the good fixture indicates over-flagging.
