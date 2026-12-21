# SEO checklist

> **Purpose**: what a public page must pass before it ships, how findings are graded, and how to verify from a build.
> **Audience**: agents
> **Committed**: yes
> **Maintained by**: agents draft, owner approves

Scope: every page a crawler can reach. Signed-in pages are closed in `robots.txt` on
purpose and are outside this checklist. Companion standards:
[web](standards/web.md), [performance](performance.md).

## 1. Checklist

### Metadata
- [ ] **One title and one description per page and per language**, from the dictionary,
      neither empty nor shared with another page. A title template adds the brand; the
      page does not repeat it.
- [ ] **Canonical** is the page itself, as an absolute URL.
- [ ] **hreflang** names every language version **and the page itself**, with an
      `x-default` pointing at the default language. Links are reciprocal.
- [ ] **Open Graph and Twitter card** tags per page and language, with an image of the
      sizes the platforms document.
- [ ] A page translated in the body and not in the head counts as two pages competing.
      Every language says the same thing.

### Addresses
- [ ] **One address per language.** A language is part of the URL, never chosen by cookie
      or `Accept-Language` alone, because a crawler indexes one body per URL. Reading a
      request header to pick a language also makes the page dynamic.
- [ ] The default language keeps its existing addresses. Renaming URLs that are already
      linked gives up the one asset a site has.
- [ ] A visitor who has chosen nothing, including every crawler, is never redirected.
- [ ] **Every absolute URL comes from one site-URL variable.** A hard-coded origin is a
      finding; so is an unset variable falling back to localhost in production.

### Sitemap and robots
- [ ] **The sitemap lists exactly the indexable pages**, once per language, each naming
      its translations. Nothing that is `noindex`, redirected or private appears in it.
- [ ] `robots.txt` points at the sitemap and closes the private tree.
- [ ] **Transactional pages** (sign-in, sign-up, reset, confirmation) say
      `noindex, follow` and are not in the sitemap.

### Content and structure
- [ ] **Static rendering.** A public page that stopped being static is P0. Something read
      a cookie, a header or the query string outside a deferred boundary.
- [ ] **First paint has the content.** The hero and the copy are in the server's HTML and
      visible without script. Entrance animations rest visible and animate from there;
      they never start hidden.
- [ ] **One `h1`** per page and headings that outline it. A topic under a section is a
      heading, not a bold paragraph.
- [ ] Link text says where the link goes. `alt` on everything that is not decoration;
      `alt=""` on what is.
- [ ] The page has a real route-level `<title>`; navigation announces the change.

### Structured data
- [ ] **JSON-LD matches the visible page.** Build it from the same data the page renders
      (an FAQ's markup from the array its accordion renders) so it cannot drift.
- [ ] Claim nothing the page does not show. No rating, price, review or site search
      unless the page has them; inventing one is a spam violation, not a shortcut.
- [ ] Validate with the search engine's rich-results test when a page gains new types.

## 2. Severity

| Level | Meaning |
| --- | --- |
| P0 | It will not be indexed, or the wrong thing will (page went dynamic, wrong canonical, private page in the sitemap, content missing from first paint). |
| P1 | It ranks worse or shows wrong in a result (structured data claims what the page does not show, hard-coded origin, missing hreflang self-link). |
| P2 | A missed opportunity (thin description, generic link text, missing Open Graph image). |
| P3 | Polish. |

A finding names the file and line, what a crawler sees, and the smallest change.
**P0 and P1 are fixed before the page ships.**

## 3. Verify from a build, without a server

Build the web app once with the site-URL variable set to a placeholder origin, then read
the output; no running server is needed.

1. **Read the route table the build prints.** Static pages carry the static marker; a
   dynamic marker on a public route is the P0 above. (Next.js prints `○` static and `ƒ`
   dynamic. For another framework, check the official docs for its equivalent.)
2. **Open the emitted HTML** for each public route and check, per language: `<title>`,
   `meta name="description"`, `link rel="canonical"`, every `link rel="alternate"
   hreflang`, the robots meta, one `<h1>`, the JSON-LD block, and that the hero's text is
   present in the markup.
3. **Open the generated sitemap and robots output** and compare the sitemap's list of
   pages with the set of routes you declared indexable. They must match exactly.
4. **Search the output for the placeholder origin** to confirm every absolute URL derives
   from it, and for `localhost` to confirm nothing leaked.
5. **Parse the JSON-LD** and compare each claim with the visible text of the page.

Next.js emits prerendered HTML under `.next/server/app/`; other frameworks use their own
output folder.

## 4. What a build cannot tell you

Real rankings, Search Console coverage, indexing delay and Core Web Vitals in the field.
Say so in the report rather than guess.

## 5. Working rules for the reviewer

- **Speak early.** When a public page is started, send the author what it must have
  before it is built: title and description in every language, its place in the
  localised and indexable path lists, its one `h1`, and the structured data it should
  carry. A requirement costs a line; a finding costs a round trip.
- The reviewer reports and does not edit files it reviews. When the author says a
  finding is fixed, build again and look.
