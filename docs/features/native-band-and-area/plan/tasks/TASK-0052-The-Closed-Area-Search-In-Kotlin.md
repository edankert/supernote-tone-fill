---
type: "[[task]]"
id: TASK-0052
title: "The closed-area search in Kotlin, giving the same cells as the JavaScript"
status: done
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "M"
due: ""
depends: ["[[TASK-0051-A-Small-Native-Package-In-The-Build]]"]
blocks: ["[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The closed-area search in Kotlin, giving the same cells as the JavaScript

Shape tone looks for the closed area again on every tap on Close gaps or Inner shapes, and on the tablet that takes 1.6 to 2.7 s for an outline of 872 points ([[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]). This task writes that search, `findInside` in `src/tone.ts`, in Kotlin. It also gives the band of [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]] its enclosed areas, since `findEdgeGround` calls `findInside`.

## Definition of Done
- [x] A plain Kotlin object with no Android types (as `InkCells` in Perspective Guides) does the steps of `findInside`: the grid and its margin, each stroke drawn as ink at its own width (`drawStroke`), the ink grown by Close gaps (`growSquare`), the outside and each enclosed area labelled, small areas turned to ink, the depth of each area, and what Inner shapes Fill, Skip and Each keep. The steps and constants follow the JavaScript one to one; a comment in the Kotlin names the JavaScript function each part copies.
- [x] The module's method takes the strokes (points and widths), the page size and the options, runs on its own thread, and answers through a promise with the grid's size and origin, the cells kept, the area count, and what Each needs to cut its parts. It also gives the time spent in Kotlin.
- [x] A pure function in `src/tone.ts` turns that answer into the same `Region` that `findInside` returns, parts included. jest tests it.
- [x] **The answer is small enough to unpack quickly.** On the Mac, under Hermes if possible, the time JavaScript takes to unpack the answer for the 872-point outline and for the page-long line is measured and written in Notes. Packing: bitsets for yes-or-no grids, runs (a value and how many cells in a row have it) for labels. Unpacking should cost a small part of the time the module saves.
- [x] **A fixture shared by jest and JUnit,** as Perspective Guides' TASK-0102 did it. A checked-in file under `android/app/src/test/resources/` holds several inputs (a closed outline; one with a small gap, with Close gaps Off, Small and Large; nested shapes with Inner shapes Fill, Skip and Each; a stroke wider than the gap) and the JavaScript's answer for each as a hash and a count of cells. A jest test fails if the JavaScript no longer gives that answer; a JUnit test fails if the Kotlin does not. An environment variable regenerates the file after a deliberate rule change, as `UPDATE_INK_FIXTURE=1` does there.
- [x] JUnit tests also check the edges: an outline at the page's edge, a gap exactly the Close gaps width, an area of just under and just at the smallest area kept.
- [x] Breaking the rule once in Kotlin (for example the smallest area by one cell) makes a JUnit test fail; this is tried once and restored, and written in Notes.
- [x] `cd android && ./gradlew :app:testDebugUnitTest`, `npm test`, `npx tsc --noEmit` and `npm run lint` pass. [[TST-0001-Unit-Tests]] lists the new tests and counts, and covers [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]. Evidence: On 2026-12-24 at 8d4fe9c, `npm test` ran 22 suites and 1056 tests with 0 failed, and `npx tsc --noEmit` and `npm run lint` were clean. The JUnit run of 2026-12-23 13:16 (`android/app/build/test-results/testDebugUnitTest/`) had 43 tests and 0 failed, and nothing under `android/` changed after it (last commit ba7cb28). [[TST-0001-Unit-Tests]] now lists the area tests and covers FEAT-0010.

## Notes
- The screen does not call the module yet; [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] does.
- JavaScript numbers are 64-bit floats. Use `Double` in Kotlin where the JavaScript does arithmetic on coordinates, and `Int` only where it works on whole cells, so rounding is the same.

## Outcome
Shape tone's closed-area search now exists in Kotlin and gives the same cells as the JavaScript on every case of a shared fixture. The screen does not call it yet; [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] does. Nothing was built into a package or run on the tablet.

What was added:
- `android/app/src/main/java/com/tonefill/ToneFillArea.kt`: a plain Kotlin object with no Android types. It copies `findInsideBoth`, `drawStroke`, `growSquare` and `areaPart` of `src/tone.ts` step by step, with a comment naming each. Like `findInsideBoth` it searches once and finishes the region twice, for `underInk` true and false (TASK-0057).
- `ToneFillGridModule.kt`: the method `findInside(points, counts, widths, pageWidth, pageHeight, closeGaps, inner)` runs on its own thread and resolves `{ms, under, off}`. Each side is `{status: "ok" | "open" | "nothing"}` and, for ok, `cols, rows, originX, originY, left, top, right, bottom, count, areas, cells` (base64 bits) and, for Inner shapes Each, `parts` with the same fields on each part's own grid. `ToneFillNative.VERSION` is now 2 because the module's answers gained a shape.
- `src/tone.ts`: `insideFromNative(side)` turns one side into the `InsideResult` that `findInside` gives, parts included; `unpackBits` reads the bits; the types `NativeInside`, `NativeInsideSide` and `NativeRegion` describe the answer.
- `__tests__/area-fixture.test.ts` and `android/app/src/test/resources/area-fixture.txt` (29 cases, 58 expected answers: closed circle, small, medium and large gaps with Close gaps Off, Small and Large, a stroke wider than its gap, nested squares and a face with Inner shapes Fill, Skip and Each, outlines cut by the page's edge, the 872-point outline, no lines, one point, an open line). `UPDATE_AREA_FIXTURE=1 npx jest __tests__/area-fixture.test.ts` rewrites the file after a deliberate rule change. `android/app/src/test/java/com/tonefill/ToneFillAreaTest.kt` reads the same file.

Readings chosen:
- The module cuts the Each parts itself and sends them, instead of sending labels as runs for JavaScript to cut. The note offered runs for labels; sending finished parts means JavaScript does no cutting at all, and the bytes are about the size of the part grids.
- The module answers both ink rules in one call, since `findInsideBoth` does the search once for both.
- Close gaps and Inner shapes cross the bridge as their names, and Kotlin maps them to 0, 2 and 5 cells, so the constant lives on both sides and the fixture checks it.

The answer is small enough to unpack. On the Mac, `unpackBits` under Hermes (the `hermes` binary in react-native's sdks) took a median of 2 ms for the 872-point outline (59,180 cells, 9,864 base64 characters) and 19 ms for a page-long outline (547,589 cells, 91,268 characters, a closed loop of 1,594 points). Node with its JIT took under 1 ms for both; Node with `--jitless` took 2 and 18 ms, as Hermes did. If the tablet is about 29 times slower than the Mac on the same engine (the figure measured for the band), the unpack there would be about 60 ms and 0.55 s, against 1.6 to 2.7 s saved for the 872-point outline. The page-long case is a whole-page closed loop, a bigger grid than a closed area in a real fill; the tablet run in TASK-0055 gives the real figure.

Breaking the rule once: `MIN_AREA_CELLS` was changed from 4 to 5 in `ToneFillArea.kt`. `ToneFillAreaTest.anAreaOfJustUnderAndJustAtTheSmallestAreaKept` failed (1 of 10 tests), and the constant was restored; the 10 tests then passed. The shared fixture did not fail for this change, because none of its cases has an area of exactly 4 cells; the hand-built test covers it.

Results:
- `cd android && sh ./gradlew :app:testDebugUnitTest` (with `JAVA_HOME` set to Android Studio's runtime): 10 tests, 0 failed (ToneFillAreaTest 8, ToneFillNativeTest 2).
- `npm test`: 7 suites, 614 tests, 0 failed (33 of them in `area-fixture.test.ts`). `npx tsc --noEmit`: no output. `npx eslint src App.tsx index.js __tests__`: no output.

Fix after CI failed on Node 20: sine and cosine differ in their last digits between Node versions, so the fixture's generated coordinates did not match the file written on the Mac. `fixtureCases` now rounds every coordinate and width to 3 decimals before they are used for the expected answers and written to the file, so the inputs are exact numbers on every platform. `area-fixture.txt` was regenerated; JavaScript and Kotlin still check the same answers.

Left open: [[TST-0001-Unit-Tests]] does not list the new tests yet (the closer adds them), and `npm run lint` was not run because it also scans `tools/`, where it already fails; the same lint over the code folders is clean.

## Close-out, 2026-12-24
The comparison on the tablet logged "differ 0" for seven areas ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]], Notes).
