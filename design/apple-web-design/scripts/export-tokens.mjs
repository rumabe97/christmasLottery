#!/usr/bin/env node
/**
 * Exports assets/css/tokens.css to tokens/apple-web-design.tokens.json in the
 * W3C Design Tokens (DTCG) format, with "light" and "dark" sets so the file can
 * be imported by Tokens Studio for Figma or fed to Style Dictionary.
 *
 *   node scripts/export-tokens.mjs
 *
 * tokens.css stays the single source of truth; this file is generated.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "assets/css/tokens.css"), "utf8");

const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const decls = [...rootBlock.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]);

const typeOf = name =>
  name.startsWith("color-") ? "color"
  : name.startsWith("space-") || name.includes("max-width") || name.includes("padding") || name.includes("height") || name.includes("inset") ? "dimension"
  : name.startsWith("radius-") ? "dimension"
  : name.startsWith("text-") || name.startsWith("leading-") ? "dimension"
  : name.startsWith("tracking-") ? "dimension"
  : name.startsWith("font-family") ? "fontFamily"
  : name.startsWith("font-weight") ? "fontWeight"
  : name.startsWith("duration-") ? "duration"
  : name.startsWith("ease-") ? "cubicBezier"
  : name.startsWith("shadow-") ? "shadow"
  : name.startsWith("z-") ? "number"
  : "string";

const pick = (value, side) => {
  const m = value.match(/light-dark\(\s*((?:rgba?\([^)]*\)|#[0-9a-f]+))\s*,\s*((?:rgba?\([^)]*\)|#[0-9a-f]+))\s*\)/i);
  return m ? value.replace(m[0], side === "light" ? m[1] : m[2]) : value;
};
const refs = value => value.replace(/var\(--([a-z0-9-]+)\)/g, (_, n) => `{${n.replace(/-/g, ".")}}`);
const groupOf = name => name.split("-")[0];

const build = side => {
  const out = {};
  for (const [name, raw] of decls) {
    const value = refs(pick(raw, side));
    const group = groupOf(name);
    const key = name.slice(group.length + 1) || "default";
    (out[group] ??= {})[key] = { $type: typeOf(name), $value: value };
  }
  return out;
};

const json = {
  $schema: "https://tr.designtokens.org/format/",
  $description: "Apple Web Design tokens, generated from assets/css/tokens.css. Sets: light, dark.",
  light: build("light"),
  dark: build("dark"),
};

mkdirSync(join(root, "tokens"), { recursive: true });
writeFileSync(join(root, "tokens/apple-web-design.tokens.json"), JSON.stringify(json, null, 2) + "\n");
console.log(`Exported ${decls.length} tokens to tokens/apple-web-design.tokens.json`);
