---
type: "[[task]]"
id: TASK-0105
title: "A refused lasso no longer counts as an empty one, and tests guard the strokes Kotlin makes"
status: done
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0014, round 1, 2026-12-28"]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A refused lasso no longer counts as an empty one, and tests guard the strokes Kotlin makes

When the Supernote refuses the lasso without giving a reason, Replace believes there is no old tone. The new tone then lies over the old. The review of [[FEAT-0014-Fill-Is-Much-Faster]] found this in the code; it has not been seen on the tablet, and no handwriting is at risk. The same review found three smaller gaps in the Kotlin part, which are closed here too.

## Definition of Done
- [x] **The lasso.** Only the answer `{success: true, result: false}` counts as a lasso that holds nothing. `{success: false, result: false}` without an error makes the plugin read the page, as every other refusal does. Today `selectArea` in `src/supernote.ts` compares the texts of `describeError`, which leaves `success` out. A test on the stand-in Supernote shows it and fails on the old code. Done: `selectArea` decides on the response. The test "reads the page when the lasso answers no success, false and no reason" failed on the old `src/supernote.ts`.
- [x] **What Kotlin puts on a stroke is tested.** A JUnit test fails when the tag (`userData`), the page, the layer, the thickness, the pen type, the colour or the box is no longer set by `filled` in `ToneFillHostLibrary.kt`. Moving that code into a function or file that a test can call is fine; what is sent to the Supernote stays the same. Done: the code is in `ToneFillElement.kt`, tested by `ToneFillElementTest.aMadeStrokeCarriesEverythingTheStrokeSays`. It failed with each of these removed in turn: tag, page, layer, thickness, pen type, colour, box.
- [x] **No element is left behind.** When `filled` throws, the element that was just created is released with the others of the fill. Done: `ToneFillElements.made` releases the element when filling it throws. `anElementThatCannotBeFilledIsReleased` failed with the release removed.
- [x] **Two writes never share a file.** When Kotlin gives up waiting for the sticker, the library may still be writing it. The sticker JavaScript then writes has a second fixed file name. No other files pile up in the plugin's folder. Done: Kotlin writes `tone.sticker`, JavaScript `tone-js.sticker`. Two tests in `__tests__/draw.test.ts` failed on the old code.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and the Kotlin tests (`./gradlew :app:testDebugUnitTest` in `android/`) pass, and [[TST-0001-Unit-Tests]] has the run. Done on 2026-12-28: 1089 tests in 22 suites and 46 Kotlin tests, 0 failed; `tsc` and lint clean.

## Notes
- **Not part of this:** Replace cannot see an old mark that the lasso missed. That was given up knowingly in [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] and is recorded in [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]].

## Outcome
When the Supernote refuses the lasso without a reason, Replace now reads the page, so the old tone is taken away. The sticker that JavaScript writes has its own file, `tone-js.sticker`. The code that sets a stroke's fields in Kotlin moved to `ToneFillElement.kt`, where a computer can test it. Nothing was built for the tablet or tried on it.
