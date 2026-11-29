---
updated: 2026-11-29
drafted_by: codex/gpt-6.2-sol
reviewed: false
---

# Agent release audit

Reviewed main at `047e7d9`, open pull requests and the Math Integrity run
`45632772016`. The November 25 release was live, but its GitHub check failed:
the rescore changed the publication date and invalidated the derived publication
month and evidence summary. A local release run did not exercise that CI step.

| PR | Disposition |
| --- | --- |
| #19 | Port the no-op clock fix to current main. Compare the canonical payload apart from edition bookkeeping, preserve the exact file on a no-op, and fail CI on a rescore diff. Test that an input change creates one edition and replay keeps its changelog. |
| #21 | Leave the grouped dependency bump unmerged. Its recorded failure has the same clock symptoms, not a demonstrated dependency regression. Rebase after main is green, install from its lockfile, and rerun Math Integrity and browser/payload checks before deciding. The current lockfile audit reported no known advisories. |
| #16 | Do not transplant the old generated bundle. The live About asset now uses the keyed 128 px thumbnail. Untrack the two unused root copies, retain the generator inputs, and review the draft's separate unboxing proposal on current About screenshots. |
| #10 | The current inbox files are byte-identical to the draft's redacted inputs, and main has the contact scanner. Do not merge the older generated corpus. Older Git history was not purged. |

The Thailand editorial comparison printed old SLIC ranks and scores for
Bangkok, Singapore and Shanghai. These cells now read the publication;
the other columns and published dataset are unchanged. The release browser
gate compares all three displayed rank/score pairs with the bundle. Shorter
opening copy in five locales replaces the obsolete build-status note while
keeping the estimated-score and provisional-entry distinctions. In the first English Chromium comparison,
the results began at 638 to 508 px on phone, 581 to 477 px on tablet,
and 427 to 323 px on desktop (live baseline to candidate, same viewports).

## Next release controls

1. Agree on a protected-main policy that requires Math Integrity and preserves
   an explicit maintainer recovery path. As checked, GitHub reports the branch
   as unprotected with no applied rules. Test the policy with a deliberately
   failing PR before treating it as a release control.
2. Keep dependency upgrades separate from editorial and scoring changes.
   Run the complete browser gate on the exact candidate and distinguish
   report-only security scans from enforced checks.
3. Audit one reader path end to end: find a city, compare it, explain its
   published score, then follow its source. Measure phone scroll and keyboard
   order before reorganizing the results filters or typography.
4. Rehearse traffic database recovery and edge rollback in staging. Keep
   historical records and live sessions separate, and do not present either
   as verified unique people.
5. Define a reviewed workflow for publishing provenance-only corrections.
   Rescore compares the candidate to its input snapshot; a provenance edit
   already in that snapshot does not, by itself, create a scoring edition.
   Newer registered dates still require an explicitly approved edition date.
