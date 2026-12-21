# Web front end standard

> **Purpose**: the rules every web front end in this workspace follows, whatever the framework.
> **Audience**: agents
> **Committed**: yes
> **Maintained by**: agents draft, owner approves

Rules are stated framework-neutrally first; the mapping table at the end says what each
rule looks like in a given framework. A rule that only one framework supports is marked
as such. Companion standards: [SEO](../seo.md), [accessibility](../accessibility.md),
[performance](../performance.md).

## 1. Rendering

1. **Server first.** A page renders to HTML on the server (at build time or per request)
   and works as a document before any script runs. Client code adds behaviour; it does
   not deliver content.
2. **The client boundary sits as deep as possible.** Mark the smallest component that
   needs state, effects or browser APIs as client code, not the page or the layout above
   it. A leaf with a click handler does not make its parent a client component.
3. **Public pages stay static.** A page a crawler or a first-time visitor can reach is
   prerendered. Anything that reads a cookie, a header or the query string opts the page
   into per-request rendering, so isolate that read in one component behind the
   framework's suspense or deferred-island mechanism rather than letting it dynamise the
   whole page. A public page that changes from static to dynamic is a regression and is
   treated as one in review.
4. **Signed-in pages that fetch per-user data are explicitly dynamic.** Otherwise the
   build renders them once, with no session, and every visitor gets the signed-out render.
5. **A failed fetch degrades one section, not the page.** The server-side data client
   returns an empty result on failure so the section can draw an empty state. A thrown
   error replaces the whole page with an error boundary.

## 2. Components

1. **One component per file.** The file is named after the component.
2. **Named exports only.** No default exports for components, hooks or utilities. The
   framework's own route files, which require a default export, are the exception.
3. **Check the shared component library before building.** Anything used by two apps
   lives in the library, not in either app.
4. **No inline styles**, except a layout primitive that sets a dynamic value from a token.
5. **Generate ARIA ids with the framework's id primitive**, never hard-coded strings;
   two instances of one component on a page would clash.

## 3. Styling and tokens

1. **Tokens only.** Colour, background, border, radius, spacing, font size, font weight,
   line height, shadow, duration and z-index come from the design tokens. No hard-coded
   hex values, pixel sizes or durations in a component stylesheet. A value that is
   internal to one component and shared with nothing (a switch thumb, a checkmark glyph)
   may stay raw.
2. **Never write a value the scale lacks.** Pick the nearest tier, or propose a new tier
   in the token file in the same change.
3. **Colours belong to themes.** A new colour need is a new semantic token defined in
   every theme block, with its contrast pair added to the contrast check. Components
   never name a theme, a palette step or a raw colour. A test or lint rule should fail
   on one in a component stylesheet.
4. **Scoped styles.** Use CSS Modules or the framework's official scoped styling. No
   utility-class framework unless the owner has chosen one. Global CSS is for the reset,
   tokens and genuinely app-wide rules.
5. **Semantic sizes.** Radii, heights, gaps and tracking come in a small named set
   (control, card, sheet; heading gap, block gap, region gap). A gap that is none of
   them needs a written reason.
6. **One of each thing.** One button component, one card component, one empty-state
   component. A link that must remain a link wears the button's class helper. A
   stylesheet that re-declares the card or button recipe is a regression.
7. **Only `transform`, `opacity` and SVG stroke are animated.** Durations and easings
   come from tokens, and reduced motion is handled once, globally.

## 4. Copy and i18n

1. **i18n from day one**, even for a single language. No user-facing string is written in
   a component. Every string lives in a dictionary.
2. **One dictionary is the source of truth for words and shape.** Every other language is
   typed as that shape, so a key present in one and missing in another is a compile
   error, not a runtime blank.
3. **Placeholders are named** (`{name}`), filled by one interpolation helper. Never build
   a dictionary key from user data.
4. **Numbers, dates and quantities go through one formatting helper** that takes the
   locale. No hard-coded locale and no manual separator swapping.
5. **Send a public page only the dictionary sections it reads.** Add a test that fails
   when a client file reads a section that is not listed.
6. **Keep data out of copy.** Values matched against stored data, and anchors that people
   may have saved, are not translated.
7. **Code identifiers, comments and docs are in English.**

## 5. Data and the API

1. **Types come from the API contract.** Import them, or generate them from the contract,
   and never copy them by hand. A shared validation schema runs on the client as a
   courtesy and on the server as the boundary.
2. **The web app holds no business logic and no database access.**
3. **Never send a user id.** The server derives identity from the session.
4. **Switch on stable error codes**, not on message text. The API may reword a message.
5. **No secret in a public environment variable.** Public prefixes (`NEXT_PUBLIC_`,
   `PUBLIC_`, `VITE_`, `NUXT_PUBLIC_`) are printed into the browser bundle. Credentials,
   keys and database URLs live only with the API.
6. **The site's own origin is one variable**, and every absolute URL derives from it.
   Fail the build when it is unset in production; a localhost fallback ships localhost
   canonicals.
7. **Declare every environment variable in the build tool's config** (for example the
   monorepo task runner's env list). A variable missing there is silently absent from the
   build.
8. **A cookie-presence check in a proxy or middleware is a redirect, not authorisation.**
   Authorisation happens on the API for every request.
9. **Session in an httpOnly cookie.** Nothing auth-related goes in `localStorage`.

## 6. Forms

1. **Uncontrolled by default** (`FormData` on submit); control state only when a value
   drives something else on screen.
2. **Validate twice.** The client copy avoids a round trip; the server copy is the
   boundary. Both read the same schema.
3. **One `role="alert"` region per form** for the failure summary, plus field-level
   errors on the field itself.
4. **Never distinguish "wrong password" from "no such account"**, and never confirm that
   an address exists on a reset form. Sign-up may say an address is taken.

## 7. Design review is mandatory

Any change to a screen, a component, a stylesheet or the words on a control is reviewed
before it ships, and what the review finds is fixed in the same change.

1. Build with the design system's tokens; never import another system's stylesheet.
2. Review what you touched and every screen that renders it. Severity is P0 to P3.
3. **P0 and P1 are fixed before shipping.** P2 and P3 are fixed when they sit in code you
   are already changing, otherwise they are named in the report.
4. Look at it in a real browser: 320px and the dark theme first. Judge each warning the
   probe prints and write the judgement down.
5. The verdict goes in the pull request: what was reviewed, found and fixed.
6. A finding in code you did not touch is reported, not fixed in passing, unless it is P0.

## 8. How this maps

| Rule | Next.js (App Router) | Nuxt / Vue | SvelteKit | Angular | Astro |
| --- | --- | --- | --- | --- | --- |
| Server first | Server Components, default | SSR or `nuxt generate`; check the official docs for per-route rules | SSR on by default; `prerender` option | Angular SSR; check the official docs | Server-rendered HTML by default |
| Deep client boundary | `'use client'` on the leaf | Client-only component (`.client.vue`, `<ClientOnly>`) | Components are universal; guard browser APIs with `onMount` | Check the official docs | `client:*` directives on islands |
| Static public pages | Static by default; reading cookies/headers/search params makes a route dynamic | Route rules (`prerender`) | `export const prerender = true` | Prerendering; check the official docs | Static output by default |
| Scoped styling | CSS Modules | `<style scoped>` or CSS Modules | Component `<style>` is scoped | Component styles are encapsulated | Component `<style>` is scoped |
| i18n typed shape | Own dictionaries typed as one shape | `@nuxtjs/i18n`; check the official docs for typed keys | Check the official docs | Built-in i18n or a library; check the official docs | Check the official docs |
| Public env vars | `NEXT_PUBLIC_` prefix | `runtimeConfig.public` | `PUBLIC_` prefix | Build-time environment files; check the official docs | `PUBLIC_` prefix |
| Types from API contract | Import from the contract package | Same | Same | Same | Same |

Rules marked Next.js-specific in the source: the `proxy.ts`/`middleware.ts` file location
and name, `useSearchParams` needing its own suspense boundary, and `dynamic = 'force-dynamic'`.
Other frameworks have their own equivalents; consult their official documentation.
