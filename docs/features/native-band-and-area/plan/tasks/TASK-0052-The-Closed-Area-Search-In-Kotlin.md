---
type: "[[task]]"
id: TASK-0052
title: "The closed-area search in Kotlin, giving the same cells as the JavaScript"
status: backlog
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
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
- [ ] A plain Kotlin object with no Android types (as `InkCells` in Perspective Guides) does the steps of `findInside`: the grid and its margin, each stroke drawn as ink at its own width (`drawStroke`), the ink grown by Close gaps (`growSquare`), the outside and each enclosed area labelled, small areas turned to ink, the depth of each area, and what Inner shapes Fill, Skip and Each keep. The steps and constants follow the JavaScript one to one; a comment in the Kotlin names the JavaScript function each part copies.
- [ ] The module's method takes the strokes (points and widths), the page size and the options, runs on its own thread, and answers through a promise with the grid's size and origin, the cells kept, the area count, and what Each needs to cut its parts. It also gives the time spent in Kotlin.
- [ ] A pure function in `src/tone.ts` turns that answer into the same `Region` that `findInside` returns, parts included. jest tests it.
- [ ] **The answer is small enough to unpack quickly.** On the Mac, under Hermes if possible, the time JavaScript takes to unpack the answer for the 872-point outline and for the page-long line is measured and written in Notes. Packing: bitsets for yes-or-no grids, runs (a value and how many cells in a row have it) for labels. Unpacking should cost a small part of the time the module saves.
- [ ] **A fixture shared by jest and JUnit,** as Perspective Guides' TASK-0102 did it. A checked-in file under `android/app/src/test/resources/` holds several inputs (a closed outline; one with a small gap, with Close gaps Off, Small and Large; nested shapes with Inner shapes Fill, Skip and Each; a stroke wider than the gap) and the JavaScript's answer for each as a hash and a count of cells. A jest test fails if the JavaScript no longer gives that answer; a JUnit test fails if the Kotlin does not. An environment variable regenerates the file after a deliberate rule change, as `UPDATE_INK_FIXTURE=1` does there.
- [ ] JUnit tests also check the edges: an outline at the page's edge, a gap exactly the Close gaps width, an area of just under and just at the smallest area kept.
- [ ] Breaking the rule once in Kotlin (for example the smallest area by one cell) makes a JUnit test fail; this is tried once and restored, and written in Notes.
- [ ] `cd android && ./gradlew :app:testDebugUnitTest`, `npm test`, `npx tsc --noEmit` and `npm run lint` pass. [[TST-0001-Unit-Tests]] lists the new tests and counts, and covers [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]].

## Notes
- The screen does not call the module yet; [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] does.
- JavaScript numbers are 64-bit floats. Use `Double` in Kotlin where the JavaScript does arithmetic on coordinates, and `Int` only where it works on whole cells, so rounding is the same.
