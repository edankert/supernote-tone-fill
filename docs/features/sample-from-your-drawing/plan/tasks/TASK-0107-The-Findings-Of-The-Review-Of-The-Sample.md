---
type: "[[task]]"
id: TASK-0107
title: "The review of the sample from your own drawing, and what it finds"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, reword the source line and start the reviews\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The review of the sample from your own drawing, and what it finds

## What
Two reviewers who did not write the code check [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] against its notes and its code. What they find in the code of the sample is fixed here, before the feature closes.

## Done when
- [x] Round one is recorded in the feature's note.
- [x] A drag on the sample that comes back to within a tap's distance of its start ends where the finger lifts, and does not count as the first tap of a double tap. `samplePan` in `App.tsx` gets the rule `overviewPan` has: once a drag, it stays a drag. Evidence: the screen test "a drag out and back ends where the finger lifts" fails when the drag flag is taken out of `samplePan`, or when a drag is left as the first tap.
- [x] `__tests__/screens.test.tsx` drives touches on the real screen: a drag on the sample, a drag out and back, a double tap, a tap and a drag on the small picture, a new opening after a drag, and a setting changed after a drag. Each test fails when its part of `App.tsx` is broken. Evidence: six tests under "dragging and tapping on the two boxes (TASK-0107)", and each failed with its part of `App.tsx` broken.
- [x] `sampleLimits` in `src/plan.ts` does not pass one argument per stroke point to `Math.min` and `Math.max`: a stroke of 300,000 points gives its bounds. Evidence: the 300,000-point test in `__tests__/plan.test.ts` gave "Maximum call stack size exceeded" with the old code and passes now.
- [x] A lassoed stroke of a single point is drawn in both pictures, as it is when the screen draws the sample itself, or the note says why such a stroke cannot reach them. Evidence: `pictureMarks` sends it as a line from the point to itself, which `ToneFillPicture.kt` draws as a dot (`isDot`, read in the code, not run on a tablet), and the test in `__tests__/pictures.test.ts` fails with the old filter.
- [x] The test "closes when nothing was drawn (TASK-0104)" failed once in a reviewer's run. Its cause is found and fixed, or the note says what was tried. Evidence: the cause was not found; Outcome below says what was tried.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run, when code was changed. Evidence: 1101 tests in 22 suites, 0 failed, on 2026-12-28.

## Notes
- **What the user sees of the first one:** they drag the sample away, pause, drag it back to where it was and lift. The sample stays on the piece it showed during the pause.
- Two breaks together, or three, in the touch handling and the new opening went unnoticed: 47 of 47 screen tests passed.

## Outcome
The sample now ends on the piece where the finger lifts. `samplePan` keeps a drag a drag, works out the last corner from the place of the lift, and a drag is neither tap of a double tap. `sampleLimits` takes the bounds point by point, and a stroke of one point goes to the pictures as a dot.

- **The flaky test, what was tried:** the code of the test and of `fill` was read, and nothing in them is particular to "nothing was drawn" or waits on a timer after the tap on "Fill". The whole screen file passed six times of six (53 of 53, 48 to 235 s a run), and the test by itself ten times of ten, on both screens. The reviewer's failure message was not available. The test is unchanged.
- **Full run, 2026-12-28:** 1098 passed and 3 failed of 1101. The 3 are time limits in `__tests__/tone.test.ts` (1,113 ms against 1,000, and two against 2,000), run in macOS background mode on a busy Mac. `npx tsc --noEmit` and `npm run lint` pass. Run again at normal speed, all 1101 passed.
- **Not on the tablet:** nothing here was run on the Supernote.
