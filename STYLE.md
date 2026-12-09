# STYLE.md — the named choices this site keeps

`/Users/nonarkara/Projects/_reference/DESIGN-PRINCIPLES.md` is the law. A repo may keep a named
choice here with its reason, never against L1, L9, L10, L12, L13 or L14. `ANTI-SLOP.md` holds the
per-screen limits; the tokens below live in `src/styles.css` `:root`.

## Surfaces
- Home: landing. Rankings, map, city scorecard: dashboard. Methodology, essay, history: report.

## Type: three families (L16 allows two; this is the named exception)
- **Jost** for display, **Source Sans 3** for text, **JetBrains Mono** for tabular data only.
  Reason: the score tables need a monospaced numeral column that does not jitter, and the mono
  face never appears outside data.
- Thai, Chinese, Korean and Japanese replace the family for their locale (IBM Plex Sans Thai,
  Noto Sans SC/KR/JP). They substitute; they never add a family. Thai faces are non-looped.
- Sizes come only from `--fs-micro` 11 · `--fs-small` 13 · `--fs-body` 16 · `--fs-lead` 18–20 · `--fs-title` 20–28 · `--fs-head` 24–36 · `--fs-display` 32–48 · `--fs-banner` 36–72 ·
  `--fs-hero`. A literal `font-size` fails `test/design-tokens.test.mjs`.

## Colour
- One accent: amber (`--accent-amber`, text form `--accent-amber-text`). It means "look here".
- Tier colours cyan / red / blue are one categorical data scale for Alpha / Beta / Gamma and are
  always paired with the tier word. Approved exception; never collapse them to amber.
- Pillar tints are data colours for the five pillars. Nothing else gets a hue.
- Alpha shades of ink and cream use `--ink-NN` / `--cream-NN`, never a new `rgba()`.

## Shape and depth
- Radius 0 everywhere. No drop shadows; separation is a rule, an inset hairline or space.
  Focus rings are the only outline that glows.

## Motion
- 300 ms ceiling (`--dur-fast|base|slow`), transform and opacity only, every animation stops
  under `prefers-reduced-motion`. The live ticker is the one permitted loop.

## Ground and rich moments
- Light cream ground. One dark band allowed: the spider / allocator.
- At most two rich moments per page: home = launch photograph + spider; city = hero photograph.

## Layers and space
- z-index only from `--z-*`. Spacing from the 4 px `--space-*` scale.
- Dense text controls may be 32 px tall; an isolated primary action is 44 px.

## Before any UI change
1. Fill the DESIGN-PRINCIPLES Part 5 brief in the PR body (the template asks for it).
2. `npm run check:design` must pass; the pre-commit hook runs the fast half.
3. A different agent audits the result (Part 4 table) before merge. The builder is not the auditor.
