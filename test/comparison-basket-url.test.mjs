import assert from "node:assert/strict";
import test from "node:test";
import { readBasketSelection, writeBasketSelection } from "../src/comparisonBasketUrl.ts";

const ids = ["us-raleigh", "tw-taichung", "il-haifa", "th-bangkok", "ws-apia", "pg-port-moresby"];
const aliases = new Map(ids.flatMap(id => [[id, id], [id.slice(3), id]]));
const read = (search) => readBasketSelection(search, value => aliases.get(value.trim().toLowerCase()), ["th-bangkok"]);

test("an explicit basket preserves order, ignores unknowns, deduplicates aliases and caps at five", () => {
  assert.deepEqual(read("?cities=RALEIGH,tw-taichung,unknown,il-haifa,us-raleigh,bangkok,apia,pg-port-moresby"), ids.slice(0, 5));
});

test("legacy links restore both IDs and an explicit empty basket does not reset to defaults", () => {
  assert.deepEqual(read("?cityA=apia&cityB=il-haifa"), ["ws-apia", "il-haifa"]);
  assert.deepEqual(read("?cities=&cityA=apia"), []);
  assert.deepEqual(read("?cities=unrecognized"), []);
  assert.deepEqual(read(""), ["th-bangkok"]);
});

test("replaceable URLs retain the app base, unrelated parameters and hash", () => {
  const next = writeBasketSelection(
    "https://example.com/mirror/side-by-side?cityA=apia&cityB=haifa&ref=paper#basket",
    ["us-raleigh", "tw-taichung"],
  );
  assert.equal(next.pathname, "/mirror/side-by-side");
  assert.equal(next.searchParams.get("ref"), "paper");
  assert.equal(next.hash, "#basket");
  assert.equal(next.searchParams.has("cityA"), false);
  assert.equal(next.searchParams.has("cityB"), false);
  assert.deepEqual(read(next.search), ["us-raleigh", "tw-taichung"]);
  assert.deepEqual(read(writeBasketSelection(next.href, []).search), []);
});
