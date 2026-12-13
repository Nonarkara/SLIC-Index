#!/usr/bin/env node
/**
 * Shipability audit.
 *
 * Every other gate in this repo checks content, layout, colour or numbers.
 * None of them checks the thing a reader meets first: does the page arrive,
 * and is it a page? A site can pass all of them and still be unshippable —
 * the routes can 404 at the edge, the app can boot into a skeleton, a locale
 * can ship empty, the display face can arrive after the first paint.
 *
 * So this one runs the built site through the REAL edge worker
 * (public/_worker.js) with an asset binding that behaves the way Cloudflare's
 * does: a path with no file behind it answers 404, and the platform's own
 * SPA fallback is never assumed. That detail is the whole point. When the
 * fallback was left to the platform, a deployment answered 404 for every
 * client route — the entire site except the homepage was unreachable by
 * direct link — and every other gate stayed green, because they were all
 * serving the build through a dev server that has its own fallback.
 *
 * Usage:
 *   node scripts/check-shipability.mjs               # build + edge + browser
 *   node scripts/check-shipability.mjs --url https://slic.nonarkara.org
 *                                                   # audit a deployed site
 */

import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import worker from "../public/_worker.js";

const urlArg = process.argv.indexOf("--url");
const LIVE = urlArg !== -1 ? process.argv[process.argv.indexOf("--url") + 1] : null;
const EDGE_ONLY = process.argv.includes("--edge-only");


const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const DIST = path.join(ROOT, "dist");

const ROUTES = [
  "/",
  "/rankings",
  "/methodology",
  "/data",
  "/thailand",
  "/essay",
  "/ideas",
  "/compare",
  "/side-by-side",
  "/history",
  "/map",
  "/city/th-bangkok",
  "/about-slic",
  "/awards",
  "/traffic",
  "/exercise",
];

const WIDTHS = [1440, 390];

const LOCALES = [
  ["en", "en-GB"],
  ["th", "th-TH"],
  ["zh", "zh-CN"],
  ["ko", "ko-KR"],
  ["ja", "ja-JP"],
];

/** Console noise that is known, reported, and not a defect of this build. */
const KNOWN_CONSOLE = [
  { match: /googleusercontent|google\.com\/forms|sheets/i, why: "the visitor-tracking POST to Google Sheets answers 401 — a deployment setting on the Google account, not a build defect" },
  { match: /ipapi\.co/i, why: "the optional geo lookup is rate-limited and fails CORS — the UI degrades to Unknown" },
  { match: /cloudflareinsights\.com\/cdn-cgi\/rum/i, why: "the Cloudflare Web Analytics beacon only answers on a Cloudflare-proxied origin; it always fails CORS against a local audit server" },
];

// The traffic counter lives in a D1 database, which only exists on the
// Cloudflare project. Off Cloudflare the endpoint answers 503 by design, and
// the page degrades to "—". Against a live URL the endpoint must answer, so
// this exemption is local-only.
if (!LIVE) {
  KNOWN_CONSOLE.push({
    match: /503 \(Service Unavailable\)|Failed to load resource/i,
    why: "the first-party traffic endpoint has no D1 binding outside Cloudflare — locally it answers 503 by design",
  });
}
const findings = [];
const add = (severity, title, detail) => findings.push({ severity, title, detail });

/* ── the edge ───────────────────────────────────────────────────────────── */

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".mp3": "audio/mpeg",
};

/**
 * An asset binding that behaves like the platform's: the file if it is there,
 * 404 if it is not, and no SPA fallback of its own. The worker is what has
 * to serve a client route, and this is what proves it.
 */
function makeAssets(dir) {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      let rel = decodeURIComponent(url.pathname);
      if (rel.endsWith("/")) rel += "index.html";
      const file = path.join(dir, rel);
      if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
      }
      const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
      const body = fs.readFileSync(file);
      const headers = { "content-type": type };
      if (rel.startsWith("/assets/")) headers["cache-control"] = "public, max-age=31536000, immutable";
      return new Response(body, { status: 200, headers });
    },
  };
}

async function serveEdge(dir, port) {
  const env = { ASSETS: makeAssets(dir) };
  const server = http.createServer(async (req, res) => {
    try {
      const response = await worker.fetch(
        new Request(new URL(req.url, "http://localhost"), { method: req.method, headers: req.headers }),
        env,
        {},
      );
      const headers = Object.fromEntries(response.headers.entries());
      const type = headers["content-type"] ?? "";
      const compressible = /text\/|json|javascript|xml|svg/.test(type);
      const accepts = String(req.headers["accept-encoding"] ?? "").includes("gzip");
      let body = Buffer.from(await response.arrayBuffer());
      if (compressible && accepts && body.length > 512) {
        body = zlib.gzipSync(body, { level: 6 });
        headers["content-encoding"] = "gzip";
        headers["content-length"] = String(body.length);
      }
      res.writeHead(response.status, headers);
      res.end(body);
    } catch (error) {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end(String(error));
    }
  });
  await new Promise((resolve) => server.listen(port, resolve));
  return server;
}

/* ── the edge checks ────────────────────────────────────────────────────── */

async function auditEdge(base) {
  // The reference shell: the build's own index.html locally, and — when the
  // audit runs against a deployed site — the site's own index.html. A live
  // audit asks "does every route serve this site?", so the site is the
  // reference, not whatever happens to be on this machine.
  let shell = fs.readFileSync(path.join(DIST, "index.html"));
  if (LIVE) {
    const index = await fetch(base + "/index.html");
    if (index.status === 200) {
      const raw = Buffer.from(await index.arrayBuffer());
      shell = raw.length > 2 && raw[0] === 0x1f && raw[1] === 0x8b ? zlib.gunzipSync(raw) : raw;
    }
  }
  for (const route of ROUTES) {
    const r = await fetch(base + route, { redirect: "manual" });
    const raw = Buffer.from(await r.arrayBuffer());
    // A live server answers gzip; the shell on disk is the plain bytes. The
    // comparison has to be between the same thing. The fetch client may have
    // decompressed it already, so the bytes decide, not the header.
    const gzipped = raw.length > 2 && raw[0] === 0x1f && raw[1] === 0x8b;
    const body = gzipped ? zlib.gunzipSync(raw) : raw;
    if (r.status !== 200) {
      add("blocker", `${route} answers ${r.status} at the edge`, "A published route must be served. A direct link to it is a link a reader can send.");
      continue;
    }
    if (!(r.headers.get("content-type") ?? "").includes("text/html")) {
      add("blocker", `${route} is served as ${r.headers.get("content-type")}`, "A client route must be served as HTML.");
    }
    if (!body.equals(shell)) {
      add("blocker", `${route} is not the application shell`, "The bytes served for a route are not the bytes of index.html.");
    }
    if ((r.headers.get("cache-control") ?? "") !== "no-cache") {
      add("warn", `${route} is cached as ${r.headers.get("cache-control")}`, "The shell must not be cached, or a reader keeps an old bundle.");
    }
  }

  // A file that does not exist is still a 404. The shell is the answer to a
  // route, not a blanket over the origin.
  for (const missing of ["/assets/missing.js", "/og-missing.png", "/downloads/missing.pdf", "/sitemap-missing.xml"]) {
    const r = await fetch(base + missing);
    if (r.status !== 404) add("blocker", `${missing} answers ${r.status}`, "A missing file must 404; serving the shell for a missing asset turns a broken link into a page that lies.");
  }

  // The edge boundaries still hold.
  const boundaries = [
    ["/.env", 404],
    ["/%2eenv", 404],
    ["/_worker.js", 404],
    ["/traffic-api.js", 404],
    ["/request-policy.js", 404],
    ["/%00", 400],
    ["/api", 404],
    // The traffic counter lives in a D1 database. On Cloudflare it answers;
    // anywhere else there is no binding, and the endpoint answers 503 by
    // design rather than pretending to have data.
    ["/api/traffic", LIVE ? 200 : 503],
  ];
  for (const [path, expected] of boundaries) {
    const r = await fetch(base + path);
    if (r.status !== expected) add("blocker", `${path} answers ${r.status}, expected ${expected}`, "The edge boundary moved.");
  }

  const post = await fetch(base + "/", { method: "POST" });
  if (post.status !== 405) add("blocker", `POST / answers ${post.status}`, "Only GET and HEAD are allowed.");
}

/**
 * The sitemap is the one file a crawler reads to learn what a site has. A
 * published route that is not in it is a page the site is not offering, and
 * the 163 city scorecards are the pages a reader actually searches for.
 */
function auditSitemap() {
  const file = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(file)) {
    add("blocker", "there is no sitemap", "A crawler cannot learn what the site has without one.");
    return;
  }
  const xml = fs.readFileSync(file, "utf8");
  const missing = ROUTES.filter((route) => route !== "/" && !xml.includes(`slic.nonarkara.org${route}`));
  if (missing.length) {
    add("blocker", `${missing.length} published route(s) are not in the sitemap`, missing.join(", "));
  }
  const cityPages = (xml.match(/\/city\/[^<]+<\/loc>/g) ?? []).length;
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/publishedRankingData.json"), "utf8"));
  const cities = Array.isArray(data) ? data.length : data.cities.length;
  if (cityPages < cities) {
    add("warn", `the sitemap lists ${cityPages} city pages of ${cities}`, "The city scorecards are the pages a reader searches for.");
  }
}

/* ── the browser checks ─────────────────────────────────────────────────── */

const PROBE = async () => {
  const doc = document.documentElement;
  const images = [...document.images];
  const entries = performance.getEntriesByType("resource");
  const nav = performance.getEntriesByType("navigation")[0];
  const bytes = entries.reduce((sum, e) => sum + (e.transferSize || e.encodedBodySize || 0), 0) + (nav?.transferSize || 0);
  // LCP is not in the performance timeline: it is only reported to an
  // observer, and only for the buffered entries if the observer asks.
  const lcp = await new Promise((resolve) => {
    let value = 0;
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) value = entry.startTime;
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
      setTimeout(() => { observer.disconnect(); resolve(value); }, 400);
    } catch {
      resolve(0);
    }
  });
  return {
    h1s: [...document.querySelectorAll("h1")].map((h) => (h.textContent || "").trim()),
    title: document.title,
    lang: doc.getAttribute("lang") || "",
    bodyText: (document.body.innerText || "").replace(/\s+/g, " ").trim().length,
    skeletons: document.querySelectorAll(".route-loading-skeleton").length,
    masthead: document.querySelectorAll(".site-masthead, header").length,
    brokenImages: images.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
    imagesWithoutAlt: images.filter((i) => !i.hasAttribute("alt")).length,
    overflow: Math.max(doc.scrollWidth, document.body.scrollWidth) > doc.clientWidth + 1,
    scrollWidth: doc.scrollWidth,
    clientWidth: doc.clientWidth,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
    description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
    bytes,
    heaviest: entries
      .filter((e) => (e.transferSize || e.encodedBodySize || 0) > 0)
      .sort((a, b) => (b.transferSize || b.encodedBodySize || 0) - (a.transferSize || a.encodedBodySize || 0))
      .slice(0, 3)
      .map((e) => `${e.name.split("/").pop()} ${Math.round((e.transferSize || e.encodedBodySize || 0) / 1024)}kB`),
    requests: entries.length + 1,
    lcp: Math.round(lcp),
    domContentLoaded: Math.round(nav?.domContentLoadedEventEnd || 0),
  };
};

async function auditBrowser(base) {
  const browser = await launchBrowser();
  try {
    await auditWorkbench(browser, base);
    await auditWatchlist(browser, base);
    await auditCityMap(browser, base);
    await auditBasketLinks(browser, base);
    await auditThailandComparison(browser, base);
    await auditRoutes(browser, base);
    await auditLocales(browser, base);
    await auditNavigation(browser, base);
    await auditLinks(browser, base);
  } finally {
    await browser.close().catch(() => {});
  }
}

async function auditCityMap(browser, base) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "en-GB",
    extraHTTPHeaders: { DNT: "1", "Sec-GPC": "1" },
  });
  try {
    const page = await context.newPage();
    await page.goto(base + "/map", { waitUntil: "domcontentloaded" });
    const svg = page.locator(".map-svg");
    const search = page.getByRole("searchbox", { name: "Find a city" });
    const marker = svg.locator('a[href$="/city/il-haifa"] .map-city-marker');
    await marker.waitFor();
    const map = await svg.boundingBox();
    const finder = await search.boundingBox();
    if (map.y > 200 || finder.y + finder.height > 630 || finder.height < 44) {
      add("blocker", "Phone map buries the city finder", JSON.stringify({ map, finder }));
    }

    // An offset from the two tiny circles is a real touch, not locator.click().
    const haifa = await marker.boundingBox();
    const result = id => page.locator(`.map-city-results a[href$="/city/${id}"]`);
    await page.touchscreen.tap(haifa.x + haifa.width / 2 - 10, haifa.y + haifa.height / 2);
    if (!await result("il-haifa").isVisible() || !await result("il-tel-aviv").isVisible() ||
        !page.url().endsWith("/map")) {
      add("blocker", "An imprecise map tap did not offer both overlapping cities", page.url());
      return;
    }
    const haifaChoice = result("il-haifa");
    if (!(await haifaChoice.textContent()).includes("Watchlist · Grade A") ||
        (await haifaChoice.boundingBox()).height < 44) {
      add("blocker", "Map touch result lost its grade or tap target", await haifaChoice.textContent());
    }

    await page.touchscreen.tap(map.x + 2, map.y + map.height / 2);
    if (!(await page.locator(".map-result-status").textContent()).includes("No cities") ||
        await page.locator(".map-city-results").count()) {
      add("blocker", "An empty map tap showed a city or retained an old result", page.url());
    }
    await page.touchscreen.tap(haifa.x + haifa.width / 2 - 10, haifa.y + haifa.height / 2);
    await haifaChoice.tap();
    await page.waitForURL("**/city/il-haifa");

    await page.goto(base + "/map", { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Skip map pins and find a city" }).press("Enter");
    if (!(await search.evaluate(input => input === document.activeElement))) {
      add("blocker", "Keyboard users cannot skip the map pins to the city finder", page.url());
    }
    await search.fill("TAICHUNG");
    await search.press("Tab");
    const taichung = result("tw-taichung");
    if (!(await taichung.evaluate(link => link === document.activeElement)) ||
        (await taichung.textContent()).includes("Taiwan")) {
      add("blocker", "Map lookup lost keyboard access or disclosed a withheld label", await taichung.textContent());
    }
    await page.keyboard.press("Enter");
    await page.waitForURL("**/city/tw-taichung");

    for (const [width, height] of [[1024, 768], [1049, 768], [1280, 800], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(base + "/map", { waitUntil: "domcontentloaded" });
      const input = await search.boundingBox();
      if (input.y + input.height > height + 1) {
        add("blocker", `City finder is below the fold at ${width}×${height}`, JSON.stringify(input));
      }
      if (width >= 1280) continue;
      const hit = await marker.boundingBox();
      await page.touchscreen.tap(hit.x + hit.width / 2, hit.y + hit.height / 2);
      const first = await page.locator(".map-city-results a").first().boundingBox();
      if (!first || first.y < 0 || first.y + first.height > height + 1) {
        add("blocker", `A map tap leaves the first choice below the fold at ${width}×${height}`, JSON.stringify(first));
      }
    }

    for (const [width, locale] of [[390, "en"], [390, "th"], [320, "en"]]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(value => localStorage.setItem("slic-locale", value), locale);
      await page.goto(base + "/map", { waitUntil: "domcontentloaded" });
      await page.locator(".map-title").waitFor();
      const clipped = await page.evaluate(async () => {
        document.documentElement.style.fontSize = "200%";
        await document.fonts.ready;
        const problems = [".mh-search-btn", ".locale-select", ".mh-burger"].filter(selector => {
          const box = document.querySelector(selector).getBoundingClientRect();
          return box.width < 44 || box.height < 44 || box.left < 0 || box.right > innerWidth;
        });
        const watchlist = document.querySelector(".map-legend-watchlist");
        const range = document.createRange();
        range.selectNodeContents(watchlist);
        const legend = watchlist.parentElement.getBoundingClientRect();
        if ([...range.getClientRects()].some(box => box.right > legend.right + 1 || box.left < legend.left - 1)) {
          problems.push("clipped Watchlist key");
        }
        const skip = document.querySelector(".skip-link:not(.map-skip)");
        if (skip.getBoundingClientRect().bottom > 0 && getComputedStyle(skip).clipPath === "none") {
          problems.push("unfocused skip link visible");
        }
        return problems;
      });
      if (clipped.length) add("blocker", `Map route breaks enlarged text (${width}, ${locale})`, clipped.join(", "));
    }
  } finally {
    await context.close();
  }
}

async function auditBasketLinks(browser, base) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: "en-GB",
    extraHTTPHeaders: { DNT: "1", "Sec-GPC": "1" },
  });
  try {
    const page = await context.newPage();
    const ids = (tab) => tab.locator(".sbs-city-name-btn").evaluateAll(links => links.map(link => link.dataset.cityId));
    async function check(tab, expected, phase) {
      const joined = expected.join(",");
      const address = new URL(tab.url());
      if ((await ids(tab)).join(",") !== joined || address.searchParams.get("cities") !== joined) {
        add("blocker", `Comparison basket does not match its URL ${phase}`, `Expected ${joined}; got ${address.search}.`);
      }
    }

    await page.goto(base + "/side-by-side?cityA=taichung&cityB=il-haifa", { waitUntil: "domcontentloaded" });
    await page.locator(".sbs-city-name-btn").first().waitFor();
    if ((await ids(page)).join(",") !== "tw-taichung,il-haifa") {
      add("blocker", "Legacy comparison link did not restore its cities", page.url());
    }
    const historyLength = await page.evaluate(() => history.length);
    await page.getByRole("button", { name: "Remove Haifa" }).click();
    await page.getByRole("button", { name: "Add city to comparison" }).click();
    await page.locator(".sbs-search").fill("raleigh");
    await page.locator(".sbs-picker-item").filter({ hasText: "Raleigh" }).click();
    const expected = ["tw-taichung", "us-raleigh"];
    await check(page, expected, "after editing");
    if (await page.evaluate(() => history.length) !== historyLength) {
      add("blocker", "Basket edits create unwanted Back steps", "Edits must replace the current entry.");
    }
    await page.locator('.sbs-city-name-btn[data-city-id="us-raleigh"]').press("Enter");
    await page.waitForURL("**/city/us-raleigh");
    await page.goBack();
    await page.locator(".sbs-city-name-btn").first().waitFor();
    const waitForVisibleFocus = () => page.waitForFunction(() => {
      const link = document.activeElement;
      const grid = link?.closest(".sbs-grid");
      if (!grid || link.getAttribute("data-city-id") !== "us-raleigh") return false;
      const target = link.getBoundingClientRect();
      const track = grid.getBoundingClientRect();
      return target.left >= track.left - 1 && target.right <= track.right + 1 &&
        target.top >= 0 && target.bottom <= window.innerHeight;
    });
    await waitForVisibleFocus();
    await check(page, expected, "after returning from a scorecard");
    await page.goForward();
    await page.waitForURL("**/city/us-raleigh");
    await page.goBack();
    await waitForVisibleFocus();
    await check(page, expected, "after repeated Back and Forward");
    await page.reload();
    await page.locator(".sbs-city-name-btn").first().waitFor();
    await check(page, expected, "after reload");

    const fresh = await context.newPage();
    await fresh.goto(page.url(), { waitUntil: "domcontentloaded" });
    await fresh.locator(".sbs-city-name-btn").first().waitFor();
    await check(fresh, expected, "in a fresh tab");
    const measureEnlarged = (tab) => tab.evaluate(() => {
      const root = document.documentElement;
      const original = root.style.fontSize;
      root.style.fontSize = "200%";
      const cards = [...document.querySelectorAll(".sbs-column")];
      const overflowing = cards.filter(card => card.scrollWidth > card.clientWidth + 1).length;
      const splitAmounts = [...document.querySelectorAll(".sbs-context-amount")].filter(amount => {
        const range = document.createRange();
        range.selectNodeContents(amount);
        const row = amount.closest(".sbs-context-item").getBoundingClientRect();
        const rects = Array.from(range.getClientRects());
        return new Set(rects.map(rect => Math.round(rect.top))).size !== 1 ||
          rects.some(rect => rect.left < row.left - 1 || rect.right > row.right + 1);
      }).length;
      root.style.fontSize = original;
      return { overflowing, splitAmounts };
    });
    async function checkEnlarged(tab, label) {
      const { overflowing, splitAmounts } = await measureEnlarged(tab);
      if (overflowing || splitAmounts) {
        add("blocker", `Comparison card breaks enlarged text (${label})`, `At 200%: ${overflowing} overflowing cards, ${splitAmounts} broken or clipped amounts.`);
      }
    }
    await checkEnlarged(fresh, "English");
    await fresh.getByRole("button", { name: "Clear basket" }).click();
    await fresh.reload();
    await fresh.locator(".sbs-empty").waitFor();
    await check(fresh, [], "after clearing and reloading");
    await fresh.locator(".sbs-presets summary").click();
    await fresh.getByRole("button", { name: "Alpha Leaders" }).click();
    await check(fresh, ["ca-montreal", "us-raleigh", "nl-eindhoven", "dk-copenhagen", "tw-kaohsiung"], "after applying a preset");

    const defaults = await context.newPage();
    await defaults.goto(base + "/side-by-side", { waitUntil: "domcontentloaded" });
    await defaults.locator(".sbs-city-name-btn").first().waitFor();
    const initial = await ids(defaults);
    await defaults.getByRole("button", { name: "Remove Bangkok" }).click();
    await defaults.locator('footer a[href$="/side-by-side"]').first().click();
    await defaults.waitForURL(url => !url.search);
    await defaults.getByRole("button", { name: "Remove Bangkok" }).waitFor();
    if ((await ids(defaults)).join(",") !== initial.join(",")) {
      add("blocker", "Default basket link did not restore the default cities", defaults.url());
    }
    await defaults.goBack();
    await defaults.locator(".sbs-city-name-btn").first().waitFor();
    await check(defaults, initial.filter(id => id !== "th-bangkok"), "after Back from the default basket");
    const japanese = await context.newPage();
    await japanese.addInitScript(() => localStorage.setItem("slic-locale", "ja"));
    await japanese.goto(base + "/side-by-side?cities=it-milan,tw-taichung,us-raleigh", { waitUntil: "domcontentloaded" });
    await japanese.locator(".sbs-context-amount").first().waitFor();
    await checkEnlarged(japanese, "Japanese, including the longest amount");
  } finally {
    await context.close();
  }
}

async function auditWatchlist(browser, base) {
  const { cities } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/publishedRankingData.json"), "utf8"));
  const watchlist = cities.filter(city => city.rankingStatus === "Watchlist");
  const control = cities.find(city => city.cityId === "us-raleigh");
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: "en-GB",
    extraHTTPHeaders: { DNT: "1", "Sec-GPC": "1" },
  });
  try {
    const page = await context.newPage();
    for (const city of [...watchlist, control]) {
      const { cityId, coverageGrade } = city;
      const ranked = city.rankingStatus === "Ranked";
      const grade = ["A", "B", "C"].includes(coverageGrade) ? ` · Grade ${coverageGrade}` : "";
      const status = (ranked ? `#${city.rank} · SLIC ${city.slicScore.toFixed(1)}` : "Watchlist") + grade;
      await page.goto(`${base}/map?city=${cityId}`, { waitUntil: "domcontentloaded" });
      const marker = page.locator(`.map-dots a[href$="/city/${cityId}"]`);
      await marker.waitFor({ state: "attached" });
      if (!(await marker.getAttribute("aria-label"))?.endsWith(status)) {
        add("blocker", `Map gives the wrong status or grade for ${cityId}`, await marker.getAttribute("aria-label"));
      }
      if (cityId === "tw-taichung" &&
          ((await marker.getAttribute("aria-label"))?.includes("Taiwan") ||
           (await page.locator(".map-focus-banner").textContent()).includes("Taiwan"))) {
        add("blocker", "Map leaks a withheld country label", cityId);
      }

      await page.locator(".map-focus-banner a").click();
      await page.waitForURL(`**/city/${cityId}`);
      const hero = page.locator(".scorecard-hero");
      await hero.waitFor();
      const bridge = await hero.locator(".scorecard-tier-bridge-body").innerText();
      if (!ranked && (
        (await hero.locator(".scorecard-score-context").textContent()) !== "Exploratory score" ||
        !bridge.includes("no public rank or tier slot")
      )) add("blocker", `Scorecard presents an official standing for ${cityId}`, bridge);
      if (!ranked) {
        const traceNote = await page.locator(".scorecard-equation-note").textContent();
        const overview = page.locator(".scorecard-spec-item").filter({ has: page.getByText("Data coverage", { exact: true }) });
        const percentage = `${Math.round(city.overallWeightedCoverage * 100)}%`;
        const expected = grade ? `${coverageGrade} — ${percentage}` : percentage;
        if (!traceNote?.includes("Only pillars with a score") ||
            (await overview.locator("strong").textContent())?.trim() !== expected) {
          add("blocker", `Scorecard conflates evidence, grade or rank for ${cityId}`, traceNote);
        }
      }
      if (ranked && !(bridge.includes(`Pure rank #${city.rank}`) && bridge.includes(`Alpha slot ${city.tierSlot}`))) {
        add("blocker", `Scorecard conflates rank and tier slot for ${cityId}`, bridge);
      }
      if (city.capabilityScore == null && (await page.locator(".scorecard-equation-term").allTextContents()).some(term => term.includes("Capability"))) {
        add("blocker", `Score trace gives a missing pillar a score for ${cityId}`, "Capability must not enter the equation.");
      }

      await hero.locator('a[href*="/side-by-side?cities="]').click();
      await page.waitForURL("**/side-by-side?cities=*");
      const card = page.locator(".sbs-column");
      await card.waitFor();
      const expectedStanding = ranked ? `#${city.rank} · ${city.tierLabel} slot ${city.tierSlot}` : "Watchlist";
      const standing = await card.locator(".sbs-city-tier").innerText();
      if (standing !== expectedStanding ||
          (await card.locator(".sbs-slic-number").innerText()) !== city.slicScore.toFixed(1) ||
          (await card.locator(".sbs-slic-label").innerText()) !== (ranked ? "SLIC" : "Exploratory score")) {
        add("blocker", `Basket displays the wrong standing or score for ${cityId}`, standing);
      }
      for (const key of ["pressure", "viability", "capability", "community", "creative"]) {
        const row = card.locator(`[data-pillar="${key}"]`);
        const score = city[`${key}Score`];
        if (score == null ? await row.locator('.sbs-pillar-bar > div').count() !== 0
          || !(await row.locator(".sbs-pillar-score").textContent()).includes("No pillar score")
          : await row.locator(".sbs-pillar-score").innerText() !== score.toFixed(1)) {
          add("blocker", `Basket changes the ${key} evidence for ${cityId}`, `Expected ${score ?? "no score"}.`);
        }
      }
    }
  } finally {
    await context.close();
  }
}

async function auditThailandComparison(browser, base) {
  const { cities } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/publishedRankingData.json"), "utf8"));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" });
  try {
    await page.goto(base + "/thailand", { waitUntil: "domcontentloaded" });
    await page.locator(".th-asean-table tbody tr").first().waitFor({ state: "attached" });
    for (const id of ["th-bangkok", "sg-singapore", "cn-shanghai"]) {
      const city = cities.find(entry => entry.cityId === id);
      const cells = await page.locator(".th-asean-table tbody tr")
        .filter({ hasText: city.displayName }).locator("td").allTextContents();
      if (cells[3] !== `#${city.rank}` || cells[4] !== city.slicScore.toFixed(1)) {
        add("blocker", `Thailand comparison differs from the publication for ${id}`, JSON.stringify(cells));
      }
    }
  } finally {
    await page.close();
  }
}

async function auditWorkbench(browser, base) {
  const { cities } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/publishedRankingData.json"), "utf8"));
  const ranked = cities.filter(city => city.rankingStatus === "Ranked");
  const expected = new Map(ranked.map(city => [city.cityId, [city.rank, city.slicScore.toFixed(1), (city.tierLabel ?? "Contenders").toUpperCase()]]));
  for (const [width, height] of [[390, 844], [1024, 768], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, locale: "en-GB" });
    try {
      const page = await context.newPage();
      await page.goto(base + "/rankings", { waitUntil: "domcontentloaded" });
      const presets = page.locator(".rankings-preset-btn");
      await presets.first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const first = await presets.first().boundingBox();
      const chart = await page.locator(".allocator-chart-frame").boundingBox();
      if (!first || !chart || first.y + first.height > height * 0.55 || chart.y > height * (width < 900 ? 0.8 : 0.55)) {
        add("blocker", `Rankings @${width} buries the workbench`, `First preset ends at ${Math.round((first?.y ?? 0) + (first?.height ?? 0))}px; chart starts at ${Math.round(chart?.y ?? 0)}px in ${height}px.`);
      }
      if (width !== 1440) continue;
      await page.locator(".rankings-count-toggle button").last().click();
      const readRows = () => page.locator(".rankings-city-row").evaluateAll(rows => rows.map(row => [
        new URL(row.href).pathname.split("/").pop(),
        Number(row.querySelector(".city-rank").textContent.slice(1)),
        row.querySelector(".city-row-score").textContent,
        row.parentElement.querySelector(".v3-tier-badge").textContent.trim().split(/\s+/).at(-1),
      ]));
      const checkRows = async (state) => {
        const rows = await readRows();
        const mismatches = rows.filter(([id, ...values]) => JSON.stringify(values) !== JSON.stringify(expected.get(id)));
        if (new Set(rows.map(([id]) => id)).size !== ranked.length || rows.length !== ranked.length || mismatches.length) {
          add("blocker", `Rankings ${state} differs from the publication`, `${rows.length}/${ranked.length} rows, ${mismatches.length} score, rank or tier mismatches. First: ${JSON.stringify(mismatches[0])}.`);
        }
      };
      await checkRows("at baseline");
      const publishedRows = JSON.stringify(await readRows());
      await presets.nth(1).click();
      if (await page.locator(".rankings-mode-badge.is-custom").count() !== 1 ||
          await page.locator(".ranking-integrity-banner").count() !== 0 ||
          JSON.stringify(await readRows()) === publishedRows) {
        add("blocker", "Rankings preset did not enter distinct profile-fit mode", "Custom rows must change without carrying the published ranking disclosure.");
      }
      await presets.first().click();
      await checkRows("after reset");
    } finally {
      await context.close();
    }
  }
}

/**
 * Chrome is killed or starved on a loaded machine, and a launch that dies
 * must not be read as "the site is broken" — nor must it abort the audit.
 * A dead browser is relaunched, and a measurement that could not be taken is
 * recorded as a failure of the measurement, not of the site.
 */
async function launchBrowser(attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await chromium.launch({ timeout: 120000 });
    } catch (error) {
      lastError = error;
      console.log(`  (browser launch attempt ${attempt} failed — ${String(error.message || error).split("\n")[0]})`);
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
  throw lastError;
}

async function auditRoutes(browser, base) {
  const weights = [];
  for (const width of WIDTHS) {
    for (const route of ROUTES) {
      const context = await browser.newContext({ viewport: { width, height: width > 700 ? 900 : 844 } });
      const page = await context.newPage();
      const errors = [];
      const consoleErrors = [];
      page.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
      page.on("console", (m) => {
        if (m.type() !== "error") return;
        const text = m.text();
        if (KNOWN_CONSOLE.some((k) => k.match.test(text))) return;
        consoleErrors.push(text.slice(0, 200));
      });

      try {
        await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 90000 });
        await page.waitForSelector("h1", { timeout: 60000 });
        await page.waitForFunction(() => document.querySelectorAll(".route-loading-skeleton").length === 0, { timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(600);
        const p = await page.evaluate(PROBE);

        if (p.h1s.length === 0) add("blocker", `${route} @${width} has no h1`, "The page did not render a heading.");
        else if (p.h1s.length > 1) add("warn", `${route} @${width} has ${p.h1s.length} h1 elements`, "More than one h1 makes the page's subject ambiguous.");
        else if (p.h1s[0].length < 4) add("blocker", `${route} @${width} rendered an empty heading`, "The route loaded a skeleton instead of its page.");
        if (p.skeletons > 0) add("blocker", `${route} @${width} is still a loading skeleton`, "A lazy chunk never resolved; the shipped page is blank.");
        if (p.bodyText < 200) add("blocker", `${route} @${width} rendered ${p.bodyText} characters`, "The page is effectively empty.");
        if (p.overflow) add("blocker", `${route} @${width} scrolls sideways (${p.scrollWidth} > ${p.clientWidth})`, "A reader on a phone has to scroll sideways to read.");
        if (p.brokenImages.length) add("blocker", `${route} @${width} has broken images`, p.brokenImages.join(", "));
        if (p.imagesWithoutAlt) add("warn", `${route} @${width} has ${p.imagesWithoutAlt} images without alt`, "A screen reader has nothing to say for them.");
        if (!p.title) add("blocker", `${route} @${width} has no title`, "The tab, the bookmark and the share card all need it.");
        if (!p.lang) add("warn", `${route} @${width} has no lang on <html>`, "Assistive technology has to guess the language.");
        if (!p.description) add("warn", `${route} @${width} has no meta description`, "A shared link gets no description.");
        if (!p.canonical) add("warn", `${route} @${width} has no canonical link`, "Search engines cannot tell which URL is the page.");
        if (errors.length) add("blocker", `${route} @${width} threw while loading`, errors.join(" | "));
        if (consoleErrors.length) add("warn", `${route} @${width} logged console errors`, consoleErrors.slice(0, 3).join(" | "));
        if (width === WIDTHS[0]) {
          weights.push({ route, bytes: p.bytes, requests: p.requests, lcp: p.lcp, dcl: p.domContentLoaded, heaviest: p.heaviest });
        }
      } catch (error) {
        add("blocker", `${route} @${width} did not load`, String(error.message || error).slice(0, 200));
      }
      await context.close();
    }
  }

  if (weights.length) {
    const sorted = [...weights].sort((a, b) => b.bytes - a.bytes);
    console.log(`\n  payload on the first load (${WIDTHS[0]}px, transferred bytes):`);
    for (const w of sorted) {
      console.log(
        `    ${w.route.padEnd(20)} ${(w.bytes / 1024).toFixed(0).padStart(5)}kB  ${String(w.requests).padStart(3)} requests  LCP ${String(w.lcp).padStart(5)}ms  DCL ${String(w.dcl).padStart(5)}ms`,
      );
    }
    const worst = sorted[0];
    if (worst.bytes > 1_500_000) {
      add(
        "warn",
        `${worst.route} pulls ${(worst.bytes / 1024).toFixed(0)}kB on the first load`,
        `The heaviest of it: ${worst.heaviest.join(", ")}. A reader on a train, on a phone, on a metered connection pays all of it before the page is useful. The bytes are the size of the pictures the page shows and the code the page runs — the fix is to serve what the page can display, not to serve more of it.`,
      );
    }
  }
}

async function auditLocales(browser, base) {
  const rankingsTerms = {
    en: ["published ranks and scores", "coverage penalties", "profile fit"],
    th: ["คะแนนที่เผยแพร่", "ความครอบคลุมของข้อมูล", "ความตรงกับโปรไฟล์"],
    zh: ["已发布的排名和分数", "数据覆盖率扣分", "偏好匹配度"],
    ko: ["공개 순위", "데이터 충족도 감점", "프로필 적합도"],
    ja: ["公開順位", "データ網羅率による減点", "プロファイル適合度"],
  };
  // The five locales, on the pages where the copy is heaviest.
  for (const [locale, browserLocale] of LOCALES) {
    for (const route of ["/", "/rankings", "/city/th-bangkok"]) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: browserLocale });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e.message || e).slice(0, 200)));
      try {
        await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 90000 });
        await page.waitForSelector("h1", { timeout: 60000 });
        await page.waitForTimeout(700);
        const p = await page.evaluate(PROBE);
        if (!p.lang.toLowerCase().startsWith(locale === "zh" ? "zh" : locale)) {
          add("blocker", `${route} in ${locale} declares lang="${p.lang}"`, "The page is not in the language it claims to be.");
        }
        if (p.h1s.length === 0 || p.h1s[0].length < 4) add("blocker", `${route} in ${locale} did not render a heading`, "The locale is empty.");
        if (route === "/rankings") {
          const explanation = await page.locator(".rankings-results-copy").innerText();
          if (!rankingsTerms[locale].every(term => explanation.includes(term))) {
            add("blocker", `Rankings in ${locale} omits a scoring distinction`, explanation);
          }
        }
        if (errors.length) add("blocker", `${route} in ${locale} threw while loading`, errors.join(" | "));
      } catch (error) {
        add("blocker", `${route} in ${locale} did not load`, String(error.message || error).slice(0, 200));
      }
      await context.close();
    }
  }
}

async function auditNavigation(browser, base) {
  // Client-side navigation: the site is a single application, and the links
  // in it have to move the reader without a round trip to a 404.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  try {
    await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForSelector("h1", { timeout: 60000 });
    const before = await page.evaluate(() => document.querySelector("h1")?.textContent?.trim() || "");
    // The masthead's own link, not the dropdown's hidden duplicate: a link
    // that is not visible is a link the reader cannot click either.
    const link = page.locator('a[href$="/rankings"]:visible').first();
    await link.click({ timeout: 20000 });
    await page.waitForFunction(() => window.location.pathname.endsWith("/rankings"), { timeout: 20000 });
    await page.waitForTimeout(800);
    const after = await page.evaluate(() => document.querySelector("h1")?.textContent?.trim() || "");
    if (after === before || !after) add("blocker", "clicking a link in the masthead did not change the page", "The router is not moving the reader.");
  } catch (error) {
    add("blocker", "client-side navigation failed", String(error.message || error).slice(0, 200));
  }
  await context.close();
}

/* ── link integrity ─────────────────────────────────────────────────────── */

/** Every internal link on the shipped pages must resolve at the edge. */
async function auditLinks(browser, base) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const seen = new Set();
  const broken = [];
  try {
    for (const route of ["/", "/rankings", "/methodology", "/data", "/city/th-bangkok"]) {
      await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForSelector("h1", { timeout: 60000 });
      await page.waitForTimeout(500);
      const hrefs = await page.evaluate(() =>
        [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") || ""),
      );
      for (const href of hrefs) {
        if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/assets/")) continue;
        const clean = href.split("#")[0].split("?")[0];
        if (!clean || seen.has(clean)) continue;
        seen.add(clean);
        const r = await fetch(base + clean, { method: "HEAD" });
        if (r.status >= 400) broken.push(`${clean} → ${r.status}`);
      }
    }
  } catch (error) {
    add("warn", "the link crawl did not finish", String(error.message || error).slice(0, 200));
  }
  await context.close();
  await browser.close();
  if (broken.length) {
    add("blocker", `${broken.length} internal link(s) do not resolve`, broken.slice(0, 20).join(", "));
  }
}

/* ── delivery facts ─────────────────────────────────────────────────────── */

function auditDelivery() {
  const html = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  const cssFiles = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".css"));
  const css = cssFiles.map((f) => fs.readFileSync(path.join(DIST, "assets", f), "utf8")).join("\n");

  if (/@import\s+url\(["']?https:\/\/fonts\.googleapis\.com/.test(css)) {
    add("warn", "the web fonts are pulled in by @import inside the stylesheet", "The browser cannot start the font request until the CSS has been parsed and fetched, so the display face arrives one round trip after the page — the headline repaints in the fallback. A <link rel=\"stylesheet\"> in the document head, next to the preconnect that is already there, removes the waterfall.");
  }
  if (!/rel="preconnect"[^>]*fonts\.gstatic\.com/.test(html)) {
    add("warn", "no preconnect to fonts.gstatic.com", "The font files themselves start a fresh TLS handshake.");
  }
  for (const file of ["robots.txt", "sitemap.xml", "site.webmanifest", "favicon.ico", "og-card.png"]) {
    if (!fs.existsSync(path.join(DIST, file))) add("warn", `${file} is not in the build`, "Crawlers, shares and the home screen all look for it.");
  }
  const shellBytes = fs.statSync(path.join(DIST, "index.html")).size;
  const biggest = fs
    .readdirSync(path.join(DIST, "assets"))
    .map((f) => ({ f, bytes: fs.statSync(path.join(DIST, "assets", f)).size }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 3)
    .map((x) => `${x.f} ${(x.bytes / 1024).toFixed(0)}kB`);
  console.log(`  shell ${(shellBytes / 1024).toFixed(1)}kB · largest assets: ${biggest.join(", ")}`);
}

/* ── main ───────────────────────────────────────────────────────────────── */

let server = null;
let base = LIVE;
if (!LIVE) {
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("dist/index.html is missing — run npm run build first");
    process.exit(1);
  }
  server = await serveEdge(DIST, 0);
  base = `http://127.0.0.1:${server.address().port}`;
  console.log(`  edge: the real worker over dist/ at ${base}`);
} else {
  console.log(`  edge: ${LIVE}`);
}

console.log("shipability audit\n");

/**
 * A phase that could not run is reported as a phase that could not run.
 * "The measurement was not taken" and "the site is broken" are different
 * sentences, and a release must not be cut on the second one by accident —
 * or waved through because the first one was quiet.
 */
async function phase(name, fn) {
  try {
    await fn();
  } catch (error) {
    add("blocker", `the ${name} phase did not run`, String(error.message || error).split("\n")[0]);
  }
}

await phase("edge", () => auditEdge(base));
await phase("sitemap", () => auditSitemap());
if (!EDGE_ONLY) {
  await phase("browser", () => auditBrowser(base));
}
auditDelivery();

if (server) server.close();

const blockers = findings.filter((f) => f.severity === "blocker");
const warns = findings.filter((f) => f.severity === "warn");

for (const f of findings) {
  const mark = f.severity === "blocker" ? "BLOCKER" : "warn   ";
  console.log(`  ${mark} ${f.title}\n          ${f.detail}`);
}

console.log(`\n=== ${blockers.length} blocker(s), ${warns.length} warning(s) ===`);
if (blockers.length) {
  console.log("SHIPABILITY AUDIT FAILED — the site is not shippable in this state.");
  process.exit(1);
}
console.log("SHIPABILITY AUDIT PASSED — every published route arrives, renders, and is a page.");
