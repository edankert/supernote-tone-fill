---
type: "[[task]]"
id: TASK-0053
title: "The band beside the lines in Kotlin, giving the same cells as the JavaScript"
status: backlog
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "L"
due: ""
depends: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]"]
blocks: ["[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[FEAT-0008-Tone-Fill-1-0-1]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The band beside the lines in Kotlin, giving the same cells as the JavaScript

Edge tone takes 29.5 s on the tablet to find the band beside a page-long line, and 4.0 s more for "band's share" ([[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]). This task writes the slow part of `findEdgeGround` in `src/tone.ts`, and the per-cell loop of its `bandFor`, in Kotlin. The rules that place the marks stay in JavaScript.

## What moves and what stays
The slow part works over every cell of the grid round the lines, 602,276 cells for the long line:
- **Moves to Kotlin:** the pieces of the lines; the cells each piece crosses; the two sweeps each way that find each cell's nearest piece (about half the time); the distance to the line (`toLine`); the free ends; the enclosed areas, through the Kotlin search of [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] (about a fifth); the ink; per line, the cells next to an enclosed area (Form) or next to the open paper (Cast); for Cast, the strips across the light and each cell's crossing; the share at each cell's centre and the band's cells (about a seventh). From `bandFor`: the share by Boundary and Core at each centre, the cells under the ink next to the band, the count and the bounds.
- **Stays in JavaScript:** the closures the marks ask at points between cell centres, `share` and `distance` on the `EdgeBand`, and `rawShare`, `open` and `castBy` for Solid and Strokes. They read a cell's nearest piece and its eight neighbours, the free ends, the enclosed cells, the ink, the per-line grids above and, for Cast, the strips. So those go to JavaScript, packed; the strips can be rebuilt in JavaScript from the pieces, which is cheap.

## Definition of Done
- [ ] A plain Kotlin object with no Android types does the work listed under "Moves to Kotlin", for Form and Cast, every light, Width and Close gaps, and `underInk` true and false. The steps and constants follow the JavaScript one to one; a comment names the JavaScript each part copies.
- [ ] The module keeps the full grids of the last few bands of this opening, under an id. A second, short method gives the band for one Boundary and Core from a kept id. When the id was dropped, JavaScript gets an error it recognises and works the band out again.
- [ ] A pure function in `src/tone.ts` turns the answers into an `EdgeGround` whose `bandFor` gives the same `EdgeBand` as today, mark for mark. jest tests it with a recorded answer.
- [ ] The size of the answer for the long line and the time JavaScript takes to unpack it are written in Notes, as in [[TASK-0052-The-Closed-Area-Search-In-Kotlin]].
- [ ] **The shared fixture** of TASK-0052 gains band cases: an open curve, a closed outline with an inner fold, two lines that cross, a line with free ends, Form and Cast, light from a side and from the front, Width Narrow and Wide, Boundary Hard and Soft, Core on and off, `underInk` true and false. For each it holds a hash of the band's cells, of the nearest piece at each cell and of the centre shares rounded to 1e-9, and the cell count. jest fails if the JavaScript changes; JUnit fails if the Kotlin differs.
- [ ] A page-long line like ISS-0001's (1594 points, 1134 × 1949 px) is in the fixture, so the largest case is compared too. The Kotlin's time for it on the Mac is written in Notes beside the JavaScript's 0.18 s (Node) and 1.03 s (Hermes).
- [ ] Breaking the rule once in Kotlin (for example the free-end distance, or the order of one sweep) makes a JUnit test fail; tried once and restored, written in Notes.
- [ ] `cd android && ./gradlew :app:testDebugUnitTest`, `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- **Copy the one-pass version.** [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] (ISS-0001's fix (2)) lands before this task: one run of the sweeps gives both the marks' band and the background's band, which differ only at the ink. The Kotlin copies that one pass, and the shared fixture holds a case with both bands (Shade White, Background Dark grey).
- **The same numbers.** Use `StrictMath.pow` and `StrictMath.hypot`: they use fdlibm, as the JavaScript engines do, so the last bit should agree with the JavaScript. `sqrt` is exact in both. Keep the order of operations of the JavaScript, since floating-point sums depend on it. Ties between two pieces at the same distance are settled by the order of the sweep, so the Kotlin sweeps in the same order.
- **Memory.** A kept band is about a dozen arrays of 600,000 cells, roughly 15 to 20 MB. The host keeps a memory budget for each plugin (it logs `PluginMemoryTrim`), so keep few bands, use `Float` or `Int` arrays where the JavaScript's result does not depend on 64 bits, and write the module's peak memory for the long line in Notes.
- The sample on the Tone and Shadow pages (`sampleBand`) is small and stays in JavaScript.
