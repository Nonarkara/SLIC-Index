import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, webkit } from "playwright-core";
import { preview } from "vite";

const arg = (key) => process.argv.includes(key) ? process.argv[process.argv.indexOf(key) + 1] : null;
const proof = arg("--proof");
const url = arg("--url");
const server = url ? null : await preview({ preview: { host: "127.0.0.1", port: 0 } });
const base = url ?? `http://127.0.0.1:${server.httpServer.address().port}`;
let browser;

async function load(page, query = "") {
  await page.goto(base + "/side-by-side" + query, { waitUntil: "domcontentloaded" });
  await page.locator(".sbs-basket").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

function resultGeometry(page) {
  return page.evaluate(() => {
    const bounds = (selector) => document.querySelector(selector).getBoundingClientRect();
    const name = bounds(".sbs-city-name-btn");
    const score = bounds(".sbs-slic-number");
    return {
      visible: name.top >= document.querySelector(".mh").getBoundingClientRect().bottom &&
        score.bottom <= innerHeight && name.left >= 0 && name.right <= innerWidth,
      scoreBottom: Math.round(score.bottom),
      basketHeight: Math.round(bounds(".sbs-basket").height),
    };
  });
}

try {
  browser = await (process.argv.includes("--webkit") ? webkit : chromium).launch();
  if (proof) await mkdir(proof, { recursive: true });
  for (const locale of ["en", "th", "zh", "ko", "ja"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", extraHTTPHeaders: { DNT: "1", "Sec-GPC": "1" } });
    await page.route(/\/api\/traffic|cloudflareinsights/, (route) => route.abort());
    await page.addInitScript((loc) => localStorage.setItem("slic-locale", loc), locale);
    await load(page);
    const result = await resultGeometry(page);
    if (proof) await page.screenshot({ path: join(proof, `basket-${locale}-390.png`) });
    assert.ok(result.visible, `${locale} at 390×844: first city and score must be in view; ${JSON.stringify(result)}`);
    assert.equal(await page.locator(".sbs-chip-remove").count(), 5);
    assert.equal(await page.locator(".sbs-preset-list button:visible").count(), 0, "presets consume no rows until requested");
    console.log(locale, result);

    if (proof) {
      for (const [width, height] of [[1280, 800], [1440, 900]]) {
        if (locale !== "en") continue;
        await page.setViewportSize({ width, height });
        await page.screenshot({ path: join(proof, `basket-${locale}-${width}.png`) });
      }
    }
    await page.setViewportSize({ width: 320, height: 844 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const remove = page.locator(".sbs-chip-remove").last();
    assert.equal(await page.locator(".sbs-basket").evaluate((el) =>
      [...el.querySelectorAll(".sbs-chip, .sbs-chip-name")].every((item) =>
        item.scrollWidth <= item.clientWidth + 1 && item.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1)), true, `${locale}: selection must reflow at 200%`);
    const box = await remove.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44, "phone remove target must stay at least 44×44");
    if (proof) await page.screenshot({ path: join(proof, `basket-${locale}-320-large.png`), fullPage: true });
    await remove.press("Enter");
    assert.equal(await page.locator(".sbs-chip-remove").count(), 4);
    assert.equal(await page.locator(".sbs-chip-remove:focus").count(), 1, "remove transfers focus to a remaining city");
    await page.locator(".sbs-chip-add").press("Enter");
    await page.locator(".sbs-search:focus").waitFor();
    if (proof && locale === "en") await page.screenshot({ path: join(proof, "basket-picker-en-320-large.png") });
    await page.locator(".sbs-search").press("Escape");
    await page.locator(".sbs-chip-add:focus").waitFor();
    await page.locator(".sbs-preset-clear").press("Enter");
    await page.locator(".sbs-empty").waitFor();
    assert.equal(new URL(page.url()).searchParams.get("cities"), "");
    await page.locator(".sbs-presets summary").press("Enter");
    await page.locator(".sbs-preset-list button").first().press("Enter");
    assert.equal(await page.locator(".sbs-chip-remove").count(), 5);
    assert.equal(await page.locator(".sbs-presets[open]").count(), 0);
    await page.locator(".sbs-presets summary:focus").waitFor();
    assert.ok(new URL(page.url()).searchParams.get("cities")?.includes("us-raleigh"));
    await page.close();
  }
} finally {
  await browser?.close();
  await server?.close();
}
