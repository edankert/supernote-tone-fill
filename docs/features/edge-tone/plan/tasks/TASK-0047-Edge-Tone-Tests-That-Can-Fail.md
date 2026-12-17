---
type: "[[task]]"
id: TASK-0047
title: "Edge tone tests that can fail: the Shape tone patterns, the band widths and a test comment"
status: done
phase:
owner: agent:claude
created: 2026-12-17
updated: 2026-12-17
source: ["Independent review of FEAT-0003, round 1, 2026-12-17"]
parent: "[[FEAT-0003-Edge-Tone]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Edge tone tests that can fail: the Shape tone patterns, the band widths and a test comment

## Definition of Done
- [x] The test 'is not a pattern of Shape tone' (`__tests__/tone.test.ts` near line 2912) checks Shape tone's real list of patterns, the one its Tone page offers (from `src/plan.ts`), not a list the test writes itself. It fails if Strokes is added to Shape tone's patterns.
- [x] A test draws a real band with Narrow and with Wide, as the Medium test does ('puts tone only on the right of a vertical line with the arrow right: 0.5 at 30 px, none from 60 px'), and checks the tone ends at about 30 px and about 120 px. It fails if `EDGE_WIDTH_PX` is ignored by `findEdgeBand`.
- [x] The comment at `__tests__/plan.test.ts` line 2025 says what the test checks: with the 'all' rule the user's own untagged line is also in the removal list, so it does not say "the line itself stays".
- [x] `npm test` and `npx tsc --noEmit` pass; each new or changed test was seen to fail with its guard broken, then the guard restored.

## Steps
- [x] Rewrite the Shape tone pattern test against the exported list.
- [x] Add the Narrow and Wide band test beside the Medium one.
- [x] Correct the comment.
- [x] Break each guard once, see the test fail, restore it.

## Outcome
The Shape tone test now checks `PATTERN_CHOICES` from `src/plan.ts` (the six patterns, no strokes) and that each draws marks. Broken by adding Strokes to `PATTERN_CHOICES`: it failed on the list comparison. A new test in the Edge tone group draws a real vertical line with Narrow and Wide and checks the tone ends at about 30 and 120 px. Broken by making `findEdgeBand` use the Medium width (`const W = EDGE_WIDTH_PX.medium` in `src/tone.ts`): it failed with tone present at 35 px for Narrow. The comment in `__tests__/plan.test.ts` now says the 'all' rule also removes the user's untagged line. Guards restored, `git diff src` empty. `npm test`: 5 suites, 544 tests passed; `npx tsc --noEmit` clean.

## Acceptance checks reopened
None: only tests and a test comment change. The plugin draws the same marks.

## Notes
Found by both reviewers of FEAT-0003 on 2026-12-17. The first test asserted only that a literal array it built did not contain `strokes`, so it could never fail. Criterion 3 of FEAT-0003 ("about 30, 60 and 120 px") was tested only through the table `EDGE_WIDTH_PX`, and only Medium on a drawn band.
