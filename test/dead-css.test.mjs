// A selector that names a class no source file mentions is dead weight and a lie about the UI.
// State classes (is-/has-) and dynamically built prefixes (tier-, reveal-) are treated as live.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

test("every rule in styles.css can match something", () => {
  let src = read("index.html");
  for (const f of fs.readdirSync(path.join(ROOT, "src"), { recursive: true })) {
    if (/\.(tsx?|jsx?|json)$/.test(f) && f !== "styles.css") src += read(path.join("src", f)) + "\n";
  }
  for (const f of fs.readdirSync(path.join(ROOT, "public"))) if (/\.(html|js)$/.test(f)) src += read(path.join("public", f));
  const used = (c) => {
    if (/^(is|has|in|no)-/.test(c) || src.includes(c)) return true;
    const i = c.lastIndexOf("-");
    if (i > 3 && src.includes(c.slice(0, i + 1))) return true;
    const j = c.indexOf("--");
    return j > 0 && src.includes(c.slice(0, j) + "--");
  };
  const clsOf = (sel) => [...sel.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]);
  const dead = new Set();
  postcss.parse(read("src/styles.css")).walkRules((r) => {
    if (r.parent?.type === "atrule" && /keyframes/.test(r.parent.name)) return;
    for (const s of r.selectors) for (const c of clsOf(s)) if (!used(c)) dead.add(c);
  });
  assert.deepEqual([...dead], [], `dead classes in styles.css: ${[...dead].join(" ")}`);
});
