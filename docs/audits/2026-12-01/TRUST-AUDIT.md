---
updated: 2026-12-01
drafted_by: codex/gpt-6.2-sol
reviewed: false
---

# Trust audit, first pass

Baseline: main at `0e6744bb87c156714bc719802a94d9f068103ead`.
GitHub reported the branch protected. The existing local lessons edit was
left outside the release candidate.

## Publication

The capital/livability scatter had copied 15 SLIC scores, 14 of which
differed from the current edition. The chart now joins to published ranked
cities by stable ID. A browser check inverted all 15 rendered y positions
and obtained the published scores at 390, 1024 and 1440 px. The Bangkok
methodology example also published obsolete Creative and Community scores;
it now explains what the two pillars measure without restating edition values.
No scores, ranks, source registers or publication dates changed.

## Traffic and paper

The public traffic API snapshot at 09:08 UTC reported 2,155 first-party
sessions over 44 days with records, equal to the sum of its country buckets.
That is separate from 1,742 historical records across 106 days with records
in a 224-day span. Neither number estimates unique people or fills gaps.
The focused traffic suite passed, including its local SQLite trigger checks.
Production was not written to; restore and idle-retention behavior still
require a staging rehearsal.

The live English technical PDF metadata lists Poon first and Non second.
The generator already acknowledges Vichate Tantiwanich. The site-wide
credit for the index and the citation for the technical paper are different
things and should remain clearly distinguishable. This pass did not
verify the retrospective's external claims or replace the paper.

## Inherited work

- PR #21: four successful checks at head `5712fcd` on inspection. The
  current main lockfile audit reported zero known advisories. Test the
  dependency candidate in its own worktree before merge.
- PR #16: its October 26 verify failure was a dependency audit, not a
  visual result. The draft now has merge conflicts. Review any remaining
  layout proposal against current About, without importing old build output.
- Still queued: provenance-only edition workflow, full reader journey and
  independent MSH review, legacy-sheet access review, staging D1 restore
  and edge rollback, and retrospective/citation verification.
