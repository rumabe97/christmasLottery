# Performance standard

> **Purpose**: the speed rules for the web app and the API, and how to check them.
> **Audience**: agents
> **Committed**: yes
> **Maintained by**: agents draft, owner approves

Rules marked *(source)* come from lessons recorded in this workspace's own history; the
rest are well-established official guidance (web.dev, MDN, the database's documentation).
Where a number is a target, it is a target and not a guarantee. Companion standards:
[web](standards/web.md), [SEO](seo.md), [accessibility](accessibility.md).

## 1. Web

### Rendering and JavaScript
1. **Static by default.** A public page is prerendered and served from a CDN. A page that
   became dynamic by reading a cookie or header is a regression, and it is also an SEO
   P0. *(source)*
2. **No client JavaScript for content.** Text, headings and the first screen are in the
   server's HTML. Script adds behaviour. *(source)*
3. **Keep client code at the leaves** (see the web standard). Every component marked
   client ships to every visitor of every page that renders it.
4. **Ship only the dictionary subset a public page needs.** The full translation
   dictionary travels inside the HTML of any page that hands it to a client component;
   in the source workspace it was a quarter of a megabyte. Send named sections only, and
   test that a client file reading an unlisted section fails. *(source)*
5. **Do not import a heavy library for one function.** Prefer the platform, or a small
   dependency, and lazy-load what sits below the fold or behind an interaction.
6. **Charts and similar figures render on the server** as SVG where they do not need
   interaction.

### Bundle budget
7. **A bundle budget is checked in CI.** Set a per-route first-load JavaScript limit,
   record the number, and fail the build when a change exceeds it. Raising the budget
   needs a stated reason in the pull request. Use the framework's bundle analyser to find
   what grew.

### Images
8. **Every image is sized.** Give width and height (or an aspect ratio) so the box is
   reserved before the file arrives.
9. **Below the fold is lazy; the LCP image is not.** The largest above-the-fold image
   loads eagerly with high fetch priority and is never lazy-loaded. Only the first of a
   row of pictures is eager. *(source)*
10. **Modern formats** (AVIF or WebP) with responsive `srcset`/`sizes`. Use the
    framework's image component where it exists.
11. **Decorative images carry `alt=""`**; informative ones carry text.

### Fonts
12. **Self-host fonts** as WOFF2. No third-party font CDN at runtime.
13. **`font-display: swap`** (or `optional`) so text is never invisible.
14. **Subset the font** to the scripts the product prints, keep the variable axes the
    tokens actually use, and keep the full upstream file in the repository so the subset
    can be regenerated. Keep any feature the CSS relies on, such as tabular figures.
    *(source)*
15. **Preload only the faces used on first paint.** Use a fallback with size-adjust
    metrics so the swap does not shift layout; the framework's font loader usually
    computes them. Verify them after regenerating a subset. *(source)*
16. **The same font files in every theme.** A theme may not load a face the others do not.

### Layout stability
17. **Avoid layout shift.** Reserve space for images, embeds, late-loading banners and
    skeletons. Do not insert content above existing content. Animate only `transform`
    and `opacity`.
18. A wrapper added around a control can change spacing (margins collapse once an inline
    box becomes block-level); look at spacing whenever one appears. *(source)*

### Targets and checks
19. **Lighthouse mobile target: 90 or more on every public page.** Re-run it after
    touching the landing hero or the first screen of any public page. Two causes cost the
    most in the source history: a large picture sitting under the first phone screen, and
    shipping the full dictionary to the public page. *(source)*
20. Lighthouse is a lab number. Real-user Core Web Vitals (LCP, INP, CLS) from the field
    are the truth; say when they were not available.
21. Run the audit against a production build, not the dev server.

### Caching and headers
22. **Static assets with hashed filenames** are cached long and immutable
    (`Cache-Control: public, max-age=31536000, immutable`). HTML is revalidated or
    served from the CDN with a short shared-cache lifetime. The host usually sets both;
    verify the real headers rather than assume.
23. **Static security headers keep pages cacheable.** A header that varies per request
    (a nonce) makes the page dynamic. Prefer a policy that needs none. *(source)*
24. Nothing personal in a cacheable response. A response that depends on the session is
    `private` or `no-store`.
25. **A service worker's cache is named and versioned**; changing what it holds changes
    its name, and activation deletes the old ones. It never stores anything that shows
    personal data without the owner's say-so. *(source)*

## 2. API

1. **Paginate every list.** No endpoint returns an unbounded collection. Cursor
   pagination for large or changing sets; a maximum page size enforced on the server.
2. **No N+1.** Fetch related rows with a join or one batched query, never one query per
   row. Check with query logging in a test or a probe.
3. **An index ships with every new query.** The migration that introduces a query on a
   filter or sort column adds the index for it, and says which query it serves. Check
   the plan (`EXPLAIN`) for anything on a table that will grow.
4. **Select only the columns you need.** Do not return an entire row when the screen
   shows three fields.
5. **Timeouts everywhere.** Every outbound call (another service, a model provider, a
   breach-check API) has an explicit timeout shorter than the function's limit. Decide
   in advance whether the feature fails open or closed when it fires.
6. **Long work gets its own budget** inside the platform's function limit, with a result
   saved so a retry does not redo it. *(source)*
7. **Do not make a sign-in wait on a side effect.** Run non-essential work after the
   response through the framework's background-task mechanism. *(source)*
8. **Lock timeouts on contended rows.** A read that takes a row lock sets a short lock
   timeout and has a defined outcome when it cannot get it. *(source)*
9. **Cache reference data** that rarely changes (settings, provider lists), with a short
   lifetime, so a static page can still show it. *(source)*
10. Compress responses, and keep payloads small: no nested objects the client does not read.

## 3. Reporting

A performance finding states the page or endpoint, the measured number, the target, the
cause, and the smallest change. Severity follows the same P0 to P3 scale as the other
reviews: P0 the page or endpoint fails or times out; P1 it misses its target on a main
route; P2 it is slower than it should be; P3 polish. State what was measured in a lab
and what only the field can tell.
