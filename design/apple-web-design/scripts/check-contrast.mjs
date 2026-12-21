#!/usr/bin/env node
/**
 * Verifies WCAG 2.2 contrast for the color pairs the system relies on, in both
 * schemes, reading the generated tokens/apple-web-design.tokens.json.
 *
 *   node scripts/check-contrast.mjs        (exit 1 on any failure)
 *
 * Text pairs must reach 4.5:1; non-text UI pairs (control borders) 3:1.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens/apple-web-design.tokens.json"), "utf8"));

const parse = v => {
  let m;
  if ((m = v.match(/^#([0-9a-f]{6})$/i))) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1);
  if ((m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)$/))) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  throw new Error(`Cannot parse color: ${v}`);
};
const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

const pairs = [
  // [foreground token, background token, minimum, label]
  ["text-primary", "bg", 4.5, "primary text on page"],
  ["text-secondary", "bg", 4.5, "secondary text on page"],
  ["text-secondary", "bg-grouped", 4.5, "secondary text on grouped page"],
  ["text-secondary", "surface", 4.5, "secondary text on surface"],
  ["accent", "bg", 4.5, "links and tint text on page"],
  ["accent", "surface", 4.5, "links on surface"],
  ["text-on-accent", "accent-fill", 4.5, "primary button label"],
  ["text-on-accent", "danger-fill", 4.5, "destructive button label"],
  ["text-primary", "fill", 4.5, "secondary button label on gray fill"],
  ["success-text", "bg", 4.5, "success text"],
  ["warning-text", "bg", 4.5, "warning text"],
  ["danger-text", "bg", 4.5, "error text"],
  ["border-strong", "bg", 3, "control border on page (non-text)"],
  ["border-strong", "surface", 3, "control border on surface (non-text)"],
];

let failed = 0;
for (const scheme of ["light", "dark"]) {
  const c = tokens[scheme].color;
  const page = parse(c.bg.$value).slice(0, 3);
  for (const [fg, bg, min, label] of pairs) {
    const bgRgb = over(parse(c[bg].$value), page);
    const fgRgb = over(parse(c[fg].$value), bgRgb);
    const r = ratio(fgRgb, bgRgb);
    const ok = r >= min;
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${scheme.padEnd(5)} ${r.toFixed(2).padStart(5)} ≥ ${min}  ${label}  (${fg} on ${bg})`);
  }
}
if (failed) { console.error(`\n${failed} pair(s) below the required ratio.`); process.exit(1); }
console.log("\nAll pairs meet WCAG 2.2 AA.");
