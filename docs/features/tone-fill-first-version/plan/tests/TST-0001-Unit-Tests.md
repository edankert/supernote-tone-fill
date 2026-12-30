---
type: "[[test]]"
id: TST-0001
title: "Unit tests"
status: active
owner: user:edwin
created: 2026-12-12
updated: 2026-12-29
source: ["Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\""]
scope: feature
level: unit
entrypoint: "npm test"
command: "npm test"
last_verified: ""
covers: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]", "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]", "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[FEAT-0014-Fill-Is-Much-Faster]]", "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
issues: []
tasks: ["[[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]", "[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[TASK-0006-Tone-Page-And-Named-Values]]", "[[TASK-0007-Tidy-The-Main-Screen]]", "[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]", "[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]", "[[TASK-0015-Layered-Pattern]]", "[[TASK-0016-Style-Row]]", "[[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]", "[[TASK-0018-Round-Zones-For-The-Outline-Fade]]", "[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]", "[[TASK-0020-Strokes-Pattern]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]", "[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
---

# Unit tests

## Purpose
The tone maths, the screen's rules and the version script behave as their task notes say, checked on the Mac without a Supernote. The features they serve are listed in `covers`.

## Setup
`npm ci` once in the repo.

## Steps
1. Run `npm test`.
2. Run `cd android && ./gradlew :app:testDebugUnitTest` for the Kotlin module's tests (JDK 21 and the Android SDK needed; `JAVA_HOME` and `ANDROID_HOME` set).

## Expect
Every suite in `__tests__/` passes, 25 on 2026-12-30. The oldest four are `__tests__/tone.test.ts` (the inside of an outline and the marks), `__tests__/plan.test.ts` and `__tests__/outline.test.ts` (the screen's rules and shapes as outlines), and `__tests__/bumpVersion.test.ts` (the version raise before a build). The closed area in Kotlin ([[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]) is checked by `__tests__/area-fixture.test.ts` and, on the same fixture, by the 8 JUnit tests of `ToneFillAreaTest`.

## Not this check
Nothing here runs on a Supernote. What the device does is [[TST-0002-Tone-Fill-On-Device]].

## Evidence (fill after running)
- 2026-12-12, on the Mac: `npm test` ran 4 suites and 121 tests, 0 failed (tone 67, plan 35, outline 14, version script 5).
- 2026-12-12, on the Mac, after TASK-0005: `npm test` ran 4 suites and 187 tests, 0 failed (tone 124, plan 45, outline 13, version script 5). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. The old tone maths (commit 37d3219) and the new code gave identical marks on 2,880 cases (4 outlines × 3 patterns × 4 angles × 4 densities × 3 sizes × no fade and the four side fades). The comparison script was a scratch file and is not in the repo.
- 2026-12-12, on the Mac, after TASK-0006: `npm test` ran 4 suites and 195 tests, 0 failed (tone 124, plan 53, outline 13, version script 5). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0.
- 2026-12-12, on the Mac, after TASK-0007: `npm test` ran 4 suites and 200 tests, 0 failed (tone 124, plan 58, outline 13, version script 5). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0.
- 2026-12-12, on the Mac, after TASK-0008 to TASK-0010: `npm test` ran 4 suites and 236 tests, 0 failed (208 after TASK-0008, 223 after TASK-0009, 236 after TASK-0010). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` no output.
- 2026-12-12, on the Mac, after TASK-0011: `npm test` ran 4 suites and 240 tests, 0 failed. `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` no output.
- 2026-12-12, on the Mac, after TASK-0012: `npm test` ran 4 suites and 255 tests, 0 failed. `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-12, on the Mac, after TASK-0013: `npm test` ran 4 suites and 277 tests, 0 failed. `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-13, on the Mac, after TASK-0014 to TASK-0018: `npm test` ran 4 suites and 343 tests, 0 failed (303 after TASK-0014, 317 then 326 after TASK-0015, 325 after TASK-0016 before the second TASK-0015 commit, 339 after TASK-0017, 343 after TASK-0018). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-13, on the Mac, after TASK-0019 to TASK-0021: `npm test` ran 4 suites and 398 tests, 0 failed (364 after TASK-0019, 377 after TASK-0020, 398 after TASK-0021). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-13, on the Mac, after TASK-0022 to TASK-0024: `npm test` ran 4 suites and 451 tests, 0 failed (420 after TASK-0022, 435 after TASK-0023, 451 after TASK-0024). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0025 to TASK-0029: `npm test` ran 4 suites and 473 tests, 0 failed (462 after TASK-0025, 448 after TASK-0026, 460 after TASK-0027, 473 after TASK-0028, 473 after TASK-0029, which changed no code). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0030 to TASK-0032: `npm test` ran 4 suites and 492 tests, 0 failed (473 before; 484 after TASK-0030, 488 after TASK-0031, 492 after TASK-0032). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0033 and TASK-0034: `npx jest --runInBand` ran 4 suites and 513 tests, 0 failed (492 before; 502 after TASK-0033, 513 after TASK-0034). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0035: `npx jest --runInBand` ran 4 suites and 519 tests, 0 failed (513 before). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0036: `npx jest --runInBand` ran 528 tests, 0 failed (519 before). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-14, on the Mac, after TASK-0037: `npx jest --runInBand` ran 538 tests, 0 failed (528 before). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-15, on the Mac, after TASK-0038: `npx jest --runInBand` ran 540 tests, 0 failed (538 before; two new tests under "showsMoreBelow"). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output.
- 2026-12-18, on the Mac, after TASK-0051: `cd android && ./gradlew :app:testDebugUnitTest` ran 2 tests (`ToneFillNativeTest`), 0 failed.
- 2026-12-22, on the Mac, after TASK-0078: `npm test` ran 14 suites and 849 tests, 0 failed (824 after TASK-0076, 835 after TASK-0077). `cd android && sh ./gradlew :app:testDebugUnitTest` ran 25 tests, 0 failed (18 before; 7 new in `ToneFillPictureTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0079: `npm test` (`npx jest --silent`) ran 15 suites and 866 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest` ran 30 tests, 0 failed (25 before; 5 new in `ToneFillLinesTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after steps 1 and 2 of TASK-0080: `npm test` (`npx jest --silent`) ran 15 suites and 885 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest` ran 34 tests, 0 failed (30 before; 4 new in `ToneFillPromiseTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0085: `npm test` (`npx jest --silent`) ran 15 suites and 915 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest` ran 34 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0086 and step 1 of TASK-0087: `npm test` (`npx jest --silent`) ran 15 suites and 921 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-23, on the Mac, after TASK-0086 as in 1.0.14, without TASK-0087: `npm test` (`npx jest --silent`) ran 15 suites and 918 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, with the short sentence of 1.0.15: `npm test` (`npx jest --silent`) ran 15 suites and 918 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after the wait for a closed selection (TASK-0085, 1.0.16): `npm test` (`npx jest --silent`) ran 15 suites and 920 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0088: `npm test` (`npx jest --silent`) ran 15 suites and 936 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-23, on the Mac, after step 3 of TASK-0080: `npm test` (`npx jest --silent`) ran 15 suites and 940 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest --rerun-tasks` ran 42 tests, 0 failed (34 before; 8 new in `ToneFillChainTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0089: `npm test` (`npx jest --silent`) ran 15 suites and 956 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-23, on the Mac, after TASK-0090: `npm test` (`npx jest --silent`) ran 16 suites and 971 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest --rerun-tasks` ran 43 tests, 0 failed (42 before; 1 new in `ToneFillEdgeLinesTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-23, on the Mac, after TASK-0091: `npm test` (`npx jest --silent`) ran 17 suites and 991 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-23, on the Mac, after TASK-0092 and TASK-0093: `npm test` (`npx jest --silent`) ran 22 suites and 1042 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-23, on the Mac, after TASK-0095: `npm test` (`npx jest --silent`) ran 22 suites and 1044 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-23, on the Mac, after TASK-0096: `npx jest --silent` ran 22 suites and 1046 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-24, on the Mac, after TASK-0097: `npx jest --silent` ran 22 suites and 1049 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-24, on the Mac, after TASK-0098: `npx jest --silent` ran 22 suites and 1051 tests, 0 failed. In the run before it one file, `erased.test.ts`, did not finish because its Node process crashed (SIGSEGV); no test failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-24, on the Mac, after the new seconds of TASK-0083: `npx jest` ran 22 suites and 1055 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-24, on the Mac, after TASK-0099 (nothing under the lasso is no old tone): `npx jest` ran 22 suites and 1056 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-28, on the Mac, with TASK-0100 (a fill that makes a layer lands on that layer): `npx jest` ran 22 suites and 1065 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed, so the JUnit tests were not run.
- 2026-12-28, on the Mac, after TASK-0105 (the findings of the review of faster fill): `npm test` ran 22 suites and 1089 tests, 0 failed. `cd android && ./gradlew --no-daemon :app:testDebugUnitTest` ran 46 tests, 0 failed (3 new in `ToneFillElementTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-28, on the Mac, after TASK-0106 (the findings of the review of the native code): `npm test` ran 22 suites and 1093 tests, 0 failed. `cd android && ./gradlew --no-daemon :app:testDebugUnitTest` ran 46 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- 2026-12-28, on the Mac, after TASK-0107 (the drag on the sample, and tests that touch the two boxes on the real screen): `npm test` ran 22 suites and 1101 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-28, on the Mac, after TASK-0108 (tests that pick from the four drop-downs on the real pages and look at the "▼ More below" bar): `npm test` ran 22 suites and 1106 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-28, on the Mac, after TASK-0109 (a test of the Layer page on a page with five layers, and one that counts a single band search with a background): `npm test` ran 22 suites and 1108 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-28, on the Mac, after TASK-0110 (the warning about undo has a triangle and bold text): `npm test` ran 22 suites and 1114 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-29, on the Mac, after TASK-0112 (the message band has room for two lines): `npm test` ran 22 suites and 1121 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-29, on the Mac, after TASK-0113 (every page laid out at the windows of a Nomad, an A5X and an A5 X2): `npm test` ran 23 suites and 1142 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-29, on the Mac, after TASK-0114 (tests that notice a wrong page size, and more states of the pages laid out) and TASK-0115 (a band of one line on the pages behind a row): `npm test` ran 23 suites and 1165 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0116 (bold text in the middle of the "▼ More below" bar, under a thicker line): `npm test` ran 23 suites and 1165 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0117 (every page laid out sideways, and fills on landscape pages): `npm test` ran 23 suites and 1227 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0118 (every list stands at the right place when a page opens and when the user goes back): `npm test` ran 24 suites and 1253 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0119 (a drop-down list opens at the chosen value, and closes when the tablet is turned): `npm test` ran 25 suites and 1289 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0120 (a dialog says when a fill went wrong): `npm test` ran 25 suites and 1340 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Mac, after TASK-0121 (tone lands at its size and place, however the note and the tablet are held): `npm test` ran 25 suites and 1425 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- 2026-12-30, on the Manta, build 1.1.2: Edwin tried fills on upright and sideways notes with the tablet held the other way, Replace with undo, going back, the Pattern list and the name box on the Layer page: "done, all checked and they all work". The unit tests are as in the line above.
- 2026-12-30, on the Mac, after TASK-0122 (a tiny fill is never made larger on a guess): `npm test` ran 25 suites and 1427 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
