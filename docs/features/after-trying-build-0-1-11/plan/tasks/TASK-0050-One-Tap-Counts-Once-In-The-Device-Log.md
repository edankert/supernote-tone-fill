---
type: "[[task]]"
id: TASK-0050
title: "One tap counts once in the device log, also when it changes two groups of settings"
status: done
phase:
owner: agent:claude
created: 2026-12-17
updated: 2026-12-17
source: ["Independent review of FEAT-0005, round 1, 2026-12-17"]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0028-A-Tap-Answers-At-Once]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# One tap counts once in the device log, also when it changes two groups of settings

## Definition of Done
- [x] On Edge tone's Tone page, a tap on a preset counts as one tap in the device log's "screen: tap to result <ms> ms, <n> taps" line, not two. Today `App.tsx` (about lines 937 to 940) calls `pickPreset(v)` and then `changeEdge(...)`, and each logs a tap.
- [x] Every other choice handler on the screens that makes two state updates for one tap (for example Edge tone's Pattern row, about lines 943 to 947: `change(...)` then `changeEdge(...)`) also counts one tap.
- [x] A unit test fails if one tap that changes both the shared settings and Edge tone's own settings is counted twice. Put the counting rule where a test can reach it (`src/plan.ts`), if it is not there already.
- [x] What the screen shows and what Fill draws do not change.
- [x] `npm test` and `npx tsc --noEmit` pass; the new test was seen to fail with the fix undone, then the fix restored.

## Steps
- [x] Find where a tap is logged and counted (TASK-0028's code).
- [x] Make one tap log once, whatever number of state updates it makes.
- [x] Add the test; break the fix once and see it fail.

## Outcome
A tap on a preset (and on Edge tone's Pattern row) now counts once in the "tap to result" line. The cause: each of the two state updates pushed its own `Date.now()`, a millisecond or more apart, and the count used distinct times, so one tap looked like two. `oneTap` in `src/plan.ts` now fixes the time for the changes one tap makes, and `noteTap` pushes that time; `tapsWaitingCount` counts the distinct times. `App.tsx` wraps the two handlers (Style and Pattern on Edge tone) in `oneTap`. The screen and Fill are unchanged.

The new test in `__tests__/plan.test.ts` ("counts one tap once in the device log ...") failed with `noteTap` pushing the clock time instead of the tap's time (expected 1 tap, received 2), and passed with the fix restored. `npm test`: 558 passed, 0 failed (5 suites). `npx tsc --noEmit`: no errors.

## Acceptance checks reopened
None: only the count in the device log changes.

## Notes
Found by both reviewers of FEAT-0005 on 2026-12-17 (round 1). It is code this feature changed, so it is fixed here, not filed (`tools/instructions/QUALITY.md`, "A finding is fixed in the feature that caused it").
