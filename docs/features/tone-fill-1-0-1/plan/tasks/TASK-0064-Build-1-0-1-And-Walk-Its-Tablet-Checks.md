---
type: "[[task]]"
id: TASK-0064
title: "Build 1.0.1 and walk its tablet checks with Edwin in one sitting"
status: doing
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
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
- [ ] Every task before this one in the order of FEAT-0008's `plan/PLAN.md` is done, except [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] and [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]], which run in this sitting.
- [ ] `npm run build:plugin` makes the build, with the one-time comparison of [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] in it. `npm run install:device` puts it on the tablet, and Edwin is told the version.
- [ ] Edwin walks, in this order: [[TST-0002-Tone-Fill-On-Device]] steps 54 to 57 (the full page, the back button, the tag, the kept area), [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] (the native band and area, and the one pass), and [[TST-0008-Undo-A-Fill-On-Device]] (undo). The log is read after each check, as each check says.
- [ ] Each result goes into the check's Evidence and the working ledger (`docs/releases/ledgers/`).
- [ ] A step that fails gets its fix under the task that built it, and only that step is walked again on a new build.
- [ ] After the sitting, [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] takes the comparison out, and the build without it is the 1.0.1 candidate. Edwin is told its version.

## Notes
- 2026-12-18 22:41: build 1.0.1 (versionCode 20) made with `npm run build:plugin`, with `COMPARE_NATIVE_WITH_JS` on for the one-time comparison. `app.npk` is 710,852 bytes and holds `com.tonefill.ToneFillGridPackage`; the `.snplg` is 937,879 bytes and its `PluginConfig.json` names `"nativeCodePackage": "/app.npk"` and the package under `reactPackages`. The build took 17 s. Each build raises the version, so the build without the comparison will be 1.0.2.
- 2026-12-19 11:57: build 1.0.2 (versionCode 21), still with the comparison on, after TST-0002 step 54 showed the Supernote refusing the sticker on 1.0.1 (fixed under [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]). The `.snplg` is 937,887 bytes, md5 36b67a69fd432f01cec313a1e0975026, the same in `MyStyle`. The build without the comparison comes after 1.0.10 (1.0.3 was built on 2026-12-19 for the drop-downs, 1.0.4 to 1.0.6 on 2026-12-20 for TASK-0067, FEAT-0012 and TASK-0071, 1.0.7 to 1.0.9 on 2026-12-22 for FEAT-0013, TASK-0075 and TASK-0076, and 1.0.10 on 2026-12-23 for TASK-0077 and TASK-0078, all with the comparison still on).
- The tablet keeps only the last minute or two of its log, so read it right after each step.
- [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]] is put to Edwin only if TST-0007 misses its time targets.
- 2026-12-19 16:42: built 1.0.3 (versionCode 22) on Edwin's word ("build 1.0.3 now"), with FEAT-0011 (drop-downs for Preset, Pattern, Angle and Reach, and the line over "▼ More below") and COMPARE_NATIVE_WITH_JS still on, so TST-0007 can still compare. `ToneFill.snplg` is 939,514 bytes, md5 07355b13e1c7b99929f09e1375e39f52; the same md5 is in /sdcard/MyStyle/ToneFill.snplg. The 1.0.2 checks (TST-0002 steps 54, 56, 57, TST-0007, TST-0008) are walked on 1.0.3 instead.
- 2026-12-20 11:27: built 1.0.4 (versionCode 23) with TASK-0067 (a Replace keeps undo when the lasso also catches nearby tone), COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 940,455 bytes, md5 5e137785aa5e5884961a20201a3fafba; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- 2026-12-20 12:01: built 1.0.5 (versionCode 24) with FEAT-0012 (the sample shows part of the user's own area, and a drag moves it), COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 942,399 bytes, md5 019bb3666712ad195b969ad720cd0305; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- 2026-12-20 12:38: built 1.0.6 (versionCode 25) with TASK-0071 (wait 1000 ms after opening the tone's layer; the sticker sent again when no box comes) and the bigger sample of TASK-0069, COMPARE_NATIVE_WITH_JS still on. `ToneFill.snplg` is 942,641 bytes, md5 52933b9078c51956b2a85eee772195e4; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
