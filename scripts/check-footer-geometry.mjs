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

async function geometry(footer) {
  return footer.evaluate((f) => {
    const bounds = (selector) => f.querySelector(selector).getBoundingClientRect();
    const nav = bounds(".site-footer-nav");
    const safeArea = document.createElement("div");
    safeArea.style.cssText = "position:absolute;visibility:hidden;padding-bottom:env(safe-area-inset-bottom, 0px)";
    f.append(safeArea);
    const safeBottom = Number.parseFloat(getComputedStyle(safeArea).paddingBottom);
    safeArea.remove();
    const citation = bounds(".site-footer-citation");
    const viewportPadding = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return {
      navInset: Math.round(nav.top - f.getBoundingClientRect().top),
      navHeight: Math.round(nav.height),
      footerHeight: Math.round(f.getBoundingClientRect().height),
      tail: Math.round(document.documentElement.scrollHeight - citation.bottom - scrollY),
      tailBudget: viewportPadding + safeBottom + 1,
      shortGroupDelta: Math.abs(bounds('nav a[href$="/data"]').top - bounds('nav a[href$="/methodology"]').top),
      danglingSeparator: [...f.querySelectorAll("nav a")].some((a) =>
        /[·•]/u.test(getComputedStyle(a, "::after").content)),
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
    for (const [route, width, height] of [
      ["/about-slic", 390, 844],
      ...(locale === "en" ? [["/side-by-side", 1280, 800], ["/", 1440, 900]] : []),
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(base + route, { waitUntil: "domcontentloaded" });
      const footer = page.locator(".site-footer");
      await footer.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const actual = await geometry(footer);
      if (proof) await footer.screenshot({ path: join(proof, `footer-${locale}-${width}.png`) });
      assert.ok(actual.navInset <= 17, `${route} ${locale} @${width}: navigation must lead the footer; ${JSON.stringify(actual)}`);
      assert.ok(actual.tail <= actual.tailBudget, `${route} ${locale} @${width}: blank tail after citation is ${actual.tail}px`);
      assert.equal(actual.danglingSeparator, false, "no trailing link separator");
      if (locale === "en" && width === 390) {
        assert.ok(actual.shortGroupDelta <= 1, "Methodology and Data should share a row when they fit");
        assert.ok(actual.navHeight <= 300, "phone sitemap should be scannable without a full screen of controls");
      }
      console.log(route, locale, width, actual);

      const protocol = footer.locator(".site-footer-endnotes");
      assert.equal(await protocol.locator("article:visible").count(), 0);
      await protocol.locator("summary").press("Enter");
      assert.equal(await protocol.locator("article:visible").count(), 3, "all publication notes are available");
      assert.equal(await protocol.locator(".site-footer-brief-list li:visible").count(), 3, "all transparency notes are available");
      await protocol.locator("summary").press("Enter");
      assert.equal(await protocol.locator("article:visible").count(), 0);
      if (width === 390) {
        await page.setViewportSize({ width: 320, height: 844 });
        await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
        await protocol.locator("summary").press("Enter");
        const unwound = await footer.evaluate((f) => {
          const range = document.createRange();
          const bounds = f.getBoundingClientRect();
          const clipped = [...f.querySelectorAll("p, li, nav a, summary")].flatMap((el) => {
            range.selectNodeContents(el);
            return [...range.getClientRects()].some((r) =>
              r.left < bounds.left - 1 || r.right > bounds.right + 1) ? [el.textContent.slice(0, 64)] : [];
          });
          const links = [...f.querySelectorAll("nav a, summary")];
          const row = [...f.querySelectorAll(".partner-logo")].map(el => el.getBoundingClientRect());
          const linksFit = links.every((el) => el.scrollWidth <= el.clientWidth + 1 &&
            el.getBoundingClientRect().right <= bounds.right + 1);
          const logosFit = row.length > 0 && row.every((r) => r.width > 0 && r.right <= innerWidth &&
            Math.abs((r.top + r.bottom) / 2 - (row[0].top + row[0].bottom) / 2) < 1);
          return { clipped, linksFit, logosFit };
        });
        assert.deepEqual(unwound, { clipped: [], linksFit: true, logosFit: true },
          `${locale}: navigation, open disclosure, citation and supporters must fit 320px at 200% text`);
        if (proof) await footer.screenshot({ path: join(proof, `footer-${locale}-320-large.png`) });
      }
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await server?.close();
}
