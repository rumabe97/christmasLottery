// Every design token a stylesheet of the web app reads is defined somewhere.
//
// Usage: node scripts/check-tokens.mjs
//
// An undefined custom property is not an error to the browser: the declaration silently
// falls back to nothing — no padding, no gap — and the page still "works". The kickoff
// shipped exactly that once (every gap at zero) and only a screenshot showed it. So a
// machine checks that each var(--x) read under apps/web/src has a --x: declared there.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../apps/web/src/', import.meta.url).pathname;
// Set by next/font on <html> at run time, or read with a fallback on purpose.
const PROVIDED = new Set(['--font-geist-sans', '--font-geist-mono', '--display-font']);

const files = dir =>
  readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : name.endsWith('.css') ? [path] : [];
  });

const sources = files(root).map(path => ({ path, css: readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') }));
const defined = new Set(sources.flatMap(({ css }) => [...css.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1])));
const missing = sources.flatMap(({ path, css }) =>
  [...css.matchAll(/var\((--[\w-]+)/g)]
    .map(match => match[1])
    .filter(token => !defined.has(token) && !PROVIDED.has(token))
    .map(token => `${path.slice(root.length)}: ${token}`)
);

if (missing.length > 0) {
  console.error([...new Set(missing)].map(line => `[tokens] undefined: ${line}`).join('\n'));
  process.exit(1);
}

console.log(`[tokens] every token read by ${sources.length} stylesheets is defined`);
