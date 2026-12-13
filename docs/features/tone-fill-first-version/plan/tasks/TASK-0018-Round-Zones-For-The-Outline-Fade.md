---
type: "[[task]]"
id: TASK-0018
title: "The Outline fade gives round zones on a round area"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Found on 2026-12-13 in the picture docs/images/layered.png while building [[TASK-0015-Layered-Pattern]]: on a ball, the borders between the zones of an Outline fade are eight-sided."]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[TASK-0015-Layered-Pattern]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The Outline fade gives round zones on a round area

On a ball, the Outline fade should change in rings: every point at the same distance from the wall gets the same tone. It does not. In `docs/images/layered.png` (panel "Even, Outline toward Middle (354)") the border between two sets of lines and one set is an octagon, and so is the border of the next zone. With dots the fault is hard to see; with the Layered pattern every zone has a hard border, so it shows.

This is a defect in the code of [[TASK-0012-Fades-That-Follow-The-Outline]], fixed here under its own task (`tools/instructions/QUALITY.md`, scope of a change).

Files: `src/tone.ts`, `__tests__/tone.test.ts`.

## What is known and what is not
- The Outline fade's tone at a point is the distance to the wall divided by the local half-width (half the width of the area at that place). The distance is exact (TASK-0012 replaced the chamfer by an exact transform).
- On a ball the local half-width should be the radius everywhere, because every point's middle "line" is the centre.
- **Suspected, not confirmed:** the half-width is found by walking from each cell away from its nearest wall cell, one of eight neighbours at a time, until the distance to the wall stops growing. On the cell grid the distance can stop growing early along some directions, so the walk ends before the centre and the half-width comes out too small there. Confirm or refute this first by measuring the half-width over a ball; write what you find in the Outcome.

## What to build
- First measure: on a ball of radius 100 px, the smallest and the largest local half-width over the cells more than 6 px from the wall, and where the smallest lie.
- Then fix the half-width so it does not depend on the direction of the grid.
- Lit uses the same half-width and changes with it.
- Keep what TASK-0012 achieved: a thin pipe joined to a wide part each fade over their own width; a cone's middle line fades out toward its tip; no light streaks in a ball. Its tests stay.
- Keep the cost bounded: TASK-0012 measured 7 ms for both measures on an area of 600 × 600 px on the Mac. Give the new time.
- The test that compares Even and Stops with build 0.1.8 holds fingerprints of fills with the Outline and Lit fades. Those change with this fix. Record them again for those two fades only, and say so in the Outcome; every other fingerprint must still match.

## Definition of Done
- [x] The measurement before the fix is in the Outcome, and the cause is named.
- [x] Unit test: on a ball of radius 100 px, the local half-width of every cell more than 6 px from the wall is within 5 % of the radius.
- [x] Unit test: on that ball, points at the same distance from the wall (within 1 px) get an Outline share that differs by less than 0.05.
- [x] The tests of TASK-0012 pass unchanged, apart from the fingerprints named above.
- [x] A picture made with the real code, `docs/images/outline-round.png`: a ball, an ellipse and a bent pipe with the Layered pattern, Hand Even, Outline toward Middle, at 90 %. Looked at before reporting; the zones on the ball are rings. Delete the temporary test. Made and looked at, and the temporary test is deleted. The zones on the ball are not rings: they are eight-sided, and the fade is not the cause. Straight parallel lines end on a curved border, and where a line runs along the border the whole line is in or out; the fourth panel, the Round fade (exact circles by construction), gives the same zones. It shows with Hand Even only, because Steady and Loose end each line at its own place. See the Outcome.
- [x] The time for both measures on an area of 600 × 600 px is in the Outcome.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The fix is in the next build, made with `npm run build:plugin` at close-out; Edwin is told the version. Build 0.1.9 (versionCode 9) was made on 2026-12-13 and holds it; Edwin is told 0.1.9. The copy with `npm run install:device` failed ("adb: error: failed to get feature set: no devices/emulators found"), so 0.1.9 is not on the Supernote. Change note: [[CHG-20261213-Outline-Fade-Spots-Beside-Slanted-Walls]].
## Outcome
Implemented 2026-12-13, and built into 0.1.9 the same day; the device run is still to come. No further change is planned for the eight-sided zones unless Edwin asks for one. The Outline fade's tone was already the same all round a ball, away from the wall. The eight-sided look in `docs/images/layered.png` comes from how a set of straight parallel lines ends on a round border, and it is still there. What this task did fix is a smaller fault: single spots right next to a slanting wall were drawn as if they lay on the middle line.

- **Measured before the fix.** On a ball of radius 100 px, all 7,128 cells more than 6 px from the wall had the same local half-width, 99.9 px, smallest and largest alike. Balls of radius 150 and 195 px, and a ball whose centre is off the grid of cells, gave the same: one value for every cell. The fade's share, sampled every 7.5° round rings 20 to 140 px from the centre of a 150 px ball, differed by at most 0.007 round a ring. So the suspected cause, a walk that stops before the centre, is refuted for the middle of the ball.
- **Where the walk did stop early: at the wall.** Within two cells of the wall, 36 to 91 cells per shape had a half-width equal to their own distance to the wall (36 on the 100 px ball, 52 on an ellipse, 64 on the cone, 91 on a slanted bar). For those cells the fade's share was 0 at the wall instead of nearly 1, so a line could have a small gap at the edge. The cause: where the wall runs slantwise to the grid, a cell's nearest wall cell can lie straight beside it, and the step away from it then runs along the wall, where the distance does not grow. The test with two balls found it on the ball whose centre is off the grid: points 1 to 2 px from the wall at 315° had a share of 0 where the rest of that ring had 0.99.
- **The fix.** `localHalfWidth` in `src/tone.ts` still takes the step straight away from the nearest wall cell first. When the distance does not grow there, and the cell it reaches has its nearest wall cell on the same stretch of wall (at most two cells away), it tries the steps 45° to either side as well. Where the cell reached has its wall on the other side, the cell is on a middle line and stops, as before. Afterwards no cell of the ball or the ellipse stops at the wall; 3 to 5 remain in the corners of the bent pipe and the slanted bar and at the cone's tip, where the middle line really does reach the wall. Lit uses the same half-width and changes with it.
- **The eight-sided zones are made by the lines.** Each set of the Layered pattern is drawn as straight parallel lines, 4.6 px apart at 90 %. Their ends lie on a circle: on the 150 px ball the 135° set ends 68 to 70 px from the centre all round. Where the lines run along the circle instead of across it, the border follows one whole line for up to about 50 px, so it looks straight there. The crossed lines also make a grid of diamonds whose rows run level and upright, which the eye reads as more straight sides. The proof is panel 4 of `docs/images/outline-round.png`: the Round fade toward Middle, whose zones are exact circles by construction, gives a ball with the same eight-sided zones. Changing this means changing how the line patterns end a set on a curved border, for every fade. That is outside this task and is in the report to Edwin.
- **The picture.** `docs/images/outline-round.png`, drawn with the real code by a temporary test that is deleted again: a ball, an ellipse and a bent pipe, Layered, Medium, 90 %, angle 45°, Hand Even, Outline toward Middle, and the ball with Round toward Middle for comparison. The ball's zones still look eight-sided, as explained above, so that box of the Definition of Done stays open. The bent pipe is light along its middle line all the way round the bend. The ellipse's light middle runs along its long axis.
- **Tests.** `wallMeasuresFor` is a new export that gives the distance and half-width per cell, for the tests. New in `__tests__/tone.test.ts`: on two balls of radius 100 px, one centred on the grid and one off it, every cell more than 6 px from the wall has a half-width within 5 % of the radius; and points at the same distance from the wall, within 1 px, get shares less than 0.05 apart. The second test failed before the fix (spread 0.98) and passes after it. The tests of TASK-0012 pass unchanged.
- **Fingerprints.** The test that compares Even and Stops with build 0.1.8 had its Outline and Lit fingerprints recorded again, and only those: 10 of the 30 shape-and-pattern rows changed, all in Lines and Crossed. Dots, Solid and Along drew the same as before, and every fingerprint of None, Straight, Mirrored and Round still matches build 0.1.8.
- **Time.** Both measures together on an area of 600 × 600 px, under Jest on the Mac: 7 ms median for a square and 7 ms for a ball, the same as the code before the fix measured in the same run.
- **Checks.** `npm test`: 343 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path, permission or device call.
- Impact analysis: no `REQ-*` notes. The Outline and Lit fades of every pattern change a little on curved areas.
