/**
 * Design-token ratchet.
 *
 * The slop gates in design-slop-invariants.test.mjs ban patterns outright.
 * This file counts the patterns that were already in the codebase when the
 * token system arrived (December 2026), so they cannot grow while they are
 * being removed. Every count is a RATCHET: it may only go down. When a fix
 * lowers a count, lower its BASELINE in the same commit; the test says so.
 *
 * What each count catches, and what to write instead:
 *   fontSize      a literal font-size          → var(--fs-micro|small|body|lead|title|head|display|banner|hero)
 *   colour        a raw hex/rgb outside :root  → a token (--ink-NN, --cream-NN, --white, …)
 *   zIndex        a literal z-index above 2    → var(--z-*)
 *   slowMotion    a transition/animation over 300ms that is not a live loop → var(--dur-*)
 *   badProperty   transitions naming all/filter/box-shadow/layout props → transform/opacity
 *   dropShadow    a box-shadow that is not inset → a hairline (inset or border)
 *   textShadow    any text-shadow              → a scrim behind the text
 *   inlineStyle   style={{}} in TSX not setting a CSS custom property → a class
 *   emoji         a pictographic emoji in src  → a word
 *   looseGrid     multi-track grid columns with a bare Nfr track → minmax(0, Nfr)
 *                 (auto stays legal for tracks that hold an icon or a control)
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");

const BASELINE = {
  fontSize: 0,
  colour: 70,
  zIndex: 0,
  slowMotion: 0,
  badProperty: 0,
  dropShadow: 0,
  textShadow: 0,
  inlineStyle: 73,
  emoji: 0,
  looseGrid: 0,
};

const css = fs.readFileSync(path.join(SRC, "styles.css"), "utf8");
const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

// The first :root block is where tokens are declared; literals are allowed there.
function outsideRoot(text) {
  const start = text.indexOf(":root {");
  if (start < 0) return text;
  let depth = 0;
  let end = start;
  for (let i = text.indexOf("{", start); i < text.length; i++) {
    if (text[i] === "{") depth++;
    if (text[i] === "}" && --depth === 0) { end = i; break; }
  }
  const blank = text.slice(start, end + 1).replace(/[^\n]/g, " ");
  return text.slice(0, start) + blank + text.slice(end + 1);
}
const body = outsideRoot(withoutComments);

function declarations(prop) {
  const re = new RegExp(`(?<![-\\w])${prop}\\s*:\\s*([^;{}]+)`, "g");
  return [...body.matchAll(re)].map((m) => ({ value: m[1].trim(), line: body.slice(0, m.index).split("\n").length }));
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}
const sourceFiles = walk(SRC).filter((f) => /\.(tsx?|css)$/.test(f));
const tsxFiles = sourceFiles.filter((f) => f.endsWith(".tsx"));

const ms = (v) => (v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);

export function measure() {
  const found = {};
  const add = (key, where) => (found[key] ??= []).push(where);

  for (const d of declarations("font-size")) {
    if (!/^(var\(--fs-|inherit|1em|100%|0\b)/.test(d.value)) add("fontSize", `styles.css:${d.line} ${d.value}`);
  }

  const colourRe = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
  body.split("\n").forEach((line, i) => {
    for (const m of line.matchAll(colourRe)) add("colour", `styles.css:${i + 1} ${m[0]}`);
  });

  for (const d of declarations("z-index")) {
    if (!/^(var\(--z-|calc\(var\(--z-|auto|-?[0-2]\b)/.test(d.value)) add("zIndex", `styles.css:${d.line} ${d.value}`);
  }

  for (const prop of ["transition", "transition-duration", "animation", "animation-duration", "animation-delay"]) {
    for (const d of declarations(prop)) {
      if (/infinite/.test(d.value)) continue; // live loops are judged by name, not duration
      const times = [...d.value.matchAll(/(?<![\w-])(\d*\.?\d+)(ms|s)\b/g)].map((m) => ms(m[1] + m[2]));
      if (times.some((t) => t > 300)) add("slowMotion", `styles.css:${d.line} ${prop}: ${d.value}`);
      const animated = d.value.split(",").map((seg) => seg.trim().split(/\s+/)[0]);
      if (prop === "transition" && animated.some((p) => /^(all|filter|box-shadow|width|height|top|left|right|bottom|margin.*|padding.*)$/.test(p))) {
        add("badProperty", `styles.css:${d.line} ${d.value}`);
      }
    }
  }

  for (const d of declarations("box-shadow")) {
    if (!/^(none|inset|var\()/.test(d.value)) add("dropShadow", `styles.css:${d.line} ${d.value}`);
  }
  for (const d of declarations("text-shadow")) {
    if (d.value !== "none") add("textShadow", `styles.css:${d.line} ${d.value}`);
  }

  for (const file of tsxFiles) {
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    for (const m of text.matchAll(/style=\{\{([^}]*)\}\}/g)) {
      const keys = [...m[1].matchAll(/(["']?)([-\w]+)\1\s*:/g)].map((k) => k[2]);
      // A style that only sets custom properties is data handed to CSS: fine.
      if (keys.length && keys.every((k) => k.startsWith("--"))) continue;
      add("inlineStyle", `${rel}:${text.slice(0, m.index).split("\n").length}`);
    }
  }

  // Pictographs, minus arrows (U+2190–21FF) and technical marks such as ⌘ (U+2300–23FF),
  // which are keyboard affordances, not emoji.
  const emojiRe = /\p{Extended_Pictographic}/gu;
  const allowed = (ch) => /[\u00a9\u00ae\u2122\u2190-\u21ff\u2300-\u23ff]/.test(ch);
  for (const file of sourceFiles) {
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    text.split("\n").forEach((line, i) => {
      for (const m of line.matchAll(emojiRe)) if (!allowed(m[0])) add("emoji", `${rel}:${i + 1} ${m[0]}`);
    });
  }

  for (const d of declarations("grid-template-columns")) {
    const tracks = d.value.replace(/minmax\([^)]*\)|repeat\(\s*\d+\s*,\s*minmax\([^)]*\)\s*\)/g, "M");
    const multi = /\s/.test(tracks.trim()) || /repeat\(\s*\d+/.test(tracks);
    if (multi && /(^|[\s(,])\d*\.?\d+fr\b/.test(tracks)) add("looseGrid", `styles.css:${d.line} ${d.value}`);
  }

  return found;
}

test("design-token ratchet: no slop count may grow", () => {
  const found = measure();
  const failures = [];
  const lower = [];
  for (const [key, baseline] of Object.entries(BASELINE)) {
    const count = found[key]?.length ?? 0;
    if (count > baseline) {
      failures.push(`${key}: ${count} (baseline ${baseline}). New offenders are among:\n    ` +
        found[key].slice(-Math.min(8, count - baseline + 3)).join("\n    "));
    } else if (count < baseline) {
      lower.push(`${key}: ${count} < ${baseline}`);
    }
  }
  if (lower.length) console.log(`design-tokens: lower these baselines in test/design-tokens.test.mjs → ${lower.join("; ")}`);
  assert.equal(failures.length, 0,
    "A design-token count grew. Use the tokens in src/styles.css :root instead of a literal.\n  " + failures.join("\n  "));
});

// A transition list edited by hand (or by script) can leave a fragment such as
// ", 1, 0.3, 1)" behind; the browser then drops the whole declaration silently.
test("every transition list parses: each top-level segment names a property", () => {
  const bad = [];
  for (const d of declarations("transition")) {
    let depth = 0;
    const segs = [""];
    for (const ch of d.value) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && depth === 0) segs.push("");
      else segs[segs.length - 1] += ch;
    }
    for (const seg of segs) {
      if (depth !== 0 || !/^\s*(none|all|[a-z-]+)\b/.test(seg) || /^\s*\d/.test(seg)) bad.push(`styles.css:${d.line} "${seg.trim()}"`);
    }
  }
  assert.deepEqual(bad, [], "malformed transition segment(s):\n  " + bad.join("\n  "));
});
