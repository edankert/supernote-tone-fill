---
type: "[[task]]"
id: TASK-0048
title: "A cast shadow test for a box"
status: done
phase:
owner: agent:claude
created: 2026-12-17
updated: 2026-12-17
source: ["Independent review of FEAT-0004, round 1, 2026-12-17"]
parent: "[[FEAT-0004-Shadows-And-The-Light]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A cast shadow test for a box

## Definition of Done
- [x] A unit test lassoes a closed square (a box) lit from ↖ with Cast, and checks the tone lies only outside the square, below and to the right, within the Width, and none inside. Its name says "box".
- [x] It fails with the own-wall guard in `castS` broken (`wall[q] === 1` changed), and passes with it restored.
- [x] `npm test` and `npx tsc --noEmit` pass.

## Steps
- [x] Add the test beside "puts the cast tone of a closed circle lit from ↖ only outside it…" in `__tests__/tone.test.ts`.
- [x] Break the guard once, see the test fail, restore it.

## Outcome
Added "puts the cast tone of a closed box lit from ↖ only outside it, below and to the right within the Width, and none inside" in `__tests__/tone.test.ts`, after the circle test. With the own-wall guard broken (`wall[q] === 1` changed to `=== 7` in `castS`) it failed: a tone cell lay inside the box. Guard restored, `git diff src` empty. `npm test`: 5 suites, 544 tests passed; `npx tsc --noEmit` clean.

## Acceptance checks reopened
None: only tests and a test comment change. The plugin draws the same marks.

## Notes
Found by both reviewers of FEAT-0004 on 2026-12-17: its criterion 8 names a ball, a box and an open line, and no test covered a box. A box has straight walls and corners, which a circle does not.
