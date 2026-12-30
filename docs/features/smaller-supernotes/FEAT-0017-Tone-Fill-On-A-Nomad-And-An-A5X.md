---
type: "[[feature]]"
id: FEAT-0017
title: "Tone Fill works on a Nomad and an A5X"
status: done
phase:
owner: user:edwin
created: 2026-12-29
updated: "2026-12-30"
reviewed_by: "round 1: two independent-reviewer sessions; round 2: one (all claude-opus-5-6), clean context"
review_date: "2026-12-29"
review_verdict: "approved"
review_round: "2"
acceptance_exception: "Only a Nomad or an A5X can show this on a tablet, and Edwin has neither. The tests lay out every page at both sizes."
source: ["Edwin, 2026-12-29, 19:01, said in the Comic Panels session and passed on by it: \"Can you make sure none of the other plugins would have issues when running them on the nomad (or A5X)?\""]
goal: "Someone with a smaller Supernote can reach every setting of Tone Fill, and a fill fits their page."
requirements: []
tasks: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]", "[[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]]", "[[TASK-0115-The-Pages-Behind-A-Row-Have-A-Band-Of-One-Line]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
related: ["[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
---

# Tone Fill works on a Nomad and an A5X

## Goal
Someone with a Nomad or an A5X can use every page of Tone Fill. Both have a smaller screen than Edwin's A5 X2, and pages of 1404 × 1872 pixels.

## Scope
- [[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]: go through the checklist for a smaller Supernote, and mend what is wrong.
- [[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]]: the tests the review found missing.
- [[TASK-0115-The-Pages-Behind-A-Row-Have-A-Band-Of-One-Line]]: more room for the rows on the pages behind a row.

Out of scope: a tablet held sideways ("There is no need to consider sideways for these pages", Edwin, 2026-12-29), and smaller text or buttons. On a smaller screen a page may scroll (Edwin, 2026-12-17).

## Acceptance
- [x] At 749 × 998 units (Nomad) and 994 × 1325 (A5X), upright, every row of every page can be reached, and nothing passes the right edge or lies over something else.
- [x] A fill on a page of 1404 × 1872 pixels is worked out from that page's own size.
- [x] At 1024 × 1365 units (A5 X2) no page is laid out differently than before, except for a fault that is named in the task, or a change Edwin asked for ([[TASK-0115-The-Pages-Behind-A-Row-Have-A-Band-Of-One-Line]]).

On an A5X a page pixel is a third larger, so the same tone comes out a third coarser there; the task has the sizes.

Edwin has neither tablet, so this is checked in tests on the Mac and by reading the code. What only a real Nomad or A5X can show is listed in the task.

## Verification
- `npm test`, 2026-12-29: 23 suites and 1165 tests, 0 failed. The type check and the lint are clean.
- No fault was found. The only code of the plugin that changed is the band of the pages behind a row, which Edwin asked for ([[TASK-0115-The-Pages-Behind-A-Row-Have-A-Band-Of-One-Line]]). The new test file `__tests__/smaller-screens.test.tsx` lays out every page at the three windows.
- The layout in that test is an estimate, compared with a screenshot of Edwin's A5 X2 in [[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]. Nobody has run Tone Fill on a Nomad or an A5X.

## Review
Round 1, 2026-12-29, on c6890c3, two reviewers with a clean context. **Changes requested**, because of tests. Neither found a fault that a user would notice.

| Claim | Verdict |
|---|---|
| Every row can be reached on a Nomad and an A5X, and nothing is cut or overlaps | holds, within the test's estimate of the layout; open drop-downs were not laid out |
| A fill on a page of 1404 × 1872 pixels is worked out from that page's own size | holds, by reading the code |
| On the A5 X2 nothing is laid out differently | holds: no code of the plugin changed |
| The checklist was gone through | holds for what the reviewers checked; dragging was not checked again |
| The layout test fails when something no longer fits on a Nomad | holds: wider controls, higher rows and larger sample boxes each made tests fail |
| TST-0001 fails when the page's own size is not used | **refuted**: with 1920 × 2560 in its place, every test the reviewers ran passed |

[[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]] adds the missing tests, also for what the reviewers noted besides: open drop-downs, settings other than the first ones, and text over a control.

Round 2, 2026-12-29, on 884ccde, one reviewer with a clean context. **Approved.** The refuted claim is fixed: tests now check the size `readCurrentPage` returns, the size a fill is worked out from, and the page handed to the drawing. The reviewer read the tests and ran them (115 passed), but did not put the faults in again, because a hook refused the write. That each test fails with its fault is recorded by the author in [[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]].

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> May I commit the new rules in CLAUDE.md, with sideways added?
> → Accept — option 1: Yes, commit both, and make the rule say upright and sideways (proposed)
