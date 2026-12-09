import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const headers = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
const csp = /Content-Security-Policy:\s*(.+)/.exec(headers)?.[1] ?? "";
const directive = (name) => new RegExp(`(?:^|;)\\s*${name}\\s+([^;]+)`).exec(csp)?.[1].trim() ?? "";

test("CSP names its hosts: no bare https: wildcard in img-src or connect-src", () => {
  for (const name of ["img-src", "connect-src", "script-src"]) {
    assert.ok(directive(name), `${name} must be declared`);
    assert.doesNotMatch(directive(name), /(^|\s)(https:|\*|http:)(\s|$)/, `${name} must list hosts, not a scheme wildcard`);
  }
});

test("CSP keeps its locks: no objects, no foreign framing, same-origin forms, no unsafe-eval", () => {
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /frame-ancestors 'self'/);
  assert.match(csp, /form-action 'self'/);
  assert.doesNotMatch(csp, /unsafe-eval/);
});

test("COOP is same-origin", () => {
  assert.match(headers, /Cross-Origin-Opener-Policy:\s*same-origin/);
});
