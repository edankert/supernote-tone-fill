---
type: "[[plan]]"
title: "Band and area worked out in native code: delivery plan"
status: active
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
implements: ["[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]"]
---

# Band and area worked out in native code: delivery plan

## Delivery sequence
The order across all of 1.0.1, with this feature's tasks among those of [[FEAT-0008-Tone-Fill-1-0-1]] and [[FEAT-0009-Undo-A-Fill-With-One-Tap]], is in FEAT-0008's `plan/PLAN.md`, "Implementation order". This feature's part of it:
1. **The build ships a small native package** ([[TASK-0051-A-Small-Native-Package-In-The-Build]]). A Kotlin module with no work in it yet, registered in `MainApplication.kt`. The build makes an `app.npk` with only Tone Fill's own classes and stops when the package is missing. JUnit runs on the Mac.
2. **The closed-area search in Kotlin** ([[TASK-0052-The-Closed-Area-Search-In-Kotlin]]). `findInside` in plain Kotlin, the packed answer and its unpacking in `src/tone.ts`, and a fixture shared by JUnit and jest. It goes first because it is smaller than the band and the band uses it.
3. **The band beside the lines in Kotlin** ([[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]). The slow part of `findEdgeGround` and the per-cell loop of `bandFor`, with the same fixture approach.
4. **The screen uses the native answer, or falls back** ([[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]). The wrapper in `src/supernote.ts`, pieces of the screen's work that finish later, the log lines, and jest tests through a fake module.
5. **The tablet run** ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]], check [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]), in the 1.0.1 sitting of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]. A build that compares both ways once; Edwin runs the long line and the Close gaps taps; then the comparison is removed.
6. **Only if step 5 misses its targets:** use the tablet's four cores ([[TASK-0056-Use-The-Tablets-Four-Cores-Optional]]).
7. Close-out: a change note, the independent review, and RISK-0004 updated with what the tablet showed.

## Dependencies
- **Hard:** step 1 before steps 2 and 3. Step 2 before step 3, since the band calls the area search. Steps 2 and 4 before step 5. The area alone can reach the tablet before the band if that helps: step 4 can start once step 2 is done.
- **Across features:** [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] (ISS-0001's fix (2)) lands before step 3, so the Kotlin copies the one-pass version. [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] (fix (4)) lands before step 4, which then keeps the module's id in a kept band.
- **Soft:** [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]] also edits `src/supernote.ts`, in other functions.
- **Release:** 1.0.1, decided 2026-12-18 (the feature's open question 1, answered).

## Open questions
- None open. The feature's question 1 is answered.
