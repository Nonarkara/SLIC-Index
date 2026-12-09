// A browser that refuses storage must still render: detectLocale and
// saveLocale may not throw when localStorage does.
import test from "node:test";
import assert from "node:assert/strict";

test("locale survives a localStorage that throws", async () => {
  const deny = () => { throw new DOMException("denied", "SecurityError"); };
  globalThis.window = { localStorage: { getItem: deny, setItem: deny } };
  Object.defineProperty(globalThis, "navigator", { value: { language: "th-TH", languages: ["th-TH"] }, configurable: true });
  const { detectLocale, saveLocale } = await import("../src/locale.ts");
  assert.equal(detectLocale(), "th");
  assert.doesNotThrow(() => saveLocale("en"));
  delete globalThis.window;
});
