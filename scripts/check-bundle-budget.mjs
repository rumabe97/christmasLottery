// The JavaScript a visitor downloads stays inside its budget (docs/reference/performance.md).
//
// Usage: node scripts/check-bundle-budget.mjs      (after `next build` of apps/web)
//
// Sums the gzipped size of every client chunk the build emitted. Crude on purpose: it cannot
// be fooled by a route that lazily loads a heavy library, and it moves when a dependency does.
// The budget is a ratchet — lowered when the app gets lighter, raised only by a decision.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 260;
const root = new URL('../apps/web/.next/static/chunks/', import.meta.url).pathname;

function files(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : name.endsWith('.js') ? [path] : [];
  });
}

let chunks;
try {
  chunks = files(root);
} catch {
  console.error('[budget] no apps/web/.next/static/chunks — build the web app first');
  process.exit(2);
}

const kb = chunks.reduce((sum, path) => sum + gzipSync(readFileSync(path)).length, 0) / 1024;
const line = `${kb.toFixed(1)} KB gzipped across ${chunks.length} chunks (budget ${BUDGET_KB} KB)`;

if (kb > BUDGET_KB) {
  console.error(`[budget] over: ${line}`);
  process.exit(1);
}

console.log(`[budget] ${line}`);
