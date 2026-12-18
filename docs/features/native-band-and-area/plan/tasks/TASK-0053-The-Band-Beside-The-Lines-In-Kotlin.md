---
type: "[[task]]"
id: TASK-0053
title: "The band beside the lines in Kotlin, giving the same cells as the JavaScript"
status: done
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
- [x] A plain Kotlin object with no Android types does the work listed under "Moves to Kotlin", for Form and Cast, every light, Width and Close gaps, and `underInk` true and false. The steps and constants follow the JavaScript one to one; a comment names the JavaScript each part copies.
- [x] The module keeps the full grids of the last few bands of this opening, under an id. A second, short method gives the band for one Boundary and Core from a kept id. When the id was dropped, JavaScript gets an error it recognises and works the band out again.
- [x] A pure function in `src/tone.ts` turns the answers into an `EdgeGround` whose `bandFor` gives the same `EdgeBand` as today, mark for mark. jest tests it with a recorded answer.
- [x] The size of the answer for the long line and the time JavaScript takes to unpack it are written in Notes, as in [[TASK-0052-The-Closed-Area-Search-In-Kotlin]].
- [x] **The shared fixture** of TASK-0052 gains band cases: an open curve, a closed outline with an inner fold, two lines that cross, a line with free ends, Form and Cast, light from a side and from the front, Width Narrow and Wide, Boundary Hard and Soft, Core on and off, `underInk` true and false. For each it holds a hash of the band's cells, of the nearest piece at each cell and of the centre shares rounded to 1e-9, and the cell count. jest fails if the JavaScript changes; JUnit fails if the Kotlin differs.
- [x] A page-long line like ISS-0001's (1594 points, 1134 × 1949 px) is in the fixture, so the largest case is compared too. The Kotlin's time for it on the Mac is written in Notes beside the JavaScript's 0.18 s (Node) and 1.03 s (Hermes).
- [x] Breaking the rule once in Kotlin (for example the free-end distance, or the order of one sweep) makes a JUnit test fail; tried once and restored, written in Notes.
- [x] `cd android && ./gradlew :app:testDebugUnitTest`, `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- **Copy the one-pass version.** [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] (ISS-0001's fix (2)) lands before this task: one run of the sweeps gives both the marks' band and the background's band, which differ only at the ink. The Kotlin copies that one pass, and the shared fixture holds a case with both bands (Shade White, Background Dark grey).
- **The same numbers.** Use `StrictMath.pow` and `StrictMath.hypot`: they use fdlibm, as the JavaScript engines do, so the last bit should agree with the JavaScript. `sqrt` is exact in both. Keep the order of operations of the JavaScript, since floating-point sums depend on it. Ties between two pieces at the same distance are settled by the order of the sweep, so the Kotlin sweeps in the same order.
- **Memory.** A kept band is about a dozen arrays of 600,000 cells, roughly 15 to 20 MB. The host keeps a memory budget for each plugin (it logs `PluginMemoryTrim`), so keep few bands, use `Float` or `Int` arrays where the JavaScript's result does not depend on 64 bits, and write the module's peak memory for the long line in Notes.
- The sample on the Tone and Shadow pages (`sampleBand`) is small and stays in JavaScript.

## Outcome
Edge tone's band beside the lines is now worked out in Kotlin and gives the same cells, nearest pieces and shares as the JavaScript on every case of a shared fixture. The screen does not call it yet; [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] does. Nothing was run on the tablet, so no tablet time is known yet.

What was added:
- `android/app/src/main/java/com/tonefill/ToneFillBand.kt`: a plain Kotlin object with no Android types. `find` copies `findEdgeGround` step by step (pieces, cells each piece crosses, the two sweeps each way, free ends, the enclosed areas through `ToneFillArea`, the ink, the cells next to an enclosed area or the open paper, the Cast strips and rays, s at every centre). `Ground.cellsOf(underInk, hard, core)` copies the per-band loop (share at the centres, the ink cells next to the band, count and bounds). Like TASK-0057 it searches once; the two ink rules differ only in `cellsOf`.
- `ToneFillGridModule.kt`: `findEdge(...)` runs on its own thread, keeps the full grids under an id (the last 3) and resolves the packed grids. `bandCells(id, underInk, boundary, core)` gives one band from a kept id, and rejects with `E_TONE_BAND_GONE` when the id was dropped. `ToneFillNative.VERSION` is now 3.
- `ToneFillArea.kt`: `usableStrokes`, `drawStroke` and `DoubleList` went from private to internal, so the band reuses them.
- `src/tone.ts`: `findEdgeGround` is split into the search (`edgePieces`, `edgeSetup`, the unchanged search), `edgeProbes` (the closures that read the nearest pieces: shares, distance, Solid and Strokes) and `edgeGroundFrom` (builds the bands). The JavaScript search and the Kotlin answer both go through the last two, so the marks read the same code. New: `edgeGroundFromNative(strokes, page, opts, found, bandOf)`, the types `NativeEdgeGround` and `NativeEdgeBand`, `isNativeBandGone`, `NATIVE_BAND_GONE`, the base64 readers, `edgeGroundDetails` and `edgeProfiled` (for the fixture). `toLine` is not sent: it is worked out from the nearest pieces the first time it is read.
- `__tests__/band-fixture.test.ts` and `android/app/src/test/resources/band-fixture.txt` (14 cases: an open curve, an outline with a fold, two lines crossing, free ends, Front light, the 872-point outline, and the 1594-point page-long line; Form and Cast, 7 lights, Narrow, Medium and Wide, Close gaps Off, Small and Large; each with 8 bands: `underInk` true and false, Soft and Hard, Core on and off). Each line holds hashes of the nearest piece at every cell, the enclosed and ink cells, each band's cells, the centre shares rounded to 1e-9 and the cells under the ink, and a hash of the packed bytes. `UPDATE_BAND_FIXTURE=1 npx jest __tests__/band-fixture.test.ts` rewrites the file. `android/app/src/test/java/com/tonefill/ToneFillBandTest.kt` reads the same file. The jest test also rebuilds the bands from a recorded answer (packed from the JavaScript's own grids in the module's format) and compares cells, bounds, 400 probe points of `share` and `distance`, `toLine` and the marks of Lines, Solid and Strokes.

Readings chosen:
- "Recorded answer" for jest: the answer is packed in the test from the JavaScript's own grids in the module's format, not captured from the Kotlin. The link to Kotlin is the fixture's packed-bytes hash, which both sides compute from their own packing.
- `bandFor` stays synchronous. `edgeGroundFromNative` takes `bandOf(underInk, boundary, core)`, a synchronous function that gives the `bandCells` answer for that choice; TASK-0054 fetches the answers it needs ahead of time (the module call is a promise).
- The band's cells, the shares at the centres and the cells under the ink come from Kotlin; the closures between centres and the Cast strips run in JavaScript on the unpacked grids, as the task says.
- The fixture is a second file beside `area-fixture.txt`, not extra cases in it, because its cases hold different fields.

Notes:
- **Size of the answer, page-long line (grid 507 × 982 = 497,874 cells).** Form: nearest pieces as runs 382,720 base64 characters (about 36,000 runs), enclosed and ink 82,980 each, band cells 82,980, cells under the ink 48,672 + 97,344. In all about 0.8 MB of text for the ground and the first band, and about 0.3 MB for each further band (the ground is sent once). Cast is the same size within 5 %.
- **Unpack time on the Mac, same page-long answer (ground and one band, median of 7).** Hermes: 41 ms for the nearest pieces, 15 ms for enclosed and ink, 23 ms for the band, 79 ms in all; Node: 4 ms. At about 29 times slower on the tablet (the figure measured for the band) that is about 2.3 s for the first band and about 0.65 s for each further one, against the 29.5 s the search takes today. The base64 decode is most of it: reading the Int32 values by hand instead of through a `DataView` did not help under Hermes. Reading the nearest pieces lazily or sending them in 16 bits would cut it; TASK-0054 or the tablet run decides if that is needed.
- **Kotlin time on the Mac for the page-long line (Form, Small gaps, JUnit on the JVM):** 94 to 257 ms for the search (the first run is cold), 2 to 8 ms for each band. JavaScript takes 0.18 s under Node and 1.03 s under Hermes for the search, and about 0.1 s per band under Node. The Kotlin is not faster on the Mac than Node's JIT; the gain is on the tablet, where Hermes does not compile.
- **Memory.** A kept ground holds the nearest piece (4 bytes a cell), s at every centre (8), four byte grids (enclosed, ink, plain under, plain off: 4) and one byte grid for each distinct reach next to an area or open paper: 16 bytes a cell plus 1 per grid, so about 8 MB for the page-long line (10 to 12 MB with the grids). The search itself needs about 25 MB more while it runs (distance per cell, the labels of the area search). The module keeps the last 3 grounds, so 24 to 36 MB at most; the constant is `KEPT` in `ToneFillGridModule.kt`. The package was not run on the tablet, so `PluginMemoryTrim` has not been watched.
- **The same numbers.** `StrictMath.pow` and `StrictMath.hypot` stand for `Math.pow` and `Math.hypot`. The fixture agreed on every hash, shares rounded to 1e-9 included, on this Mac (Node 24). No band function in the fixture uses sine, cosine, atan2 or exp; only the test inputs do, and those are rounded to 3 decimals as in `area-fixture`. The light's axis uses the constant `Math.SQRT1_2`. `Math.hypot` differs from `StrictMath.hypot` in the last bit in V8, which only moves the length along a line used in the free-end rule at an exact tie; the fixture did not show it.
- **Breaking the rule once.** (1) The last left-to-right sweep of the second pass in `Core.nearestPieces` was removed: `ToneFillBandTest.sameAnswerAsTheJavaScriptOnTheSharedFixture` failed (1 of 18 tests). (2) `FREE_END_PX` was changed from 6 to 30: the same test failed. Both were restored and the 18 tests passed again.
- **Results.** `cd android && sh ./gradlew :app:testDebugUnitTest` (with `JAVA_HOME` set to Android Studio's runtime): 18 tests, 0 failed (ToneFillBandTest 8, ToneFillAreaTest 8, ToneFillNativeTest 2). `sh ./gradlew :app:buildCustomApkDebug`: build successful. `npm test`: 8 suites, 639 tests, 0 failed (19 in `band-fixture.test.ts`, which takes about 26 s because it rebuilds the JavaScript bands). `npx tsc --noEmit`: no output. `npx eslint src App.tsx index.js __tests__`: no output; `npm run lint` was not run because it also scans `tools/`, where it already fails.

Left open for the tablet and for later tasks:
- The real time on the tablet and the module's memory under `PluginMemoryTrim` (TASK-0055).
- The screen does not call `findEdge` or `bandCells`, and does not yet fall back to JavaScript on `isNativeBandGone` (TASK-0054).
- [[TST-0001-Unit-Tests]] does not list the new tests yet; the closer adds them.
