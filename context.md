# SLIC Index V3 — quick context

Read `CLAUDE.md` (project instructions), `AGENTS.md` (rules for every agent) and `ANTI-SLOP.md` first.

- **Live:** https://slic.nonarkara.org (Cloudflare Pages project `slic-index`). Repo: https://github.com/Nonarkara/SLIC-Index
- **Stack:** React 19, TypeScript, Vite 6. Custom CSS only (`src/styles.css`), no Tailwind. Fonts: Jost, Source Sans 3, JetBrains Mono.
- **Data:** 163 cities (158 ranked + 5 watchlist), 5 pillars (pressure 25, viability 22, capability 18, community 15, creative 20), AMPI score with a coverage penalty. Published bundle: `src/data/publishedRankingData.json`; change it only through `npm run rescore && node scripts/update-csv.mjs`.
- **Traffic:** first-party `/api/traffic` (Pages Worker + D1, `TRAFFIC_SECRET`). No third-party analytics.
- **Dev:** `npm run dev` · `npm run typecheck` · `npm test` · `npm run build`
- **Release:** `set -o pipefail; npm run verify:release`, then `npx wrangler pages deploy dist --project-name slic-index --branch main`, then check the live site.
