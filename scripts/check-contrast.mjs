// Every pair of colours the screens draw stays legible, in light and in dark — measured.
//
// Usage: node scripts/check-contrast.mjs
//
// Reads the web app's token files in import order (colors → variables → app), resolves each
// token's var() chain, takes the light or the dark half of every light-dark(), and computes
// the WCAG 2 contrast ratio of each pair below. Floors: 4.5:1 for text, 3:1 for a control's
// edge. A translucent colour is composited on what it sits on first, the way the screen does.
// A pair naming a token that is not defined, or a value this cannot read, is a failure too:
// a blind check is not a passing one.
//
// Two palettes (decision 0007): the default, and each `:root[data-theme='…']` block of
// themes.css laid over it. Every pair is measured in both, in light and dark, and a theme that
// leaves out a colour token of the default palette fails: it would show the default's colour
// where the theme meant its own.
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL(`../apps/web/src/styles/${name}`, import.meta.url), 'utf8');
const PALETTE = read('colors.css');
const SEMANTIC = ['variables.css', 'app.css'].map(read);
const THEMES = read('themes.css');
const FLOORS = { edge: 3, text: 4.5 };
const SURFACES = ['--background-01', '--background-02', '--surface-sunken'];

/** The pairs the components draw. A new token that carries text or an edge adds its pairs here. */
const PAIRS = [
  ...['--foreground-01', '--foreground-02', '--foreground-03'].flatMap(fg => SURFACES.map(bg => ({ bg, fg, kind: 'text' }))),
  ...SURFACES.map(bg => ({ bg, fg: '--color-brand-11', kind: 'text' })),
  ...SURFACES.map(bg => ({ bg, fg: '--color-error-text', kind: 'text' })),
  ...SURFACES.map(bg => ({ bg, fg: '--color-warning-text', kind: 'text' })),
  // The focus ring round whatever has the keyboard, on every ground it is drawn on.
  ...SURFACES.map(bg => ({ bg, fg: '--focus-ring-color', kind: 'edge' })),
  // A gain in the balance (components/Balance), in its words and its edge, on the result's ground and the page.
  ...SURFACES.map(bg => ({ bg, fg: '--color-success-text', kind: 'text' })),
  { bg: '--color-brand-fill', fg: '--color-on-brand-fill', kind: 'text' },
  { bg: '--color-brand-fill-hover', fg: '--color-on-brand-fill', kind: 'text' },
  // The décimo (components/Ticket): ink on the paper and in a digit's box, and the band's words
  // on both ends of the foil gradient.
  ...['--ticket-ink', '--ticket-ink-soft'].flatMap(fg =>
    ['--ticket-paper', '--ticket-paper-sunken'].map(bg => ({
      bg,
      fg,
      kind: 'text'
    }))
  ),
  ...['--color-amber-09', '--color-amber-10'].map(bg => ({
    bg,
    fg: '--ticket-on-foil',
    kind: 'text'
  })),
  // A board ticket's actions (components/TicketBoard): their words and icons on the paper.
  { bg: '--ticket-paper', fg: '--color-brand-11', kind: 'text' },
  // The ring round a winning décimo, against its paper and the page.
  ...['--ticket-paper', '--background-01'].map(bg => ({
    bg,
    fg: '--ticket-ring',
    kind: 'edge'
  })),
  // A pressed toggle and an open bar in the charts (components/Charts): their words on the selected ground.
  { bg: '--color-selected', fg: '--foreground-01', kind: 'text' },
  { bg: '--color-hover', fg: '--foreground-01', kind: 'text' },
  // The played series of the charts, a mark on the page and on the charts' sunken ground.
  ...SURFACES.map(bg => ({ bg, fg: '--chart-played', kind: 'edge' })),
  // The page's backdrop glows (app.css): every word and edge drawn straight on them.
  ...['--backdrop-glow', '--backdrop-gold'].flatMap(bg =>
    ['--foreground-01', '--foreground-02', '--color-brand-11', '--color-success-text', '--color-error-text'].map(fg => ({
      bg,
      fg,
      kind: 'text'
    }))
  ),
  ...['--backdrop-glow', '--backdrop-gold'].flatMap(bg =>
    ['--border-interactive', '--focus-ring-color'].map(fg => ({ bg, fg, kind: 'edge' }))
  ),
  // The edge that says where a field is.
  ...['--background-01', '--background-02'].map(bg => ({
    bg,
    fg: '--border-interactive',
    kind: 'edge'
  }))
];

/** The custom properties declared in a block's body. */
function declarations(body) {
  const values = {};
  for (const declaration of body.split(';')) {
    const match = declaration.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/\s+/g, ' ');
  }
  return values;
}

const uncomment = css => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Every custom property declared in a top-level :root block (media and attribute blocks are not this palette). */
function tokens(css) {
  return Object.assign({}, ...[...uncomment(css).matchAll(/(^|\})\s*:root\s*\{([^}]*)\}/g)].map(block => declarations(block[2])));
}

/** Each theme block of themes.css, by name: `:root[data-theme='christmas'] { … }`. */
function themes(css) {
  return Object.fromEntries(
    [...uncomment(css).matchAll(/:root\[data-theme='([\w-]+)'\]\s*\{([^}]*)\}/g)].map(block => [block[1], declarations(block[2])])
  );
}

/** Splits on the commas at depth 0. */
function args(text) {
  const parts = [''];
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map(part => part.trim());
}

function resolve(value, values, scheme, seen = new Set()) {
  let out = value.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (seen.has(name)) throw new Error(`${name} refers to itself`);
    if (!(name in values)) throw new Error(`${name} is not defined`);
    return resolve(values[name], values, scheme, new Set([...seen, name]));
  });
  // light-dark(a, b): the half the scheme shows. Innermost first, so nesting resolves.
  for (let guard = 0; out.includes('light-dark(') && guard < 20; guard++) {
    out = out.replace(/light-dark\(((?:[^()]|\([^()]*\))*)\)/, (_, inner) => args(inner)[scheme === 'light' ? 0 : 1]);
  }
  return out.trim();
}

function hslToRgb(h, s, l) {
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/** A colour as [r, g, b, alpha], channels 0–255. */
function colour(text) {
  const value = text.toLowerCase();
  if (value === 'white') return [255, 255, 255, 1];
  if (value === 'black') return [0, 0, 0, 1];
  const hex = value.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    const digits = hex[1].length <= 4 ? [...hex[1]].map(d => d + d) : hex[1].match(/../g);
    const [r, g, b, a = 'ff'] = digits;
    return [parseInt(r, 16), parseInt(g, 16), parseInt(b, 16), parseInt(a, 16) / 255];
  }
  const fn = value.match(/^(rgba?|hsla?)\((.*)\)$/);
  if (!fn) throw new Error(`cannot read the colour ${text}`);
  const parts = fn[2]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(part => (part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part)));
  const alpha = parts[3] ?? 1;
  if (fn[1].startsWith('rgb')) return [parts[0], parts[1], parts[2], alpha];
  return [...hslToRgb(parts[0], parts[1], parts[2]), alpha];
}

const over = (top, bottom) => [0, 1, 2].map(i => top[i] * top[3] + bottom[i] * (1 - top[3])).concat(1);
const luminance = rgb => {
  const [r, g, b] = rgb.slice(0, 3).map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const base = Object.assign(tokens(PALETTE), ...SEMANTIC.map(tokens));
const palettes = {
  default: base,
  ...Object.fromEntries(Object.entries(themes(THEMES)).map(([name, own]) => [name, { ...base, ...own }]))
};
const problems = [];
let measured = 0;

if (Object.keys(palettes).length < 2) problems.push('themes.css declares no theme block');

/** True when a token's value is a colour this can read in both schemes: a colour token. */
function isColour(name, values) {
  try {
    for (const scheme of ['light', 'dark']) colour(resolve(`var(${name})`, values, scheme));
    return true;
  } catch {
    return false;
  }
}

// The semantic colour tokens (not the palette's primitives) every theme must give its own value.
const colourTokens = Object.keys(Object.assign({}, ...SEMANTIC.map(tokens))).filter(name => isColour(name, base));
for (const [name, own] of Object.entries(themes(THEMES))) {
  for (const token of colourTokens.filter(token => !(token in own))) problems.push(`${name}: ${token} is not redefined`);
}

for (const [name, values] of Object.entries(palettes)) {
  for (const scheme of ['light', 'dark']) {
    const page = colour(resolve('var(--background-01)', values, scheme));
    for (const { bg, fg, kind } of PAIRS) {
      try {
        const ground = over(colour(resolve(`var(${bg})`, values, scheme)), page);
        const ink = over(colour(resolve(`var(${fg})`, values, scheme)), ground);
        const measuredRatio = ratio(ink, ground);
        measured++;
        if (measuredRatio < FLOORS[kind])
          problems.push(`${name} ${scheme}: ${fg} on ${bg} is ${measuredRatio.toFixed(2)}:1, under ${FLOORS[kind]}:1 (${kind})`);
      } catch (error) {
        problems.push(`${name} ${scheme}: ${fg} on ${bg} — ${error.message}`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.map(problem => `[contrast] ${problem}`).join('\n'));
  process.exit(1);
}

console.log(
  `[contrast] ${measured} pairs measured in ${Object.keys(palettes).join(' and ')}, light and dark — every one clears its floor; every theme redefines all ${colourTokens.length} colour tokens`
);
