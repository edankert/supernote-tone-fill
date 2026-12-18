---
type: "[[plan]]"
title: "Tone Fill 1.0.1: delivery plan"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17: \"Can we close the other features as well?\"", "Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
implements: ["[[FEAT-0008-Tone-Fill-1-0-1]]"]
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[REL-0001-v1.0.0]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
---

# Tone Fill 1.0.1: delivery plan

## Implementation order
One implementer works at a time, in this order, because the tasks share `App.tsx`, `src/tone.ts`, `src/plan.ts` and `src/supernote.ts`. Each task is moved to `doing` when its implementer starts, and is done before the next one starts. Sizes: S is up to half a day, M about a day, L more.

| # | Task | Feature | What it touches | Size |
| --- | --- | --- | --- | --- |
| 1 | [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]] | 1.0.1 | `src/plan.ts` (`isToneElement`, `toneElementsToRemove`), a new pure tag file, `src/supernote.ts` (`makeElements`, `drawTone`), `App.tsx` (the part of each group) | S |
| 2 | [[TASK-0059-No-New-Layer-On-A-Full-Page]] | 1.0.1 | `src/plan.ts` (`freeLayerId`, `resolveLayerChoice`, `layerChoiceFor`, texts), `App.tsx` (the Layer page and the start pick), `src/supernote.ts` (the `insertLayer` error) | S |
| 3 | [[TASK-0060-A-Back-Button-As-Big-As-Close]] | 1.0.1 | `App.tsx` only (`TitleBar` and its styles) | S |
| 4 | [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] | 1.0.1 | `src/tone.ts` (`findEdgeGround`, maybe `findInside`), `src/plan.ts` (`edgeGroundOf`, `workOutAny`) | M |
| 5 | [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] | 1.0.1 | `src/plan.ts` (`bringUpToDate`, `currentWork`, `latestWork`), `App.tsx` (`work.current`) | S |
| 6 | [[TASK-0051-A-Small-Native-Package-In-The-Build]] | native | `android/` (a new Kotlin module, `MainApplication.kt`, `app/build.gradle`), `buildPlugin.sh`, `docs/ARCHITECTURE.md` | S |
| 7 | [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] | native | `android/app/src/main/java/com/tonefill/`, `android/app/src/test/` (the shared fixture), `src/tone.ts` (unpacking the answer) | M |
| 8 | [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]] | native | `android/app/src/main/java/com/tonefill/`, the shared fixture, `src/tone.ts` (unpacking the band) | L |
| 9 | [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] | native | `src/supernote.ts` (the module's wrapper), `src/plan.ts` (pieces that finish later), `App.tsx` (the work effect) | M |
| 10 | [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]] | undo | `src/supernote.ts` (`drawTone`, the sticker and layer steps), `src/plan.ts` (`FillReport`, `closesAfterFill`, texts), `__tests__/draw.test.ts` (new), `README.md` | L |
| 11 | [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]] | undo | `src/plan.ts` (the lasso verdict and rectangle), `src/supernote.ts` (`drawToneTimed`), `__tests__/draw.test.ts`, `README.md` | M |
| 12 | [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], with [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] and [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]] | all | One build with the one-time comparison in it, installed; Edwin walks TST-0002 steps 54 to 57, TST-0007 and TST-0008; then TASK-0055 takes the comparison out | S each |
| 13 | [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]] (optional) | native | `android/` only. Built only if TST-0007 misses its time targets and Edwin chooses to go on | M |

"1.0.1" is this feature, "native" is [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], "undo" is [[FEAT-0009-Undo-A-Fill-With-One-Tap]].

Why this order:
- 1 before 10 and 11: the lasso check of Replace reads the tag.
- 2 before 10: the fill by sticker makes its layer through the same rule.
- 4 before 8: the Kotlin copies the one-pass band, so the rule is written once.
- 5 before 9: the native wrapper then keeps the module's id in a kept band, as TASK-0054 notes.
- 1 to 5 are small and touch the same files as 9 to 11, so they go first and the larger tasks start from them.
- 6 to 9 and 10 to 11 do not meet in the code: the first change how the tone is worked out, the second how it goes into the note. Either group could go first; native goes first because its tablet targets are the main reason for 1.0.1.

## After this round
- The 1.0.1 release: the version, a release note, the GitHub release and InkHub, by the steps of [[FEAT-0007-First-Public-Release]]. It waits for Edwin's go after the sitting.
- Close-out of the three features, each with a change note and an independent review.

## Dependencies
- **Hard:** the order above. Edwin's explicit go before anything is pushed or published.
- **The device:** step 12 needs Edwin and his Supernote on USB.

## Open questions
- [[FEAT-0008-Tone-Fill-1-0-1]], "Open questions", 1: which checks must pass before publishing. It blocks nothing before step 12.
