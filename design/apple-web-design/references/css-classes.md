# CSS classes and tokens

Catalogue of everything in `assets/css`. Read this before writing markup with the library so you compose from existing classes instead of inventing new ones. Every value has a source in `hig-mapping.md`.

## Setup

```html
<link rel="stylesheet" href="./apple-web-design/assets/css/index.css">
```
or `@import "./apple-web-design/assets/css/index.css";` in any bundler. No build step. To adopt only the tokens, import `tokens.css` and `schemes.css`.

The stylesheet uses cascade layers (`tokens, schemes, reset, typography, layout, surfaces, components, utilities`). Your own unlayered CSS always wins over the library, so overriding a component never needs `!important`.

Appearance: every color is declared once as `light-dark(light, dark)`, so the OS scheme applies by default and `data-theme="light|dark"` on `<html>` forces one. Increase Contrast and Reduce Transparency are honoured automatically. Rebrand by overriding `--color-accent`, `--color-accent-hover`, `--color-accent-active` on `:root`.

## Tokens (tokens.css)

The same tokens are exported to `tokens/apple-web-design.tokens.json` (W3C Design Tokens format, `light` and `dark` sets) for Figma via Tokens Studio or for Style Dictionary. Regenerate with `npm run tokens`; the CSS is the source of truth.

| Group | Tokens |
|---|---|
| Backgrounds | `--color-bg`, `--color-bg-secondary`, `--color-bg-tertiary`, `--color-bg-grouped`, `--color-surface`, `--color-surface-secondary` |
| Labels | `--color-text-primary`, `-secondary` (AA), `-tertiary` and `-quaternary` (decorative only), `--color-text-on-accent` |
| Separators, fills | `--color-border`, `--color-border-strong`, `--color-fill`, `--color-fill-secondary`, `--color-fill-tertiary` |
| Tint and status | `--color-accent` (+`-hover`, `-active`) for text and links; `--color-accent-fill` (+`-hover`, `-active`) for filled buttons; `--color-success`, `--color-warning`, `--color-danger` for icons and fills; `--color-*-text` for text; `--color-danger-fill` (+`-hover`) for destructive buttons. Every pair is verified by `npm run contrast`. |
| Font | `--font-family`, `--font-family-mono`; weights `--font-weight-regular/medium/semibold/bold` |
| Text styles | `--text-large-title` 34, `--text-title-1` 28, `--text-title-2` 22, `--text-title-3` 20, `--text-headline` 17, `--text-body` 17, `--text-callout` 16, `--text-subhead` 15, `--text-footnote` 13, `--text-caption-1` 12, `--text-caption-2` 11; each with a matching `--leading-*`; web `--text-display`, `--text-display-lg` (fluid) |
| Tracking | `--tracking-display`, `--tracking-title`, `--tracking-body`, `--tracking-caption`, `--tracking-eyebrow` |
| Misc | `--color-knob`, `--color-scrim`, `--text-code` |
| Space | `--space-half` 2 · `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 · `-10` 40 · `-12` 48 · `-16` 64 · `-20` 80 · `-24` 96 |
| Layout | `--content-max-width` 1120, `--reading-max-width` 680, `--page-padding-inline` 20 (16 compact), `--control-height` 44, `--control-height-sm` 34, `--card-padding`, `--list-inset` |
| Radius | `--radius-sm` 8, `-md` 10, `-lg` 14, `-xl` 20, `-pill`; `--radius-control` 10, `--radius-card` 14, `--radius-dialog` 20 |
| Shadow | `--shadow-subtle`, `--shadow-card`, `--shadow-floating`, `--shadow-dialog` |
| Motion | `--duration-fast` 120ms, `-normal` 200ms, `-slow` 320ms; `--ease-standard` (UIKit curve), `--ease-out`, `--ease-in`; shorthands `--motion-fast/normal/slow` |
| Z-index | `--z-base` 0, `-sticky` 100, `-header` 200, `-popover` 500, `-toast` 700, `-modal` 900, `-critical` 1000 |

## Text styles (typography.css)

Named after HIG Dynamic Type. Headings have no default size; always add a class.

| Class | Use |
|---|---|
| `.text-large-title` | Page title in an app-like view (bold 34) |
| `.text-title-1` / `.text-title-2` / `.text-title-3` | Section, subsection, group headings |
| `.text-headline` | Emphasised body (card titles, list labels) |
| `.text-body` | Default (17/22) |
| `.text-callout`, `.text-subhead` | Secondary copy, table headers, nav |
| `.text-footnote`, `.text-caption-1`, `.text-caption-2` | Meta, hints, timestamps |
| `.text-display`, `.text-display-lg` | Marketing hero only, one per page |
| `.text-eyebrow` | Short uppercase label above a title |
| `.text-secondary`, `.text-tertiary`, `.text-accent`, `.text-numeric`, `.text-pretty` | Modifiers |

App page: `h1.text-large-title` → `h2.text-title-2` → `h3.text-headline`. Marketing page: eyebrow → `h1.text-display` → `h2.text-title-1` → `h3.text-headline`.

## Layout (layout.css)

`.container` (page width + responsive margins) · `.reading` (measure) · `.stack`, `.stack--2/4/6/8/12` · `.cluster`, `--end`, `--between` · `.grid`, `.grid--2/3/4` (collapse to 2 then 1), `.grid--center` · `.section`, `--large`, `--compact`, `--secondary` · `.center` · `.cq` (container-query context)

## Surfaces (surfaces.css)

`.surface` · `.surface-secondary` · `.surface-grouped` (iOS grouped page background) · `.surface-bordered` · `.surface-elevated` · `.surface-material`, `--thin`, `--thick` (`.surface-glass` is an alias). Material goes opaque under Reduce Transparency and without `backdrop-filter`; nested material is neutralised. Squircle corners apply where `corner-shape` is supported.

## Components (components.css)

| Component | Element | Classes |
|---|---|---|
| Button | `button` (or `a` when navigating) | `.button` + `--primary` (filled tint) / `--secondary` (gray fill, tint text) / `--tertiary` (plain) / `--destructive`; `--sm`, `--icon`; states via `disabled`, `aria-busy="true"` |
| Link | `a` | `.link`, `.link--quiet` |
| Field | `div.field` | `.field__label`, `.field__optional`, `.input` / `.select` / `.textarea`, `.field__hint`, `.field__error`; error via `aria-invalid="true"` |
| Choice | `label.choice` | native checkbox/radio, `.choice__text` |
| Switch | `button[role=switch]` | `.switch`, state via `aria-checked` |
| Header | `header.site-header` | `.site-header__inner`, `.site-header__brand`, `nav.nav`, `.nav__toggle`, `.nav--open` |
| Breadcrumbs | `nav.breadcrumbs > ol` | current item `aria-current="page"` |
| Tabs | `div[role=tablist].tabs` | `button[role=tab].tab`, `aria-selected` |
| Card | `article.card` | `--bordered`, `--elevated`, `--interactive` + `a.card__link`; `.card__title`, `.card__description` |
| Inset list | `ul.list > li.list__item` | `.list__label`, `.list__value`; row action as direct `a`/`button` child; place on `.surface-grouped` |
| Table | `div.table-wrap > table.table` | `caption`, `.numeric`, `.table--interactive` |
| Dialog / sheet | `dialog.dialog` via `showModal()` | `.dialog__title`, `.dialog__actions`; sheet under 640px |
| Menu | `[popover].menu` or `[role=menu].menu` | `.menu__item`, `--destructive`, `.menu__separator` |
| Alert | `div.alert` | `--success`, `--warning`, `--danger`, `.alert__title` |
| Toast | `div.toast[role=status]` | fixed, full width on mobile |
| Loading | | `.spinner`, `.skeleton`, `aria-busy` on regions |
| Empty state | `div.empty-state` | `.empty-state__title`, `.empty-state__description` |
| Icon | `svg.icon > use` | `.icon`, `--sm`, `--lg`; symbols in `assets/icons/sprite.svg#icon-<name>` |

## Accessibility helpers and utilities

`.sr-only` · `.skip-link` · margins `.mt-2/4/6/8/12`, `.mb-2/4/6/8` (one-offs only) · `.text-center`, `.text-start`, `.w-full`, `.max-reading` · `.hide-mobile` / `.show-mobile-only` (redundant content only).

## Recipes

**Marketing hero**
```html
<section class="section section--large">
  <div class="container reading stack--8">
    <div class="stack--4">
      <p class="text-eyebrow">Invoicing</p>
      <h1 class="text-display">Get paid without chasing.</h1>
      <p class="text-title-3 text-regular text-secondary">Send an invoice in under a minute. Reminders go out on their own.</p>
    </div>
    <div class="cluster">
      <a class="button button--primary" href="/signup">Start free</a>
      <a class="button button--secondary" href="/pricing">See pricing</a>
    </div>
  </div>
</section>
```

**Settings screen (grouped list)**
```html
<main class="surface-grouped section">
  <div class="container reading stack--8">
    <h1 class="text-large-title">Notifications</h1>
    <ul class="list">
      <li class="list__item">
        <span class="list__label"><span>Payment received</span><span class="text-footnote text-secondary">Push and email</span></span>
        <button class="switch" type="button" role="switch" aria-checked="true" aria-label="Payment received"></button>
      </li>
      <li class="list__item">
        <a href="/settings/reminders"><span>Reminder schedule</span><span class="list__value">3 days before</span></a>
      </li>
    </ul>
  </div>
</main>
```

**Form with an error**
```html
<form class="stack--6" novalidate>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email" autocomplete="email" required
           aria-describedby="email-hint email-error" aria-invalid="true">
    <p class="field__hint" id="email-hint">Receipts are sent here.</p>
    <p class="field__error" id="email-error" role="alert">This doesn't look like an email address. Check for a missing @.</p>
  </div>
  <div class="cluster">
    <button class="button button--primary" type="submit">Save changes</button>
    <button class="button button--secondary" type="button">Cancel</button>
  </div>
</form>
```

**Confirmation dialog**
```html
<button class="button button--secondary" type="button" onclick="dlg.showModal()">Delete client</button>
<dialog class="dialog" id="dlg" aria-labelledby="dlg-title">
  <form method="dialog" class="stack--4">
    <h2 class="dialog__title" id="dlg-title">Delete Acme Ltd?</h2>
    <p class="text-secondary">Their 14 invoices stay in your archive. This can't be undone.</p>
    <div class="dialog__actions">
      <button class="button button--secondary" type="submit" value="cancel" autofocus>Cancel</button>
      <button class="button button--destructive" type="submit" value="delete">Delete client</button>
    </div>
  </form>
</dialog>
```
