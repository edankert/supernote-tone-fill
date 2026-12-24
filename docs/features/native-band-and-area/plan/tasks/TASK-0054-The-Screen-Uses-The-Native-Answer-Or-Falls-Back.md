---
type: "[[task]]"
id: TASK-0054
title: "The screen uses the native answer, or falls back to the JavaScript and says why"
status: done
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "M"
due: ""
depends: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]"]
blocks: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]"]
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# The screen uses the native answer, or falls back to the JavaScript and says why

With this task the Edge tone and Shape tone screens ask the Kotlin module for the band and the closed area, and keep answering taps while it works. When the module is missing or fails, they work it out in JavaScript as today, and the device log says which way ran. The area can go first, once [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] is done; the band follows [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]].

## Definition of Done
- [x] A wrapper in `src/supernote.ts` reads the module from `NativeModules`, checks its version, and calls it. It checks the answer before trusting it: the grid's size and origin must be those the JavaScript would use for the same strokes. On a missing module, a rejected call, or an answer that fails the check, it logs "TFTIME screen: native unavailable: <reason>" and the JavaScript runs as today.
- [x] The native path logs "TFTIME screen: area native N ms (in Kotlin K ms)" and "TFTIME screen: band native N ms (in Kotlin K ms)", and the same for "band's share". N runs from the call to the unpacked answer; K is the module's own time.
- [x] **Pieces that finish later.** The area, band and band's share pieces of the screen's work (`workOut` in `src/plan.ts`, run by `runInTurns` from `App.tsx`) may now answer through a promise. The next piece waits for the answer, but taps do not: the screen redraws and answers a tap while the module works. When the settings change meanwhile, the old answer is kept under its own settings and not shown, and the new settings start their own work. The "tap to result" line of [[TASK-0028-A-Tap-Answers-At-Once]] still measures from the first tap to the screen showing its result.
- [x] Fill and the cost line use only an answer that belongs to the settings on the screen (`fillStateOf`), as today.
- [x] **jest tests through a fake module,** as Perspective Guides' `__tests__/native-decode.test.ts` does: the module's answer is used and the JavaScript search does not run; a missing, rejecting, old-version or mismatched module falls back and logs "native unavailable"; an answer that arrives after a change of settings is not shown; a dropped band id makes the band be worked out again.
- [x] Breaking the fallback once (for example skipping it on a rejected call) makes a jest test fail; tried once and restored, written in Notes.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `npm run build:plugin` pass. Edwin is told the new version. Evidence: On 2026-12-24 at 8d4fe9c, `npm test` ran 22 suites and 1056 tests with 0 failed, and `npx tsc --noEmit` and `npm run lint` were clean. `npm run build:plugin` made 1.0.1 ([[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Notes, with the version) and every build up to 1.0.28 (commit 8d4fe9c).

## Notes
- Every device call lives in `src/supernote.ts`, and `NativeModules` counts as one. `src/plan.ts` and `src/tone.ts` stay pure, so the async piece receives the wrapper as a function, and tests give it the fake.
- [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] (FEAT-0008's fix (4)) lands before this task. A kept native band holds the module's id; going back to it asks only for "band's share", or works the band out again if the module dropped the id.
- FEAT-0008's fix (1), the slices, is not built (decided 2026-12-18). On the fallback path a tap therefore waits for the JavaScript band, as in 1.0.0.

## Outcome
The Edge tone and Shape tone screens now ask the Kotlin module for the closed area, the band and the band's share, and work them out in JavaScript, as before, when the module cannot answer. Nothing was built into a package or run on the tablet, so no tablet time is known yet. `npm run build:plugin` is left to the main session.

What was added:
- `src/supernote.ts`: `readNativeGrid()` reads `NativeModules.ToneFillGrid`, checks `version()` against `NATIVE_VERSION` (3), and gives the three calls (`findInside`, `findEdge`, `bandCells`) with the strokes flattened as the module takes them. It rejects with the reason when the module is missing or of another version.
- `src/tone.ts`: `areaGridOf` and `edgeGridOf` give the grid the JavaScript would use for the same strokes; the types `NativeGrid`, `NativeEdgeAnswer`, `NativeEdgeBandAnswer`; `usableStrokes` is exported.
- `src/plan.ts`: `bringUpToDateLater` works out `area` (Shape tone) and `band` and `bandShare` (Edge tone) through a promise; the other pieces still use `bringUpToDate`. `runInTurns` waits for a step that returns a promise. `App.tsx` uses `bringUpToDateLater` for `isNativePiece` pieces.
- `__tests__/native-screen.test.ts`: 23 tests through a fake module that answers from the JavaScript's own search, packed as the Kotlin packs it.

How it behaves:
- The module's answer is trusted only if its grid has the size and origin that `areaGridOf` or `edgeGridOf` give. On a missing module, a rejected call or a failed check, the log says "screen: native unavailable: <reason>" and the JavaScript runs, then writes its usual "screen: area N ms".
- The native path writes "screen: area native N ms (in Kotlin K ms)", the same for "band" and "band's share", and a second line "screen: <piece> native split: Kotlin K ms, bridge B ms, unpack U ms". N runs from the call to the unpacked answer; B is the rest of the time to the answer once Kotlin's K is taken out; U is the unpacking (for the band, `edgeGroundFromNative`).
- A tap while the module works draws the screen and answers the tap; the effect's cleanup stops the next piece, not the module. A piece asked for the same keys while it works waits for that one. An answer that arrives after a newer one was started is kept under its own key and not made the latest of its piece, so `fillStateOf` never sees it; one that arrives after the screen was opened again is dropped.
- The band keeps the module's id. `bandShare` asks `bandCells` for the marks' band and, when there is one, the background's; if the module dropped the id (`E_TONE_BAND_GONE`) it asks `findEdge` again (same grids, new id) and logs "screen: band native gone from the module, asked again". If that fails too, the band's share is worked out in JavaScript from a JavaScript band, worked out once and kept with the module's.

Readings chosen:
- The comparison of TASK-0055 is code in this build, behind `COMPARE_NATIVE_WITH_JS` in `src/plan.ts` (false). Turned on, the first area and the first band's share after the plugin starts are also worked out in JavaScript, and the log gets "screen: area compare cells native N, js N, differ D", the same for "band", the first differing cells by column and row, "compare js N ms", and the largest difference of the share over up to 2000 band cells. The main session sets it to true for the comparison build and back to false afterwards.
- K for the band's share is the sum of the module's times for the bands asked, one after the other.
- Edge tone's samples (`sampleBand`, `sampleShare`, `sample`) stay in JavaScript, as FEAT-0010 says.

Notes:
- **Breaking the fallback once.** In `bringUpToDateLater` the `catch` after `nativeWork` was changed to rethrow instead of logging and falling back: 7 of the 23 tests failed (missing, rejecting, mismatched and empty module for the area, and the band's missing, rejecting and cannot-give-again cases). It was restored and all 23 passed.
- **A one-off failure of the area fixture test, 2026-12-19 14:00 (not explained).** The pre-push run of b8fb15f failed `insideFromNative › nested-squares (off, each)` once while `tone.test.ts` ran in parallel (92 s), then passed twice on the same commit; the failing result had the first two parts of the region carrying the third part's origin and bounds, with their own cells and sizes. I found nothing in the code that depends on time or on state kept between calls: `findInsideBoth`, `areaPart` and `insideFromNative` use no clock, no `Math.random` and no module-level cache (`finish(true)` and `finish(false)` read the same labels and mutate none of them), and TASK-0058's caches are not on this path. It did not come back in 20 runs of the file in a row (0 failures), nor in 150 passes over every Inner shapes Each case with 8 busy processes running alongside (0 differences), and the tree was clean, so the source was the committed one. The machine also had a `jest __tests__/pixels.test.ts` of supernote-composition-guides running at full CPU for a very long time, which is the likely load. No change was made to the code or the test; if it comes back, keep the log and look at the Node version (24.14.0) first. The Kotlin search was not changed by this and is not implicated.
- **The area fixture one-off, explained (2026-12-20).** Run as `node --always-turbofan node_modules/jest/bin/jest.js -i __tests__/area-fixture.test.ts -t nested-squares`, about 1 run in 80 to 250 fails with the same diff, so V8's optimising compiler is the cause, not the app's code (a plain node script of `findInsideBoth` and the round trip, 60000 repeats under the same flag, never fails). Adding a check inside the test showed the wrong values are made by the test's own helper `nativeRegionOf` in `__tests__/area-fixture.test.ts`: the module's answer already had every part's `originX` and bounds from the last part, while the JavaScript's own regions stayed right. The helper was recursive (`parts.map(nativeRegionOf)`) and built its object with a conditional spread; rewriting only the spread did not help (2 failures in 156 runs), but splitting it into a non-recursive `nativeOne` plus a plain loop gave 0 failures in 500 runs under `--always-turbofan` with 10 jest processes in parallel. The app does not call that helper and runs on Hermes, which has no optimising compiler, so no app output can be wrong from this; `regionFromNative` in `src/tone.ts` (also recursive through `map`) was not seen to fail and is left as it is. The test's expectation was not weakened.
- **Results.** `npm test`: 9 suites, 662 tests, 0 failed. `npx tsc --noEmit`: no output. `npm run lint`: no output.
- Not done here: `npm run build:plugin` and telling Edwin the new version; the tablet run (TASK-0055). [[TST-0001-Unit-Tests]] does not list the new tests yet; the closer adds them.

## Close-out, 2026-12-24
The tablet ran the native path: [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] steps 2 to 7 held on the walk on build 1.0.27, 2026-12-24 with no "native unavailable" in the log, and the comparison had logged "differ 0" for areas and bands.
