---
type: "[[task]]"
id: TASK-0057
title: "The band for the marks and the band for the background are found in one pass"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]"]
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---
# The band for the marks and the band for the background are found in one pass

With Shade White and Background Dark grey, Edge tone works out the band beside the line twice: once for the marks and once for the background. On a page-long line that took 58.7 s on the tablet instead of 29.5 s. After this task the band is worked out once, and both bands come out of that one pass. This is fix (2) of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]].

Nothing on the page changes: the marks and the background are the same as in 1.0.0, cell for cell.

## Why there are two bands today
The marks and the background can follow different rules at the ink, the drawn line itself. White marks stay off the ink, and a Dark grey background goes under it (`backgroundUnderInk` in `src/plan.ts`, [[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]). So the 'band' piece in `workOutAny` (`src/plan.ts`) calls `edgeGroundOf` twice, once with `underInk` true and once false. Everything else is the same in both calls: the grid, the sweeps that find each cell's nearest piece of line, the free ends, the enclosed areas and the share at each cell. Only the cells at the ink differ.

## Definition of Done
- [x] `findEdgeGround` in `src/tone.ts` (through `edgeGroundOf` in `src/plan.ts`) can give the ground for `underInk` true and for false from one run of the sweeps. The 'band' piece uses that call when the background has a band of its own (`backgroundUnderInk` is not null), and the single call otherwise.
- [x] A jest test shows both grounds from the one pass are the same as two separate calls give: the same band cells, the same nearest piece at each cell, and shares equal to 1e-9. It runs for Form and Cast, Width Narrow and Wide, and an open and a closed line.
- [x] The one pass on the page-long test line (1594 points) takes well under twice the time of one band on the Mac. The two times are written in Notes.
- [x] **The area too, if the same holds.** The 'area' piece also calls `insideOf` twice when Shape tone's background has an area of its own. If those two areas also differ only at the ink, they come from one pass in the same way, with the same kind of test. If they differ in more than that, Notes says how, and the area keeps its two calls.
- [x] Breaking the one pass once (for example giving the background the marks' ink rule) makes a test fail. This is tried once, put back, and written in Notes.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [x] Read `findEdgeGround` and find where `underInk` is first read. Everything before that point runs once.
- [x] Give the function a way to return both grounds, and use it in `workOutAny`, case 'band'.
- [x] Write the equality test first, against today's two calls, then change the code.

## Notes
- **This lands before [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]].** That task copies the band into Kotlin. If this task lands first, the Kotlin copies the one-pass version and the rule is written once ([[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], "How this feature relates to FEAT-0008").
- Files: `src/tone.ts` (`findEdgeGround`, maybe `findInside`), `src/plan.ts` (`edgeGroundOf`, `workOutAny`), `__tests__/tone.test.ts`, `__tests__/plan.test.ts`.

## Outcome
Edge tone now works out the band once when the background has a band of its own. `findEdgeGround` (`src/tone.ts`) keeps everything before the ink rule once, and the ground it returns has a new `forInk(underInk)` that gives the ground for either rule from the same search. Nothing before the ink rule read `underInk`: the sweeps, the free ends, the enclosed areas (found with `underInk: false` in every case) and the share at each cell were already the same. Only two things differ: which centre cells at the ink are in the band, and the cells added under the ink next to the band. The 'band' piece in `workOutAny` (`src/plan.ts`) now asks `ground.forInk(own)` for the background instead of a second `edgeGroundOf`.

The area too: `findInside` reads `underInk` only in step 9 (after the areas are labelled and kept), so the same holds. `findInsideBoth(strokes, page, {closeGaps, inner})` in `src/tone.ts` does steps 1 to 8 once and gives back a function of `underInk`; `findInside` calls it. The 'area' piece uses it for the marks' area and the background's own area.

Tests (`__tests__/tone.test.ts`, describe "the band for the marks and the band for the background from one search (TASK-0057)"): both grounds from one pass equal two separate `findEdgeBand` calls (same cells, same nearest-line table `toLine`, share and distance on a 3.7 px grid within 1e-9, also area, bounds and area count) for Form and Cast, Width Narrow and Wide, an open line and a closed outline with a ring, either rule first, Soft and Hard Core. `findInsideBoth` equals `findInside` for both rules (Fill, Each, Close gaps, open line, no lines). One test in `__tests__/plan.test.ts` runs the 'band' piece and checks both bands against two `edgeGroundOf` calls.

Notes on the Definition of Done:
- **Timing (Mac, jest, 1594-point wavy line, Form, Medium, upLeft):** one band 297 to 341 ms, one pass for both bands 305 to 335 ms, two separate searches 595 to 697 ms. So the second band costs almost nothing; the test asserts the one pass is under 1.6 times one band.
- **Breaking it once:** making `forInk` return the marks' own rule (`forInk: () => groundFor(ownInk)`) failed three tests (both equality tests and the wider-under-ink test). Put back. Taking the ink rule out of `plainCells` alone changes nothing, because no ink cell has a share above 0 at its centre; the difference between the rules is in the cells added under the ink, so that is what the tests catch.
- **Left as it was:** `fillMarks` (the direct path used by tests) still calls `edgeBandOf` and `insideOf` twice. The screen works through `workOut`, which is the one that matters; `fillMarks` is not on the tablet's path.
- **Waits for the tablet:** the 58.7 s to about 29.5 s check on a page-long line with Shade White and a Dark grey background.

## Close-out, 2026-12-24
The tablet check named under Notes is covered: [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] walked a long line with Shade White and a Dark grey background on the walk on build 1.0.27, 2026-12-24, and the band took 1.7 to 2.5 s.
