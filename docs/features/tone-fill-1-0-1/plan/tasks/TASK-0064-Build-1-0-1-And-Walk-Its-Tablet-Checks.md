---
type: "[[task]]"
id: TASK-0064
title: "Build 1.0.1 and walk its tablet checks with Edwin in one sitting"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: ["[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]", "[[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]", "[[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]", "[[TASK-0059-No-New-Layer-On-A-Full-Page]]", "[[TASK-0060-A-Back-Button-As-Big-As-Close]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]"]
blocks: []
related: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]", "[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Build 1.0.1 and walk its tablet checks with Edwin in one sitting

All of 1.0.1 reaches the tablet in one build, so Edwin can check it in one sitting. This task makes that build, installs it, and gathers the results of the three device checks. Publishing 1.0.1 is not part of it: that waits for Edwin ([[FEAT-0008-Tone-Fill-1-0-1]], Scope).

## Definition of Done
- [x] Every task before this one in the order of FEAT-0008's `plan/PLAN.md` is done, except [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] and [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]], which run in this sitting. Evidence: tasks 1 to 11 of `plan/PLAN.md` are `done` as of 2026-12-28.
- [x] `npm run build:plugin` makes the build, with the one-time comparison of [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] in it. `npm run install:device` puts it on the tablet, and Edwin is told the version. Evidence: Notes, 2026-12-18 22:41, build 1.0.1 with the comparison on, put in `MyStyle`.
- [~] Edwin walks, in this order: [[TST-0002-Tone-Fill-On-Device]] steps 54 to 57 (the full page, the back button, the tag, the kept area), [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] (the native band and area, and the one pass), and [[TST-0008-Undo-A-Fill-On-Device]] (undo). The log is read after each check, as each check says. Steps 54, 57 and 58 of TST-0002, steps 2 to 7 of TST-0007 and steps 1 to 11 of TST-0008 held on 1.0.27 with the log recorded, and step 55 stands on Edwin's word of 2026-12-19. Step 56 was accepted as untested: Edwin on 2026-12-28, "just accept".
- [x] Each result goes into the check's Evidence and the working ledger (`docs/releases/ledgers/`). Evidence: the 2026-12-24 entries in TST-0002, 0007 and 0008 and in `docs/releases/ledgers/WORKING-supernote.json` (commit 4d3e582).
- [x] A step that fails gets its fix under the task that built it, and only that step is walked again on a new build. Evidence: step 54 failed on 1.0.1, was fixed under [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]] and passed on 1.0.27 ([[TST-0002-Tone-Fill-On-Device]], Evidence).
- [~] After the sitting, [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] takes the comparison out, and the build without it is the 1.0.1 candidate. Edwin is told its version. Cut: the comparison was switched off in 1.0.20, before the walk, and its code stays on purpose ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]). Edwin was told the versions.

## The one walk on 1.0.27 (versionCode 46)
These steps cover every device check that is still open, so Edwin walks them once. The check each step answers is in brackets. The agent records the log over USB meanwhile. Work on a copy of a note.

First page:
1. Draw one loose pen stroke, then a closed outline about a third of the page wide. Lasso the outline, "Shape tone", Lines, Old tone Keep, Layer "Tone", Fill. Undo: only the tone goes. Redo: it is back. Undo twice: the tone and the stroke are gone. Redo twice. The open layer is still your own. [TST-0008 steps 1, 2; TST-0011 step 2; TST-0012 step 1]
2. Lasso it again, Dots, Old tone Replace, Fill. Undo: the dots go. Undo again: the lines are back. Redo twice. [TST-0008 step 3; TST-0011 step 7; TST-0012 step 2]
3. Lasso it again, "Shape tone". Tap Close gaps Small, Off, Small, Off, then Inner shapes Skip and Fill: each choice turns black at once. Drag on the sample, drag and tap on the overview, tap the sample twice quickly: the frame and the sample go together, nothing smears, the page does not scroll. [TST-0002 step 57; TST-0007 step 6; TST-0010 steps 3 to 7, 13 to 17]
4. On the Tone page open the Pattern list and tap outside it: it closes and nothing changes. Pick the preset Etching, then Hand Loose: the Preset box is empty. Pick Solid: Angle is grey. On the Shading page set Shading None: Reach is grey. Go back: the two boxes do not stay empty. Cancel. [TST-0009 steps 1 to 8; TST-0010 steps 2, 18, 24; TST-0002 step 55 from a screenshot]
5. On a new outline: Dots, Shade White, Background Black, Fill. The white dots lie on the black. One undo takes both away. [TST-0008 step 7; TST-0011 steps 3, 5]
6. Draw a bent pipe, Pattern Along, Fill. The bends are smooth. Undo, redo. [TST-0008 step 6; TST-0011 step 4]
7. Draw a small outline, about 1 cm, that touches the edge of the page. Both boxes show it whole. Fill: the tone is in the right place. Undo once. [TST-0008 step 10; TST-0010 steps 8, 20]
8. Fill two outlines that touch, then one of them again with Replace: the other keeps its tone. [TST-0008 step 9]
9. On a new outline set Layer to "Main Layer" and Old tone Replace. Fill twice with different patterns. The page says beforehand that it can't be undone, and the outline stays. [TST-0008 step 8]
10. Draw a rectangle from four straight lines that stick out past the corners, and rub the ends off. Close gaps Off, Fill: it fills up to the lines. Rub 1 cm out of one line and open "Shape tone": it says there is a gap. [TST-0002 step 58]

Second page:
11. Draw a curved line from the top of the page to the bottom. "Edge tone", and tap Width while it still says "Working out the tone…": the choice turns black within a second. Set Shade White and Background Dark grey, then on the Shadow page Width Wide and back to Narrow. Turn the light to the other side and drag along the line. Fill, undo, redo. [TST-0007 steps 2 to 5, 7; TST-0008 step 11; TST-0009 step 9; TST-0010 steps 9, 10]

Third page:
12. Draw a large rectangle. "Loose pen", Size Fine, a Density that gives about 2,700 lines, Fill, and watch the bar. Then write a word by hand on the layer "Tone" inside it. Lasso the rectangle, Dots, about 2,000, Replace, Fill: the word stays. [TST-0008 steps 4, 5; TST-0011 steps 1, 6; TST-0012 steps 3 to 5]
13. Rub out the word. Lasso the rectangle, Lines, Replace, Fill. Undo twice: the dots are back. Then rub through part of the tone and Fill with Replace again. Close the note and open it: nothing looks different. [TST-0011 steps 8, 9; TST-0012 steps 6 to 9]

A page of its own:
14. Add layers until the Supernote allows no more, none named "Tone". Lasso an outline, "Shape tone", pick a layer on the Layer page, and Fill. Undo once. [TST-0002 step 54]

Not in the walk: tone from 1.0.6 or earlier (TST-0002 step 56, TST-0011 steps 2 and 6 in part), which needs a note that still has some; the Nomad-sized screen (TST-0009 steps 10 to 13), which needs Edwin's word first; and the cell-by-cell comparison of TST-0007, which was taken out of the build in 1.0.20.

## Notes
- 2026-12-18 22:41: build 1.0.1 (versionCode 20) made with `npm run build:plugin`, with `COMPARE_NATIVE_WITH_JS` on for the one-time comparison. `app.npk` is 710,852 bytes and holds `com.tonefill.ToneFillGridPackage`; the `.snplg` is 937,879 bytes and its `PluginConfig.json` names `"nativeCodePackage": "/app.npk"` and the package under `reactPackages`. The build took 17 s. Each build raises the version, so the build without the comparison will be 1.0.2.
- 2026-12-19 11:57: build 1.0.2 (versionCode 21), still with the comparison on, after TST-0002 step 54 showed the Supernote refusing the sticker on 1.0.1 (fixed under [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]). The `.snplg` is 937,887 bytes, md5 36b67a69fd432f01cec313a1e0975026, the same in `MyStyle`. The build without the comparison comes after 1.0.10 (1.0.3 was built on 2026-12-19 for the drop-downs, 1.0.4 to 1.0.6 on 2026-12-20 for TASK-0067, FEAT-0012 and TASK-0071, 1.0.7 to 1.0.9 on 2026-12-22 for FEAT-0013, TASK-0075 and TASK-0076, and 1.0.10 on 2026-12-23 for TASK-0077 and TASK-0078, all with the comparison still on).
- The tablet keeps only the last minute or two of its log, so read it right after each step.
- [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]] is put to Edwin only if TST-0007 misses its time targets.
- 2026-12-19 16:42: built 1.0.3 (versionCode 22) on Edwin's word ("build 1.0.3 now"), with FEAT-0011 (drop-downs for Preset, Pattern, Angle and Reach, and the line over "▼ More below") and COMPARE_NATIVE_WITH_JS still on, so TST-0007 can still compare. `ToneFill.snplg` is 939,514 bytes, md5 07355b13e1c7b99929f09e1375e39f52; the same md5 is in /sdcard/MyStyle/ToneFill.snplg. The 1.0.2 checks (TST-0002 steps 54, 56, 57, TST-0007, TST-0008) are walked on 1.0.3 instead.
- 2026-12-20 11:27: built 1.0.4 (versionCode 23) with TASK-0067 (a Replace keeps undo when the lasso also catches nearby tone), COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 940,455 bytes, md5 5e137785aa5e5884961a20201a3fafba; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- 2026-12-20 12:01: built 1.0.5 (versionCode 24) with FEAT-0012 (the sample shows part of the user's own area, and a drag moves it), COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 942,399 bytes, md5 019bb3666712ad195b969ad720cd0305; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- 2026-12-20 12:38: built 1.0.6 (versionCode 25) with TASK-0071 (wait 1000 ms after opening the tone's layer; the sticker sent again when no box comes) and the bigger sample of TASK-0069, COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 942,641 bytes, md5 52933b9078c51956b2a85eee772195e4; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.

## Close-out, 2026-12-28
Closed with step 56 accepted as untested and the removal of the comparison cut.
