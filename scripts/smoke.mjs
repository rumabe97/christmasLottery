// Asks production the questions a person would, the minute a deploy finishes.
//
// Usage: WEB_URL=https://… node scripts/smoke.mjs   (default: production.pages in workspace.config.json)
//   exit 0 — every answer is right;  exit 1 — at least one is not, each named.
//
// CI proves the code; this proves the deployment: the host is up, every language's page is
// there and marked as that language, the sitemap and robots answer, and a bare visit lands on
// a language. Nothing here writes or needs a secret.
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../workspace.config.json', import.meta.url), 'utf8'));
const WEB = (process.env.WEB_URL || config.production?.pages || '').replace(/\/$/, '');
const LOCALES = ['es', 'en', 'ca', 'gl', 'eu'];
const TIMEOUT_MS = 20_000;

if (!WEB) {
  console.error('[smoke] no WEB_URL and no production.pages in workspace.config.json — nothing to ask');
  process.exit(2);
}

const failures = [];
let asked = 0;

async function ask(name, url, check) {
  asked += 1;
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const wrong = check(response, await response.text());
    if (wrong) failures.push(`${name} — ${wrong}  (${url})`);
  } catch (error) {
    failures.push(`${name} — no answer: ${error.message}  (${url})`);
  }
}

const is = status => response => (response.status === status ? null : `expected ${status}, got ${response.status}`);
const page = lang => (response, body) =>
  is(200)(response) ||
  (new RegExp(`<html\\b[^>]*\\blang="${lang}"`).test(body) ? null : `not marked lang="${lang}"`) ||
  (/<h1[\s>]/.test(body) ? null : 'no h1');

await Promise.all([
  ask(
    'health',
    `${WEB}/api/health`,
    (response, body) => is(200)(response) || (JSON.parse(body).status === 'ok' ? null : 'status is not ok')
  ),
  ...LOCALES.map(lang => ask(`page /${lang}`, `${WEB}/${lang}`, page(lang))),
  ask('a bare visit lands on a language', `${WEB}/`, response =>
    [307, 308].includes(response.status) ? null : `expected a redirect, got ${response.status}`
  ),
  ask(
    'sitemap',
    `${WEB}/sitemap.xml`,
    (response, body) => is(200)(response) || (LOCALES.every(lang => body.includes(`/${lang}`)) ? null : 'a language is missing')
  ),
  ask('robots', `${WEB}/robots.txt`, (response, body) => is(200)(response) || (/Sitemap:/i.test(body) ? null : 'no sitemap line'))
]);

if (failures.length > 0) {
  console.error(`[smoke] ${failures.length} of ${asked} answers are wrong:\n`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`[smoke] ${asked} of ${asked} answers are right — ${WEB}`);
