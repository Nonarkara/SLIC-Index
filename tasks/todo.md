# SLIC v3 — Hardening Plan (for approval)

Drafted 2026-12-09 by Claude (Opus) from four read-only audits run 2026-12-01 → 12-09:
PR/branch review, repo hygiene, correctness/trust, frontend slop/MSH.
**Nothing in this plan has been executed. Execution starts only after Dr Non approves.**

Written so a cheaper model (Sonnet / GPT-mini class) can execute it step by step.
Line numbers are from the audit snapshot (main `0e6744b` + PR #22). **Always re-grep before
editing — never trust a line number blindly.**

---

## 0. Where things stand (facts, verified)

| Item | State |
|---|---|
| Live site | slic.nonarkara.org serves `main` @ `0e6744b` (bundle `index-94tzqpoi.js`) |
| `npm run typecheck` | PASS |
| `npm test` | PASS 143/143 |
| Published data | 163 cities (158 ranked + 5 watchlist); no hand-copied score/rank drift found in copy |
| CI (GitHub) | Math Integrity + report-only Security scan. **18 of the 22 release gates do not run in CI** |
| Pre-commit hooks | **None** |
| Open PRs | #22 (Codex, draft, green) · #21 (Dependabot, green) · #16 (Cursor, draft, conflicting) |
| Uncommitted | `tasks/lessons.md` (+6 lines: valid lesson "a gate verdict hidden behind `| tail` is not a verdict") |
| Repo size | `.git` 835 MB (node_modules, raw photos, PDFs in history); 145 MB third-party PDFs tracked in `knowledge-rack/inbox/` |

Frontend debt (measured): **127 distinct literal font sizes, 0 size tokens** · 330 raw colour literals ·
3 real drop shadows + 1 text-shadow · 7 transitions over 300 ms, 2 animating `filter` ·
z-index 900–10000 literals · 121 inline `style={{}}` · 32 grid tracks that let text size the column ·
~229 dead CSS classes, 126 selectors defined twice or more · decorative idle drift animations ·
partner logos still sit in boxes on About (law L12) · `CityScorecardPage.tsx` 1,932 lines, ~107 card classes.

Trust debt (measured): the site says **"no imputation"** and **"every metric traces to a source URL"**;
the bundle has **937 of 3,586 scored values (26%) with no source URL**, 474 `derived`, 483 `composite`,
1,974 `national`-level values copied to cities, and a housing metric that uses "calibrated estimates".

---

## Decisions taken on Dr Non's instruction "decide for me" (2026-12-13)

| ID | Decision |
|---|---|
| D4 | `/awards` stays public as the submission dossier; the stale internal Calendar block is removed |
| D5 | Already worded: methodology says transit is inactive (7 of 158 cities). No change |
| D6 | Leave: ฉัน is the reader's own voice in the imagined questions |
| D7 | No visual restructure: the scorecard already has one winner (hero score) then pillar scores, with ruled plates. Only a code split remains, with no visual change |
| D8 | Leave authorship order as published |
| D9 | No Cloudflare rule created: it is an account change, to be made by Dr Non |
| D1 | Handled by Codex in #37 |
| D2, D3 | Still reserved: deleting PDFs and purging git history are destructive, not design |

## Progress (updated 2026-12-10)

2026-12-10, per Dr Non: patrons are PMU-A, RCAD, depa / Smart City Thailand Office; SLIC is the inspiration only
and the Index is separate from it. PMU-A mark is a keyed variant (`scripts/key-pmua.py`) until the agency's own
transparent artwork arrives. Plate overflow at 768-1280px fixed (plates wrap). Note: RCAD was set up to merge
PMU-A and two sister units — confirm how the agencies want to be credited.


| Step | State |
|---|---|
| P1 integrate (#22, #21, close #16, stale branches) | **Done**, deployed |
| P2 anti-slop system (tokens, ratchet, hook, CI, STYLE.md, agent rules) | **Done** — #23 |
| P3.1–3.3 shadows, motion, layers · P3.7 logos unboxed · P3.8 emoji/glyphs | **Done** — #26 |
| P3.4 type scale | **Done** — #28, corrected by #34 after an independent audit (nine fluid tokens; 531 literals → 0) |
| P3.5 colour | **Done for neutrals/whites** — #29 (319 → 70 literals; the remaining 70 are accent tints and pure-black scrims) |
| P3.6 grids | **Done** — #31 (every bare `fr` track is `minmax(0, fr)`; 27 → 0) |
| P3.9 dead CSS | **Done** — #33 (177 rules, 27 selectors; `test/dead-css.test.mjs` guards it) |
| P3.10 split CityScorecardPage | Not started (step 2 needs D7) |
| P4.2 data-level labels | Already present (`metric-plate-level`). Now lowercase at the 11px floor and hidden by the plate's own width (container query ≤255px) instead of the viewport; plate-score overflow at 1024–2400px is 0 (was up to 64px). 768–900px still overflows a few plates (pre-existing, name min-content) |
| P4.3 essay caption + superlatives · P4.4 storage guard, not-found | **Done** — #24 |
| P4.5 freshness | **Done, warn-only** — #32/#34: 957 of 4,031 dated rows are past their limit; 28 value rows have no date |
| P5.1 CSP/COOP | **Done** — #30 (named hosts, pinned by test). Traffic API already caps the body on the stream |
| P5.2–5.3 Supabase removal, orphan scripts, stale docs | **Done** — #25 (+ #23). Build tools stay in `dependencies` until the Render question is answered |
| P4.1 public claim wording | Waits on D1 |
| P5.4 repo weight | Waits on D2, D3 |

Found while executing: the PMU-A logo is a 323×156 JPEG with its own blue plate — needs the
official vector from the owner. `server.js`/express kept (`npm start`; a Render deploy may use it).
The essay hero caption is defined but never rendered. The audit also noted: `color-mix()` tokens need
Safari 16.2+; 9px labels are now 11px (legibility gain, tighter plates).

---|---|
| P1 integrate (#22, #21, close #16, stale branches) | **Done**, deployed |
| P2 anti-slop system (tokens, ratchet, hook, CI, STYLE.md, agent rules) | **Done** — #23 |
| P3.1–3.3 shadows, motion, layers · P3.7 logos unboxed · P3.8 emoji/glyphs | **Done** — #26 (independent review found 2 broken transitions; fixed, now gated) |
| P4.3 essay caption + superlatives · P4.4 storage guard, not-found page | **Done** — #24 |
| P5.2–5.3 Supabase removal, orphan scripts, stale docs, .gitignore | **Done** — #25 (+ #23) |
| P3.4 type scale (377 literals) · P3.5 colour (319) · P3.6 grids (27) · P3.9 dead CSS · P3.10 scorecard | Next |
| P4.1 public claim wording | Waits on D1 |
| P4.2 data-level labels · P4.5 freshness gate · P5.1 CSP/headers/traffic body cap | Next |
| P5.4 repo weight | Waits on D2, D3 |

Found while executing: the PMU-A logo is a 323×156 JPEG with its own blue plate — needs the
official vector from the owner. `server.js`/express kept (`npm start`; a Render deploy may use it).
The essay hero caption is defined but never rendered.

---

## Decisions only Dr Non can make (answer these before Phase 4/5 — Phases 1–3 do not wait)

| # | Question | Default if no answer |
|---|---|---|
| D1 | Public claim "no imputation / every metric has a source URL" is not true of 26% of values. Approve the replacement wording in P4.1? | Do not ship P4.1; keep claim and flag |
| D2 | `knowledge-rack/inbox/` holds 145 MB of third-party PDFs (DEPA, Smart City Week booklets…) in a public repo. Keep public, move out of the repo, or keep only text extracts? | Leave as is |
| D3 | Rewrite git history to purge personal contacts + 789 MB of old binaries? (force-push, every clone/worktree breaks) | No |
| D4 | Is `/awards` meant to be public? It contains dated internal status ("closed in May 2026") | Keep public, remove dated lines |
| D5 | Methodology: transit metric is counted in "22 scored metrics" but has data for 7 cities and contributes nothing. Say "21 contributing", or drop transit from the count? Also: Gini vs OECD social-mobility mixed under one input (3 cities) | Say "22 metrics; transit has no coverage yet" |
| D6 | Essay (Thai) uses ฉัน in the reader's imagined questions. Intended (reader voice) or change to ผม? | Leave (reader voice) |
| D7 | City scorecard restructure (P3.10) is a heavy visual change. Approve direction after seeing the audit screenshots? | Do only the mechanical P3 items |
| D8 | Technical paper metadata lists Poon as first author, Non second. Intended? | Leave |
| D9 | A Cloudflare rate-limit rule on `/api/traffic` (account config change) | Don't create |

---

## Rules every executing agent obeys (paste at the top of every sub-task)

1. Work in a **fresh git worktree off `origin/main`**, never in the main checkout:
   `git worktree add ../slic-wt-<phase> -b <branch> origin/main`
2. One branch + one PR per phase (or per numbered sub-section if large). Commit messages use
   `fix:` / `chore:` / `docs:` / `remove:` (any deletion of a feature/file must start with `remove:`).
3. **Never edit a gate to make it pass.** If a gate fails, fix the design. A gate change needs
   the same commit to update `ANTI-SLOP.md` / `CLAUDE.md` with the reason.
4. **Never pipe a gate into `tail`/`head` without `set -o pipefail`.** Read the verdict line.
5. Never touch `src/data/publishedRankingData.json`, the CSV, or scoring scripts unless the
   step says so. Data changes only through `npm run rescore && node scripts/update-csv.mjs`.
6. Never collapse a file by more than 30% in one edit. Never delete a live map, chart, the
   spider/allocator, the ticker, the tier colours, any locale.
7. Never force-push `main`. Never print secret values.
8. CSS refactors: after each one run
   `node scripts/verify-css-refactor.mjs --against <dist-before>` (build `dist-before` from the
   branch base first: `npm run build && cp -r dist /tmp/dist-before-<phase>`). Intended visual
   changes will show as diffs — list them in the PR body; any **unlisted** diff is a bug.
9. Builder is not auditor (law L14): every UI PR gets an audit by a different agent/model
   using `_reference/DESIGN-PRINCIPLES.md` Part 4, saved to `docs/audits/<date>/<phase>.md`.
10. "Done" = merged, deployed (`npx wrangler pages deploy dist --project-name slic-index --branch main`),
    and the changed thing verified on https://slic.nonarkara.org (CDPT).

Model tiering: Sonnet for P1, P2.1–P2.6, P3.1–P3.9, P5. Opus for P3.10, P4 copy, final audits.
Auditor should be a different model family (Codex/GPT) where possible.

---

## Phase 1 — Integrate inherited work (Sonnet, ~1 h + gate time)

### P1.1 Commit the stray lesson
- In the main checkout: `git stash push tasks/lessons.md`, `git switch main`, `git pull`,
  `git stash pop`, then commit `docs: record the pipefail lesson` and push to a branch → PR, or
  include it in the P1.2 PR. Acceptance: `git status` clean on main checkout.

### P1.2 Merge PR #22 (comparison chart joins published scores by ID)
- Already reviewed: source diff correct; Bangkok 53.5 vs sample median 53.3 supports new copy.
- In a worktree of `codex/trust-audit-publication` rebased on main: `npm ci && npm run build`,
  then `set -o pipefail; npm run verify:release 2>&1 | tee /tmp/p1-release.txt`.
- If green: mark ready (`gh pr ready 22`), merge (squash), deploy, verify live: `/compare`
  scatter shows 15 dots; London's dot at 64.9.
- If a browser gate times out under load: re-run that single gate alone before calling it a failure.

### P1.3 Merge PR #21 (9 minor dependency bumps incl. React 19.3, Vite 6.4.6, Playwright 1.65)
- After P1.2 is on main: `gh pr checkout 21` in a new worktree, `git rebase origin/main`,
  `npm ci && npm run build`, full `verify:release` with pipefail.
- Pay attention to: `check:spider-drag`, `check:layout`, `check:spatial` (React/Playwright change).
- Green → merge, rebuild `dist/` on main, commit `chore: rebuild dist for dependency bump`, deploy, verify.

### P1.4 Close PR #16
- `gh pr close 16 --comment "Superseded: main already serves a 128px Axiom thumbnail. The remaining intent (partner marks with no box) is done in P3.7 under law L12."`
- `git push origin --delete cursor/replace-axiom-logo-0189`

### P1.5 Delete stale branches and worktrees
- Confirm each was merged or closed: `gh pr list --state all --head <branch>`.
- Remote delete (all are squash-merged or closed-superseded):
  `docs/anti-slop-rules`, `fix/silence-dead-tracking-and-label-quick-search`,
  `cursor/contrast-invariants-208d`, `cursor/launch-trail-osaka-shanghai`,
  `cursor/fix-math-integrity-clock-3068`, `cursor/redact-personal-contacts-9f33`.
  **Keep** `v1-stable`, `v2.5`, `gh-pages` (version archive, linked from History page).
- Local: `git worktree remove ../wt-trail` (check `git -C ../wt-trail status` is clean first),
  `git worktree prune`, `git branch -D feature/alpha-bars-key cursor/launch-trail-osaka-shanghai codex/trust-audit-publication` (after #22 merged).
- `git gc --prune=now` (clears 4 `tmp_obj_*` files).
- Acceptance: `git branch -a` shows only main, the three archive branches, and any open-PR branches.

---

## Phase 2 — Hard-code the anti-slop system (Sonnet; the core of "never again")

Goal: slop cannot be merged, because tokens make the right thing the easy thing, ratchet tests
make the wrong thing fail, hooks catch it before commit, and CI catches it before merge.

### P2.1 Write `STYLE.md` (the named choices DESIGN-PRINCIPLES allows a repo to keep)
Create `STYLE.md` at repo root, ≤60 lines, sections:
- **Surface types:** home = landing; rankings/map = dashboard; methodology/essay = report; city = dashboard.
- **Type families (3, exceeds L16's 2 — reason):** Jost display, Source Sans 3 body, JetBrains Mono for
  tabular data only. Plus per-locale script faces (IBM Plex Sans Thai, Noto Sans SC/KR/JP) which replace,
  not add.
- **Accent:** amber `--accent-amber` = "the reader's attention / brand". Tier colours cyan/red/blue are one
  categorical data scale for Alpha/Beta/Gamma, always paired with a text label.
- **Radius:** 0 everywhere. **Shadows:** none (inset hairlines + focus rings only).
- **Ground:** light cream; one dark "moment" allowed: the spider/allocator band (B9).
- **Rich moments (max 2 per page):** home = launch photograph + spider; city = hero photo.
- **Spacing scale:** 4px multiples via `--space-*` tokens (P2.2).
Acceptance: file exists; `ANTI-SLOP.md` and `CLAUDE.md` link to it.

### P2.2 Add the missing design tokens to `src/styles.css` `:root` (≈lines 71–141)
Add, do not replace existing tokens:
```css
/* type — at most these sizes exist on the site */
--fs-micro: 0.6875rem;   /* 11px  labels, ticks, eyebrows */
--fs-small: 0.8125rem;   /* 13px  dense data, captions */
--fs-body: 1rem;         /* 16px  prose, controls */
--fs-lead: 1.5rem;       /* 24px  section heads (1.5× body) */
--fs-display: clamp(2rem, 5vw, 3.5rem);   /* page title, one per page */
--fs-hero: clamp(2.5rem, 7vw, 6rem);      /* home headline + hero numerals only */
/* motion */
--dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 300ms;  /* 300ms is the ceiling */
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
/* layers */
--z-sticky: 10; --z-masthead: 20; --z-drawer: 30; --z-modal-backdrop: 40;
--z-modal: 50; --z-toast: 60; --z-tooltip: 70; --z-skip-link: 80;
/* ink and cream alpha steps (replace rgba(30,40,60,a), rgba(19,19,19,a), rgba(28,25,20,a)…) */
--ink-03: color-mix(in srgb, var(--text) 3%, transparent);
--ink-06: …6%; --ink-10: …10%; --ink-20: …20%; --ink-70: …70%;
--cream-08: color-mix(in srgb, var(--text-inverse) 8%, transparent);
--cream-20 …; --cream-50 …; --cream-72 …; --cream-94 …;
--white: #fff;
/* spacing (4px scale) */
--space-1: .25rem; --space-2: .5rem; --space-3: .75rem; --space-4: 1rem;
--space-6: 1.5rem; --space-8: 2rem; --space-12: 3rem; --space-16: 4rem;
```
No visual change in this step (tokens unused yet). Acceptance: build passes, `verify-css-refactor` shows 0 diffs.

### P2.3 New ratchet test `test/design-tokens.test.mjs`
Pattern: copy the ratchet style already used in `test/system-integrity.test.mjs` (baseline numbers that
may only go down; a decrease prints "lower the baseline"). It parses `src/styles.css` (outside `:root`)
and `src/**/*.tsx` and counts:

| Metric | How | Baseline now | Target (end of P3) |
|---|---|---|---|
| literal `font-size` not `var(--fs-*)`/`inherit`/`1em` | regex on declarations | 532 | 0 |
| raw colour literals outside `:root` (hex/rgb/rgba/hsl) | regex | 330 | ≤ 20 (SVG data colours listed in an allowlist) |
| `z-index` not `var(--z-*)`/0/1/2/-1 | regex | measure | 0 |
| `transition`/`animation` duration > 300 ms (excluding infinite loops on the ticker) | parse ms/s | 7 | 0 |
| transitions naming `filter`, `box-shadow`, `all`, `width`, `height`, `top`, `left` | regex | ~9 | 0 |
| `box-shadow` not inset and not in `:focus-visible` | regex | 3 | 0 |
| `text-shadow` | regex | 1 | 0 |
| `style={{` in TSX whose value is not a CSS custom property (`'--x'`) or data-driven width/height % | regex + allowlist | ~85 | ≤ 10 |
| emoji code points in `src/**` (excluding ⌘ ↑ ↓ ↵ ← → ·) | Unicode `\p{Extended_Pictographic}` | measure | 0 |
| `grid-template-columns` containing bare `1fr` or `auto` alongside other tracks (multi-track) | regex | 32 | 0 (use `minmax(0, Nfr)`) |
| decorative `@keyframes` on non-live elements | allowlist of permitted names: ticker, loading | measure | allowlist only |

Write the baselines as the measured numbers on the branch base. Acceptance: test passes at baseline;
**mutation proof**: add one `box-shadow: 0 2px 4px red` and one `font-size: 17px` to a scratch copy →
test fails naming both; revert.
Wire it into `npm test` (it lives in `test/`, so it is automatic).

### P2.4 Pre-commit hook (local, every agent, every human)
- Create `.githooks/pre-commit` (bash, `set -euo pipefail`):
  1. Secret scan on staged files: if `gitleaks` exists → `gitleaks protect --staged --no-banner`;
     else grep staged diff for `sk-|AIza|ghp_|xox[bpas]-|BEGIN [A-Z ]*PRIVATE KEY|SUPABASE_SERVICE` → fail.
  2. `python3 scripts/check-personal-contacts.py`
  3. `node --test test/design-slop-invariants.test.mjs test/system-integrity.test.mjs test/design-tokens.test.mjs test/accessibility-invariants.test.mjs`
  4. If any `src/data/` or `public/downloads/` file is staged: `npm run check:publication && npm run check:csv`.
  Target runtime < 20 s.
- `package.json`: add `"prepare": "git config core.hooksPath .githooks"`.
- Acceptance: committing a file with `box-shadow: 0 4px 8px #000` is refused; normal commit passes.

### P2.5 CI enforces what the release gate enforces
Edit `.github/workflows/math-integrity.yml` (keep existing steps) — add after `npm test`:
```yaml
- run: npm run check:facts
- run: npm run check:thumbs
- run: npm run check:provenance
- run: npm run check:register-coverage
- run: npm run check:audit
- run: npm run check:numbers
- run: npm run check:knowledge-rack
- run: npm run check:author-name
- run: npm run check:contacts
```
Add a second job `browser-gates` (needs: verify) on `ubuntu-latest`:
```yaml
- run: npm ci
- run: npx playwright install --with-deps chromium
- run: npm run build
- run: npm run check:layout
- run: npm run check:footer-nav
- run: npm run check:masthead
- run: npm run check:clearance
- run: npm run check:spider-drag
- run: npm run check:figures
- run: npm run check:payload
- run: npm run check:shipability
- run: npm run check:spatial:fast
```
Gate scripts currently launch Chrome via `channel: "chrome"` / executablePath in some files. Add one
helper `scripts/lib/launch-browser.mjs` that uses `process.env.CHROME_PATH` if set, else Playwright's
bundled Chromium, and switch every gate to it (mechanical, 13 files). Dense `check:spatial` stays local +
a weekly scheduled job (`on: schedule: cron: "0 3 * * 1"`).
Add a **dist freshness** step: after `npm run build`, `git diff --exit-code dist/index.html` must be clean
(catches a PR that changed src but committed a stale dist).
Make `security.yml` fail on secrets: add a `gitleaks/gitleaks-action@v2` job (pinned by SHA like the others).
Add `verify` and `browser-gates` as required checks on the existing `main` branch protection
(`gh api -X PATCH repos/nonarkara/SLIC-Index/branches/main/protection/required_status_checks`).
Acceptance: a PR that adds a drop shadow fails CI; current main passes.

### P2.6 Make every agent read the same law
- `ANTI-SLOP.md`: fix the font line (it still says Source Serif 4 — site uses **Jost**); add a 5-line
  "Before you touch UI" block: read `STYLE.md`, fill the DESIGN-PRINCIPLES Part 5 brief in the PR body,
  run `npm run check:design` (new alias = design-tokens + slop-invariants + layout + spatial:fast),
  get a different-agent audit.
- `CLAUDE.md`: fix stale facts — `consequenceRules.ts` IS imported (line ~287 says draft); `src/cityBenchmarks.ts`
  no longer exists (line ~395); `styles.css` line count; add the token table; add "never `| tail` a gate".
- `AGENTS.md` (27 lines): make it point to `CLAUDE.md`, `ANTI-SLOP.md`, `STYLE.md` and repeat the 10 executor rules above.
- `.cursor/rules/anti-slop.mdc`: same pointer, same rules (Cursor reads this, not CLAUDE.md).
- Add `.github/pull_request_template.md` with: surface type, focal point, design brief fields (Part 5),
  screenshots at 1440×900 / 1280×800 / 390×844, "auditor (not builder):", gates run.
- `context.md`: rewrite to 20 lines or delete (stale: claims Supabase tracking, Vite 6.2, 12,000 lines). Decision: rewrite.
Acceptance: `grep -rn "Source Serif" ANTI-SLOP.md CLAUDE.md AGENTS.md` returns nothing; PR template renders.

---

## Phase 3 — Remove the frontend slop (one layer at a time, DESIGN-PRINCIPLES Part 4 order)

Each sub-step = its own commit; each lowers the P2.3 baselines in the same commit. Run
`verify-css-refactor` and list intended diffs. Screenshots before/after at 1440×900, 1280×800, 390×844
for `/`, `/rankings`, `/city/th-bangkok`, `/methodology`, `/compare`, `/thailand`, `/about-slic`
(`node scripts/shoot-pages.mjs`).

### P3.1 Shadows (law L15/L16)
- `styles.css` ~7310 `.scorecard-back`, ~13708 `.quick-search-card`, ~14024 `.scorecard-toast`:
  replace `box-shadow: …` with `box-shadow: inset 0 0 0 1px var(--border)` (or a `border: 1px solid var(--border)`).
- ~3014 hero caption `text-shadow`: delete; if contrast then fails, strengthen the existing dark scrim
  gradient under the caption (allowed: scrim over photo). Verify with `test/accessibility-invariants`.
- Remove `box-shadow` from transition lists (~584, 6257, 9147, 10359, 11060). Remove both `transition: all`.

### P3.2 Motion
- Every `transition`/`animation` duration > 300 ms (non-infinite) → `var(--dur-slow)` or less: ~2494, 4387,
  6269, 9005, 9015, 9452, 11281; animation-delays 9492–9504 → stagger ≤ 80 ms.
- Remove `filter` from transitions (~9015, 11281): animate opacity + transform only.
- **Delete idle decorative animations** (L15): `scorecard-hero-drift` (~7565), `hp-cover-drift` (~11255),
  `pulse-dot` (~6498) and `history-current-pulse` (~6748, 6859) unless the element is live data.
  **Keep** the ticker (earned live element) but stop it under `prefers-reduced-motion`.
- `.route-loading-row` shimmer gradient (~4881): flat fill, no animation (L2 says show a skeleton; a static one is fine).
- Confirm every remaining animation has a `@media (prefers-reduced-motion: reduce)` override.

### P3.3 Layers
- Replace z-index literals (9999 ~206, 13663, 13677; 10000 ~14025; 1000 ~2491; 1001 ~2634; 900 ~14054)
  with the `--z-*` ladder. Map: skip link → `--z-skip-link`, masthead → `--z-masthead`, mobile drawer →
  `--z-drawer`, quick search → `--z-modal`(+backdrop), toast → `--z-toast`. Test: open the drawer and ⌘K on
  phone width; nothing paints over them.

### P3.4 Type scale (the biggest single change — do it page group by page group)
Mapping rule (mechanical): literal ≤ 12px / ≤ 0.75rem → `--fs-micro`; 12.5–14.5px / 0.78–0.9rem → `--fs-small`;
15–17px / 0.92–1.1rem → `--fs-body`; 18–28px / 1.15–1.75rem → `--fs-lead`; ≥ 2rem and the clamps →
`--fs-display`, except the home headline and hero numerals → `--fs-hero`.
Also the 5 inline font sizes in TSX (AwardsPage ~656/692/722, CityScorecardPage ~1483, CompareRankingsPage ~714) → classes.
Order: shared chrome (masthead, footer, buttons) → home → rankings → city → methodology/essay → rest.
After each group: shoot screenshots, check `check:footer-nav`, `check:masthead`, `check:clearance`,
`check:spatial:fast`. A label that now wraps or clips is fixed by layout, not by inventing a new size.
Acceptance: design-tokens test literal font-size count = 0; ≤ 6 distinct sizes on any page.

### P3.5 Colour
- Replace repeated literals with the P2.2 alpha tokens: `rgba(30,40,60,a)`, `rgba(19,19,19,a)`,
  `rgba(28,25,20,a)`, `rgba(40,32,20,a)`, `rgba(18,16,13,a)` → nearest `--ink-NN`;
  `rgba(248,245,240,a)` → `--cream-NN`; `#fff` → `var(--white)`.
- `MapPage.tsx` ~287–292 inline legend hex colours → the existing tier/pillar tokens via classes or a
  `--swatch` custom property, so the legend and the map layer share one source.
- Contrast must still pass `test/accessibility-invariants.test.mjs`.

### P3.6 Grids and box fit (L1, MSH)
- 32 multi-track `grid-template-columns` with bare `1fr`/`auto` → `minmax(0, Nfr)`; keep `auto` only for
  tracks that hold an icon or a fixed control. Worst first: ~934 `.ticker-chip`, ~2883 `.hp-opening-console`,
  ~3036 `.hp-launch-trail-grid`, ~3096 `.hp-launch-reach`, ~12076/12120/12284.
- Identical `repeat(3,1fr)` card/stat grids (~13214 `.compare-corridor-cards`, ~13307 `.th-fdi-stats`,
  ~13376 `.th-geology-timeline`, ~13425 `.th-geology-stats`, ~4809): stat grids → a ruled strip sized to
  content (DESIGN-PRINCIPLES Part 3 "stat tiles"); timelines → a ruled list.
- Inflated min-heights: `.hp-opening` 92svh/100svh (~11210/11476) → content height, cap hero at 70% of
  first screen; `.scorecard-hero--visual` 70svh (~8772); `.scorecard-hero--dark` 44svh (~7247);
  photo-break min-height 22–28rem (~11309/11315/11554) → aspect-ratio instead; `.knowledge-rack-input`
  8.5rem (~1874) → 3 rows; `.ranking-source-card` 8.25rem (~3651) → none; `.weight-spectrum` 4.5rem (~1219) → none.
  Keep the 44px touch targets (§11.8 / L13).
- Inline layout styles → classes: `CityScorecardPage.tsx` ~1362 (paddingTop 8rem), ~1472; `CompareRankingsPage.tsx`
  ~299 (inline gridTemplateColumns), ~542; `AwardsPage.tsx` ~590–725; `ZeroSumAllocator.tsx` ~564/572/589
  (keep the data-driven size calc, move the rest).

### P3.7 Logos never boxed (L12)
- `SlicProfilePage.tsx` `PartnerCardView` and the private-partner article: drop `paper-card` from the
  partner articles (this is the useful part of PR #16). Add
  `.partner-card { background: none; border: 0; padding: 0 }` scoped to About.
- Audit every logo on the site (`grep -rn "Logos/" src`): footer strip, About, Awards, History —
  no border, tile, chip, background behind any logo. `check:masthead` already covers the masthead mark.

### P3.8 Copy and glyph slop (L11, L15)
- Delete unused `sentimentEmojis` arrays (`rankingsData.ts` ~721–961) and the field in `types.ts` ~84
  (confirm with grep that nothing reads it).
- "✓" in link-copied toasts (`CityScorecardPage.tsx` ~332, 404, 476, 548, 620, 1914) → the word ("Link copied").
- "⚠" in `ThailandPage.tsx` ~732–736 (5 locales) → a text label ("Estimate:" / localised).
- `essayBodyCopy.tsx` ~924 "world-class infrastructure" → a measured statement (e.g. cite the metric).
- Nav label "The Journey" (`siteCopy.ts` ~23, `HistoryPage.tsx` ~551) → "History" (it is the History page).
- Numbered decorative markers (`AwardsPage.tsx` ~753 "01 · step", `MethodologyPage.tsx` ~555/574,
  `ThailandPage.tsx` ~453 "Rank 01") → keep only where it is a real ordered sequence; rank numbers are data, keep.
- Eyebrows (~47 uses across 15 files): keep an eyebrow only where it carries information the heading does not
  (a category or status). Remove repeated ones inside repeated cards (ANTI-SLOP rule 14.2).

### P3.9 CSS dead weight
- Dead classes: for each of the ~229 candidates, `grep -rn "<class>" src/ public/*.html` **and** check
  template-built names (`grep -rn "\`[^\`]*-\${" src`). Delete confirmed-dead rules in batches of ~30
  (legacy `hero-*`, `city-*`, `benchmark-*`, `filter-bar*`, `detail-*`…). Each batch:
  `verify-css-refactor` must show **0 diffs**.
- Duplicate selectors: `node scripts/merge-duplicate-css.mjs --check`, then `--write`; then
  `verify-css-refactor` → 0 diffs; lower the system-integrity duplicate baseline.
- Each batch must stay under the 30%-per-edit rule (styles.css is 14k lines — batches are small anyway).

### P3.10 City scorecard restructure (Opus; **needs D7 approval of direction after audit**)
- `CityScorecardPage.tsx` is 1,932 lines, ~107 card classes (box soup: L16 cap 15 boxes per screen).
- Step 1 (no approval needed): extract the 5 inline locale copy blocks (~332–620) to
  `src/cityScorecardCopy.ts`; split into `ScorecardHero`, `ScorecardPillars`, `ScorecardMetrics`,
  `ScorecardSources` components. Behaviour/visual identical (verify-css-refactor 0 diffs).
- Step 2 (after D7): count boxes per screen at 1440/390; convert metric cards to a ruled table
  (DESIGN-PRINCIPLES "tables over cards for anything compared row against row"); target ≤ 15 boxes per screen.

### P3 audit
Different agent runs DESIGN-PRINCIPLES Part 4 on all 16 routes × 3 viewports, plus
`slop-lint` (`tools/slop-lint.mjs` from Nonarkara/palette) on the deployed preview URL. Report saved to
`docs/audits/<date>/P3-frontend.md`. Any row 1–20 FAIL blocks the merge.

---

## Phase 4 — Correctness and trust (Opus for copy; Sonnet for code)

### P4.1 Make the public claims true (needs D1)
- Replace "no imputation" / "every metric traces to a source URL" in: `index.html` ~25, ~31 (meta),
  `HomePage.tsx` ~467 (5 locales), `methodologyData.ts` ~1201, `HistoryPage.tsx` ~73, ~259.
  Proposed: *"No silent imputation. Every value is labelled: city data, country data applied to the city,
  estimate, or derived. Where no source link is recorded, the scorecard says so."*
- Add `scripts/check-claims.mjs` (+ to CI): computes from the bundle the % of values with a URL and the
  count by `dataLevel`, and fails if copy contains "every metric traces" while that % < 100.

### P4.2 Show the data level on every metric (scorecard)
- In the scorecard metric rows, show a small text label from `metric.dataLevel`:
  `city` → nothing; `national` → "country value"; `derived`/`composite` → "derived"; estimate sources →
  "estimate". Localise in 5 locales. If `sourceUrl` empty → "no link recorded".
- Fixes the "Auckland, Wellington, Dunedin share identical pillar values" confusion.

### P4.3 Numbers in prose that nothing checks
- `EssayPage.tsx` ~22 "Taipei — ranked #1 when equal weight is applied": compute equal-weight ranking
  from the bundle in a test (`test/editorial-fact-sync.test.mjs`); if false, rewrite the line.
- Cohort superlatives (`cityEditorialTranslations.ts` ~564 Bergen, ~788 Cork, ~853 Vienna "gold standard"):
  add assertions or soften to plain statements.
- `HistoryPage.tsx` "157 cities" (~82–323): label explicitly as V2 ("V2 workbench: 157 cities").
- `methodologyData.ts` ~1001 "the only public scoring engine" → "the scoring engine used for the published board".
- `HistoryPage.tsx` ~259 "the first time this data was public" → remove "the first time".
- `AwardsPage.tsx` ~709/740 dated deadline status → remove (D4).
- Transit metric wording (D5); Alexandria score 0: add a one-line note on its scorecard explaining the
  AMPI imbalance penalty (zero pillar → zero score), localised.

### P4.4 Robustness bugs
- `src/locale.ts` ~32 and `App.tsx` ~366: wrap `localStorage` get/set in try/catch; fall back to
  `navigator.language`. Add a test that stubs a throwing localStorage.
- Soft-404: add a `NotFoundPage` for unknown paths with `<meta name="robots" content="noindex">` and a link
  home; the worker keeps serving index.html (SPA) but the page says "not found". Exercise-status city pages: noindex.
- Static `index.html` `lang="en"` stays (JS sets locale) — acceptable; note it.
- Thai voice (D6); `HistoryPage.tsx` ~323 vs ~336 third vs first person → first person ผม throughout.

### P4.5 Gate fixes found during audits
- Payload: earlier run found launch photos (3.6× oversampled) and About logos (14–18×); main now serves
  thumbnails — re-run `check:payload` and fix anything still red.
- Freshness: add `scripts/check-freshness.mjs` — fails when a register row's observation period is older
  than the thresholds already written in `data/verified_sources/README.md` (24/36/60 months), with an
  explicit exemption list. Start as **warn-only** for one release, then enforce.

---

## Phase 5 — Structure and cyber hygiene (Sonnet)

### P5.1 Secrets and edge
- `.gitignore`: add `.dev.vars`, `.dev.vars.*`, `*.pem`, `*.key`, `*.log`, `*.bak`, `*.orig`, `.mavis/`,
  `.cursor/*` with `!.cursor/rules/`. `git rm --cached -r .mavis/`.
- `public/_headers` CSP: `connect-src 'self' https://static.cloudflareinsights.com https://cloudflareinsights.com`
  (verify with the browser network panel which hosts are actually called; ipapi is retired with the Supabase
  chain); add `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`.
  Run `check:shipability` + load every route in the browser and read the console for CSP violations.
- `public/_worker.js`: add the security headers to `/api/traffic` responses (Pages does not apply `_headers`
  to Worker responses). `public/traffic-api.js`: enforce the 128-byte body cap on the **read stream**, not
  only the `Content-Length` header. Existing traffic tests must pass; add one for an oversized body without Content-Length.
- Rate-limit rule (D9).

### P5.2 Dead code and dependencies
- Retired tracking chain: `src/visitorTracking.ts`, `src/supabaseClient.ts`, dependency `@supabase/supabase-js`.
  First move any privacy assertions their tests make onto `firstPartyTraffic.ts`; then `remove:` commit.
- `express`, `server.js`, `vercel.json`, `deploy/`, `deploy:gh` script: legacy (production is Cloudflare Pages).
  `remove:` them; keep `gh-pages` branch untouched.
- Move `typescript`, `vite`, `@vitejs/plugin-react-swc`, `@types/react`, `@types/react-dom` to devDependencies.
  Add `wrangler` as a pinned devDependency; `deploy` script uses `npx wrangler` from it.
- 15 orphan scripts (`add-missing-cities`, `add-reference-cities`, `apply-hanke-and-civic`,
  `apply-housing-purchase-prices`, `build-sitemap`, `extract-fiw-totals.py`*, `generate-favicons`,
  `generate-og-card`, `generate-og-image`, `generate_og_image.py`, `merge-city-photos`, `probe-voids`,
  `red-dot-strip.py`, `relabel-national-copies`, `strip-hover-lifts`) → `git mv` to `scripts/archive/`
  (* `extract-fiw-totals.py` is cited by the evidence docs — keep in place, add to the evidence README).
  Delete `scripts/gradients-to-review.txt`. Check `public/sitemap.xml` is generated or document that it is hand-kept.

### P5.3 Docs and folders
- `docs/archive/` ← `AWARDS-AUDIT-2026-05.md`, `CLASS-DEMO-PREP-2026-05-26.md`, `pre-submission-status.md`,
  `professional-shipability-status.md`, `submission-video-script.md`, `red-dot-submission-description.md`,
  `SLIC_V3_Human_Audit_Report.md`, `SLIC_V3_Red_Dot_Audit.md` (top level).
- Merge the two scoring docs into `docs/v3-absolute-scoring-specification.md` (formula becomes a section);
  leave a one-line stub at the old path pointing to it.
- `data/`: move `v4-experiments/`, `bigset-prompts/`, templates to `data/archive/`; keep `verified_sources/` as is.
- `SECURITY.md`, `CONTRIBUTING.md`: replace Supabase env vars with `TRAFFIC_SECRET` + D1 binding.
- `output/`, top-level `city-photos/montreal.jpg`, `Logos/`: check references; move or delete with `remove:`.
- Keep `dist/` tracked (deploy is direct upload); CI freshness check from P2.5 covers drift. Document in README.

### P5.4 Repository weight (needs D2, D3)
- D2 = remove/externalise → move `knowledge-rack/inbox/*.pdf` to a release asset or R2; keep text extracts
  and hashes so `check:knowledge-rack` still proves provenance (adjust the gate's source location, with reason).
- D3 = purge → run the existing `scripts/purge-history-contacts.sh` plus `git filter-repo` for
  `node_modules/`, `Photos*/`, old `knowledge-rack/inbox/` blobs; coordinate: no open PRs, all agents stopped,
  re-clone every worktree afterwards.

---

## Phase 6 — Final verification and ship

1. On main after all merges: `npm ci && npm run build`,
   `set -o pipefail; npm run verify:release 2>&1 | tee docs/audits/<date>/release.txt`, plus `npm run check:mutations`.
2. Deploy: `npx wrangler pages deploy dist --project-name slic-index --branch main`.
3. Live checks: every route 200; live `index-*.js` hash = local `dist/index.html`; `/compare` scatter, a city
   scorecard data-level labels, About logos unboxed, no console errors, CSP no violations; `/api/traffic` GET 200.
4. Independent audit (different model) — DESIGN-PRINCIPLES Part 4 report on live URL → `docs/audits/<date>/FINAL.md`.
5. Record lessons in `tasks/lessons.md` and the SecondBrain vault (`capture_lesson`), decisions via `log_decision`.

---

## What is explicitly out of scope
- No change to scoring weights, pillars, AMPI math, city roster, or tier rules.
- No new features, no redesign of the home page direction, no new fonts, no Tailwind.
- No deletion of the ticker, maps, spider/allocator, tier colours, locales, history photos.

## Order and size
P1 (½ day) → P2 (1 day) → P3.1–P3.3 (½ day) → P3.4–P3.6 (2 days) → P3.7–P3.9 (1 day) →
P4 (1 day, after D1/D4/D5) → P5.1–P5.3 (½ day) → P6 (½ day). P3.10 step 2 and P5.4 only after decisions.
