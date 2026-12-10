![SLIC Index — สร้างเมืองน่าอยู่ / Better City, Better Life.](docs/hero-banner.png)

# SLIC Index V3 — The Ranking That Disagrees

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> "Every city ranking is a lie. Here's ours."

**สร้างเมืองน่าอยู่ · Better City, Better Life.**

The Smart and Liveable Cities Index (SLIC) is a public ranking of cities on what it actually costs to build a life there. It is built as a civic publication, not a black box: the method is in this repo, every published score traces to a source, and a single machine is enough to run it.

The published board in this snapshot (`src/data/publishedRankingData.json`, score model `slic-v3.4.0`) covers **163 cities: 158 ranked + 5 watchlist**. Five pillars. **22 scored signals + 3 diagnostics.** No paywall. No proprietary scoring engine. No 12-month lobby cycle.

Those counts are snapshot-sensitive. They can disagree with other listings in this repo, and that disagreement is left visible rather than rounded into a prettier number:

| Layer | What it is | Count in this checkout |
|--------|------------|------------------------|
| Published JSON | Ranked + watchlist cities on the public board | **163** (158 ranked + 5 watchlist) |
| CSV download | `public/downloads/slic-ranked-cities-v2.csv` | **158 ranked rows** (watchlist omitted) |
| Universe roster | `src/data/slic_city_universe.csv` | **352** candidate cities (353 lines including header) |

SLIC states what it measures and why, with a different editorial priority from the indices it compares. EIU and Mercer serve international-assignment decisions alongside their broader quality-of-life comparisons. Resonance combines city statistics and perceptions of attractiveness; its 2025 edition includes housing affordability, not just online buzz. Monocle offers an editorial view of urban life. These are different frames, not evidence that SLIC was the first to explain its method.

SLIC measures what's left after rent.

---

## What this is

SLIC Index V3 is an open-source city ranking **and** an editorial site: op-ed homepage, interactive ranking, per-city scorecards, methodology with equations, and a comparison against other global indices.

It is a project of **Dr Non Arkaraprasertkul** with **Associate Professor Poon Thiengburanathum**, built in the civic-studio practice of **Axiom X Co., Ltd.** — a one-desk civic systems lab. ReTL is the product/presentation partner on the public surface. Computing infrastructure has been supported in kind by Thai public agencies (see [Created by](#created-by)); that support is not a ranking endorsement, a UN mandate, or a paid placement.

The site offers **five locales: English, Thai, Chinese, Korean, and Japanese** (Thai first-person on the site is **ผม**). Locale availability does not mean complete long-form translation: some pages, particularly in Korean and Japanese, may still fall back to English.

### What makes V3 different

- **Op-ed editorial homepage** — not a dashboard, a publication. Makes the argument, shows the evidence, hands you the tool.
- **Eleven-index comparison** — side-by-side with EIU, Mercer, Resonance, Monocle, Yonsei-Cambridge, IMD, Global Power City Index, Oxford Economics, Hanke Annual Misery, SLIC Soft Power, and Happy City. Hover any city to see where else it appears.
- **Blind spots diagram** — checkmark grid showing what each index measures. SLIC is the only one that covers all eight dimensions.
- **Interactive spider** — drag to rebuild SLIC's top 10 based on your priorities. The other indices stay frozen.
- **Watchlist transparency** — war zones and cities with insufficient data are on our watchlist, not quietly dropped.
- **Multilingual** — English, Thai, Chinese, Korean, and Japanese UI; long-form translation coverage varies, with English fallbacks where needed.

The manga banner above is editorial art for the civic brief (housing, jobs, health, mobility, environment). The **published scoring schema** is the five pillars below, not those five illustration panels.

---

## Philosophy

Fork the **method**, not the secrets. The ranking is meant to be cloned, recalculated, criticised, and taught. API keys, visitor-tracking credentials, and unpublished worksheets are not part of the public claim. If a number cannot be shown with a source, it does not belong on the board.

Serious civic systems should run on **one Mac / one person**. This repo is a static Vite app plus a documented scorer. You do not need a data centre, a vendor lock-in, or a ministry IT department to read a score, replay the math, or stand up a local copy.

There is **no black-box ranking**. Each city scorecard carries per-metric `source`, `sourceUrl`, and `dataLevel`. Missing values are excluded, not imputed. Coverage grades (A / B / C) and a watchlist make thin evidence visible. If two files in this repo disagree about how many cities exist, both figures are listed — we do not invent a third.

The public interface offers **ไทย / English / 中文 / 한국어 / 日本語**, with English fallbacks where long-form translation is incomplete. This README is English-first so forks worldwide can run it; the Thai lines that belong here stay here.

Honesty labels matter more than a glossy composite. A city-level measurement is not the same thing as a national proxy, a derived term, or a declared composite. SLIC names those layers instead of pretending every cell is a sensor in the street.

---

## Ethical use

SLIC is for public citation, teaching, replication, and critique. Use it to argue about cities. Do not use it as a weapon that hides its own rules.

**Do not:**

- **Game scores.** Do not retune weights, drop inconvenient cities, or swap a national proxy for a city reading in order to force a favourite up the board — then present the result as “the” SLIC ranking.
- **Sell the ranking as truth.** A ranking is a declared model. It is not a UN ranking, not a government certification, and not a real-estate prospectus. Do not pitch inclusion, a tier badge, or a methodology change as a paid product.
- **Hide the methodology.** If you republish numbers, keep the source, the pillar weights, the coverage grade, and the measured-vs-modelled labels visible. Do not strip provenance and leave a league table.
- **Imply endorsement.** Collaboration logos and in-kind infrastructure support are not a ministry, UN, or sponsor stamp on any city’s rank.
- **Treat modelled values as measured.** National proxies, derived fields, and composites are labelled. Passing them off as city-sensor data is a lie even if the arithmetic is correct.

Suggested credit, from the site footer: *Non Arkaraprasertkul and Associate Professor Poon Thiengburanathum, Smart and Liveable Cities Index (SLIC), public ranking model, accessed [date], plus the deployment URL used.*

---

## How it works

Public sources feed city inputs. Inputs are labelled. Only observed scored metrics enter a pillar. Pillars combine with AMPI. Coverage can penalise the headline score. Alpha / Beta / Gamma is a **public overlay after** pure score rank — not a secret bonus.

```mermaid
flowchart TD
  A["Public sources<br/>World Bank · IMF · OECD · WHO · UNODC<br/>Numbeo · IQAir · Freedom House · WIPO · UNESCO"] --> B["City inputs<br/>city_inputs.csv + publishedRankingData.json"]
  B --> C["Honesty label per metric<br/>city / national proxy / derived / composite / missing"]
  C --> D["Normalize 0–100<br/>frozen p05 / p95 anchors"]
  D --> E["Five pillars<br/>Growth 25 · Viability 22 · Capability 18<br/>Community 15 · Creative 20"]
  E --> F["AMPI across pillars<br/>penalises imbalance"]
  F --> G["Coverage grade A / B / C<br/>B −5 · C −15 · watchlist if too thin"]
  G --> H["Published SLIC score<br/>pure rank, then Alpha / Beta / Gamma overlay"]
```

### The five pillars

| Pillar | Weight | What it measures |
|--------|--------|------------------|
| **Growth** | 25% | Economic dynamism. What's left after rent. Housing burden. Working-time pressure. |
| **Viability** | 22% | Safety. Transit. Clean air. Digital infrastructure. Climate. |
| **Capability** | 18% | Healthcare access. Education quality. Equal opportunity. |
| **Community** | 15% | Belonging. Tolerance. Cultural life. Whether your neighbors want you there. |
| **Creative** | 20% | Entrepreneurial friction. Innovation intensity. Government stability. |

Canonical scorer: `src/publicationMath.js`. Human-readable spec: [`docs/v3-absolute-scoring-specification.md`](docs/v3-absolute-scoring-specification.md). Worked formula: [`docs/v3-absolute-scoring-formula.md`](docs/v3-absolute-scoring-formula.md). Methodology paper (English): [`public/downloads/slic-methodology-technical-paper-en.pdf`](public/downloads/slic-methodology-technical-paper-en.pdf).

### Honesty labels — measured vs modelled

Every metric line on a city scorecard carries a `dataLevel`. In the UI:

| `dataLevel` | EN label | TH label | Treat it as |
|-------------|----------|----------|-------------|
| `city` | City data | ข้อมูลระดับเมือง | **Measured** at city / metro |
| `national` | National proxy | ตัวแทนระดับประเทศ | **Modelled / fallback** — country standing in for the city |
| `derived` | Derived | คำนวณต่อยอด | **Modelled** from other observed inputs |
| `composite` | Composite | ค่าผสม | **Modelled** mix of declared components |
| `missing` | No data | ไม่มีข้อมูล | Excluded. Not filled in. |

Absolute scoring: adding a new city does not rewrite everyone else’s history. Coverage is weighted; missing data is dropped from the average, not invented.

---

## Live

**[View V3 →](https://slic.nonarkara.org/)** (Cloudflare Pages, custom domain)
**[Mirror →](https://nonarkara.github.io/SLIC-Index/)** (GitHub Pages)

---

## Version history

| Version | What changed | Live |
|---------|-------------|------|
| **[V1](https://github.com/Nonarkara/slic-landing-page)** | 103 cities. The LinkedIn provocation that started it all. | [GitHub Pages](https://nonarkara.github.io/SLIC-Index-V1/) |
| **[V2](https://github.com/Nonarkara/SLIC-Index-V2)** | SCSE 2026 Taipei launch. Interactive spider. 174 cities. European mayors asked to replace The Economist's index. | [GitHub Pages](https://nonarkara.github.io/SLIC-Index-V2/) |
| **V3** (you are here) | Op-ed redesign. 158 ranked cities + 5 watchlist (163 total in the published JSON). Index comparison (eleven profiles on the live compare page). Blind spots diagram. Watchlist transparency. AMPI absolute scoring. Public-tier overlay (Alpha/Beta/Gamma) with A-grade coverage floor for Alpha. | [slic.nonarkara.org](https://slic.nonarkara.org/) |

---

## Run it / fork it

One person, one laptop, Node, and this tree. Visitor tracking is optional and **not required** to rank cities or render the site. How to fork the method and open a pull request is in [CONTRIBUTING.md](CONTRIBUTING.md).

### Requirements

- **Node.js 22**, with current minor/patch updates, to match GitHub Actions
- **Python 3.12**, the CI version, for derived source metadata and release checks
- npm (lockfile is `package-lock.json` — use `npm ci` for a clean install)

You do **not** need Wrangler or any secret to develop locally.

### Install and run

```bash
git clone https://github.com/Nonarkara/SLIC-Index.git
cd SLIC-Index
npm ci
npm run dev          # Vite at http://127.0.0.1:5173
```

```bash
npm run typecheck    # tsc --noEmit
npm run build        # vite build → dist/
npm run preview      # production preview at http://127.0.0.1:4176
npm test             # publication / regression tests
```

Optional: `npm start` serves the already-built `dist/` with Express (default port `10000`).

Keep published assets in `public/` and release artifacts in the tracked
`dist/` bundle. The active source registers and knowledge-rack inbox stay
in Git for reproducibility. Raw launch originals and obsolete local exports
are not part of the checkout; the public WebP photos and current downloads
are. Removing a file from the current tree does not erase it from Git history.

### Integrity (before you trust a number you changed)

```bash
npm run check:publication
npm run check:methodology
npm run check:provenance # exact source-register matching; unknown dates stay unknown
npm run verify:math   # rescore + publication + methodology + tests
```

`npm run rescore` rewrites the published snapshot from raw metric rows. Run it only when you intend to change scores. After a data edit, keep these three aligned:

- `data/verified_sources/city_inputs.csv`
- `data/verified_sources/country_context.csv` (national-scope inputs)
- `src/data/publishedRankingData.json`
- `public/downloads/slic-ranked-cities-v2.csv`

`npm run build` also derives the downloadable input-level evidence register and
checks provenance metadata. After a reviewed register correction, run
`python3 scripts/reconcile-source-provenance.py --apply`, `npm run rescore`, then
`node scripts/update-csv.mjs` before building. Only exact matches get registered
source dates; these dates are not independently verified observation periods.
See [the reconciliation audit](docs/evidence-reconciliation-2026-10-25.md) for the
matching contract and unresolved inputs.

### Optional visitor tracking

The ranking does not depend on analytics. Production uses the first-party `/api/traffic` Pages endpoint and a dedicated D1 binding, configured in `wrangler.jsonc`. Apply `wrangler d1 migrations apply slic-traffic --remote` before deploying. Set `TRAFFIC_SECRET` with `wrangler pages secret put TRAFFIC_SECRET --project-name slic-index`; never put it in a Vite variable or commit it. Collection is restricted to `slic.nonarkara.org`, respects DNT/GPC and stores country/day totals, not raw IPs or browsing URLs. Aggregate reads are cached for up to five minutes; `/traffic` shows the snapshot time.

Historical data is a redacted country/day snapshot, not a claimed count of unique people. See `docs/security/traffic-rebuild-2026-10-19.md` for counting rules and limitations. Do not commit `.env` files or service-role keys.

### Fork without pretending it is still SLIC

Change weights, cities, or sources if you want a different argument. Keep the method visible. Do not keep the SLIC name, the DEPA/PMU-A/ReTL lockup, or this domain on a board you have silently rewritten. Cite this repo, show your diffs, and label modelled cells as modelled.

Custom CSS only — no Tailwind. Design tokens live in `src/styles.css`.

---

## Tech stack

- React 19 + TypeScript 5.8 + Vite 6 (no Tailwind — custom CSS only)
- Interactive spider web allocator (custom SVG + pointer events)
- Real-time city re-ranking with zero-sum weight allocation
- First-party session counter (Cloudflare Pages + D1) and historical worldwide reach map — separate from scoring
- Static deployment: Cloudflare Pages (production at slic.nonarkara.org) + GitHub Pages mirror

---

## Created by

**Dr Non Arkaraprasertkul** and **Associate Professor Poon Thiengburanathum**, in the civic-studio practice of **Axiom X Co., Ltd.**, with research-pipeline and presentation collaboration **Axiom × ReTL**.

**Patrons of the project:**

- PMU-A (Program Management Unit for Area Based Development): in-kind computing and platform support
- RCAD (Research and Innovation Acceleration Agency for Competitiveness and Area Development)
- Digital Economy Promotion Agency (depa), Ministry of Digital Economy and Society: in-kind computing and platform support
- Smart City Thailand Office

The idea took its inspiration from SLIC; the SLIC Index is now a separate publication. Patrons do not choose cities, set weights, or change a rank.

The index has no commercial relationship with any city beyond that infrastructure support. No city, developer, government, vendor, or sponsor paid for inclusion, weighting, placement, or editorial treatment. Agency logos are not a claim that SLIC is an official UN, ministry, or cabinet ranking.

---

## License

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

This repository is licensed under the **[MIT License](LICENSE)**. Copyright © 2026 Non Arkaraprasertkul / Axiom X Co., Ltd.

Fork the method, not the secrets. Clone, recalculate, criticise, and teach. API keys, visitor-tracking credentials, and unpublished worksheets are not part of the public claim.

SLIC is an independent civic publication. It is not a government product, not a UN ranking, and not a ministry certification. In-kind infrastructure support is not a ranking endorsement.

Reuse follows the publication protocol already on the live site: keep the source visible, preserve the declared methodology, and do not imply paid placement or endorsement. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to fork the method and open a pull request, and [SECURITY.md](SECURITY.md) for how to report a vulnerability without putting secrets in issues.

Underlying statistical series remain under their original publishers’ terms (World Bank, IMF, OECD, and so on). You inherit those terms when you copy raw values; you do not inherit a right to rebrand those agencies as SLIC co-authors.

---

*SLIC is free and public. Scorecards summarize coverage by data level and link to recorded sources. No city, developer, government, vendor, or sponsor paid for inclusion, weighting, placement, or editorial treatment in this index.*
