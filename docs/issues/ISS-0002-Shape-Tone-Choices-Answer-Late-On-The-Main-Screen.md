---
type: "[[issue]]"
id: ISS-0002
title: "Shape tone's Close gaps and Inner shapes take 2 to 3 seconds to turn black"
status: fixed
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-24
source: ["Edwin, 2026-12-17, during TST-0002 step 35: \"Close gaps and Inner shapes, choices turned black lateish\""]
reported_by: "user:Edwin"
question: ""
severity: medium
component: "App.tsx Shape tone main screen; src/tone.ts closed-area search"
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# Shape tone's Close gaps and Inner shapes take 2 to 3 seconds to turn black

## Problem
On Shape tone's main screen, a tap on Close gaps or Inner shapes turns black only after 1.6 to 2.7 seconds on an outline a third of the page wide. Every tap on those two rows finds the closed area again, and that search is one long piece of work, so the screen does not redraw until it ends. Anyone who taps those rows sees it; several taps in a row pile up.

> [!quote] As reported — 2026-12-17 (user:Edwin)
> Close gaps and Inner shapes, choices turned black lateish

## Repro
1. Draw a closed freehand outline about a third of the page wide, lasso it and tap "Shape tone".
2. Tap Close gaps Small, then Off, then Large; tap Inner shapes Skip, then Fill.
3. Watch when each choice turns black, and read the "TFTIME screen: area" lines in the device log.

## Expected
Each tapped choice turns black at once, before anything else on the screen changes ([[TST-0002-Tone-Fill-On-Device]] step 35, from [[TASK-0028-A-Tap-Answers-At-Once]]).

## Actual
Each tap finds the closed area again (`screen: area`), 1.6 to 2.7 s for an outline of 872 points, and the choice turns black only after that. Going back to a choice already tried (Off after Small) works the area out again, because the screen keeps only the latest area. Six taps in a row took 9.7 s to their result. The Tone and Shading pages are not affected: their taps took 192 to 417 ms.

## Evidence
- [[TST-0002-Tone-Fill-On-Device]] Evidence, step 35, 2026-12-17, build 1.0.0 (versionCode 19), Edwin's A5 X2: 13 area searches between 14:31:18 and 14:31:48, each 1.6 to 2.7 s.
- The same fault on Edge tone, slower, is [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]. Its fixes (1) and (4) cover this issue too: work the area out in slices that give the screen a turn, and keep earlier areas by their settings.

## Next Actions
- [x] In 1.0.1 (planned 2026-12-18): the area is found in native code on its own thread ([[TASK-0052-The-Closed-Area-Search-In-Kotlin]], [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]), so a tap turns black at once while it works, and a choice already tried is kept ([[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]). ISS-0001's fix (1), the slices, is not built. Then on the tablet: [[TST-0002-Tone-Fill-On-Device]] steps 35 and 57, and [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] step 6. Evidence: [[TST-0002-Tone-Fill-On-Device]] step 57 and [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] step 6 held on the walk on build 1.0.27, 2026-12-24 ("each choice turns black at once"). Step 35 was not walked again as written; the part of it that failed, choices turning black late on Close gaps and Inner shapes, is what that walk step tapped.

## Close-out, 2026-12-24
Fixed. See the box above.
