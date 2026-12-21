// Every public page is still built once and served from the edge, in every language.
//
// Usage: node scripts/check-static-pages.mjs      (after `next build` of apps/web)
//
// A public page that reads a cookie or a header silently becomes a page rendered per visitor:
// slower for everybody, and what a search engine measures. Nothing fails when that happens —
// the build table shows another symbol, and nobody reads the build table. So a machine does.
// The lists are the app's own: INDEXABLE_PATHS (src/app/pages.ts) × LOCALES (src/i18n/locales.ts).
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const quoted = (source, name) =>
  [...(source.match(new RegExp(`${name}[^=]*=\\s*\\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/'([^']+)'/g)].map(match => match[1]);

const pages = quoted(read('apps/web/src/app/pages.ts'), 'INDEXABLE_PATHS');
const locales = quoted(read('apps/web/src/i18n/locales.ts'), 'LOCALES');

if (pages.length === 0 || locales.length === 0) {
  console.error('[static] could not read the page list or the languages from the app — this check is blind, which is a failure');
  process.exit(2);
}

let manifest;
try {
  manifest = JSON.parse(read('apps/web/.next/prerender-manifest.json'));
} catch {
  console.error('[static] no apps/web/.next/prerender-manifest.json — build the web app first');
  process.exit(2);
}

const built = new Set(Object.keys(manifest.routes));
const expected = locales.flatMap(locale => pages.map(page => (page === '/' ? `/${locale}` : `/${locale}${page}`)));
const missing = expected.filter(route => !built.has(route));

if (missing.length > 0) {
  console.error(`[static] no longer prerendered: ${missing.join(', ')}`);
  console.error('         Something on that page reads a cookie, a header or the time (apps/web/AGENTS.md § Pages).');
  process.exit(1);
}

console.log(`[static] ${expected.length} public pages, all prerendered: ${expected.join(' ')}`);
