---
type: "[[task]]"
id: TASK-0055
title: "Run the native band and area on the tablet, compared once with the JavaScript"
status: done
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "S"
due: ""
depends: ["[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
blocks: []
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
tests: ["[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# Run the native band and area on the tablet, compared once with the JavaScript

The figures of this feature are estimates until Edwin runs a build on the tablet. This task makes a build that also compares the native answer with the JavaScript one once, hands it to Edwin, reads the device log, and then takes the comparison out again. It follows Perspective Guides' TASK-0098 and TASK-0099.

## Definition of Done
- [x] A build for this run does, once after each plugin start, the JavaScript band and area beside the native ones, and logs "TFTIME screen: band compare cells native N, js N, differ D" and the same for the area. It also logs the JavaScript's time. That first band costs about 30 s more on the long line; the screen says "Working out the tone…" meanwhile. Evidence: the builds from 1.0.1 had `COMPARE_NATIVE_WITH_JS` on until 1.0.20, and logged "differ 0" (Notes below; the JavaScript time is part of the 16.4 s named there).
- [x] The build is installed with `npm run install:device`, and Edwin is told its version. It is the build of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], so this run shares one sitting with the other 1.0.1 checks. Evidence: build 1.0.1 was made, put in `MyStyle` and named to Edwin ([[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Notes); [[TST-0002-Tone-Fill-On-Device]] Evidence, step 54, was run on it.
- [~] Edwin runs [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]. The host log and the TFTIME lines are read over USB (`adb logcat -d | rg 'TFTIME|nativeCodePackage|getPackages|ClassNotFound|Failed to load'`) soon after, since the tablet's log keeps only a minute or two. The result goes into TST-0007's Evidence and the working ledger. Edwin ran steps 2 to 7 on 1.0.27 and the results are in the Evidence and the ledger. The host's load lines were not recorded. The host did load the package: on 1.0.29 the log has "area native 642 ms (in Kotlin 369 ms)" and "made 120 pen strokes through Kotlin", which cannot be logged otherwise.
- [~] **Pass:** the host loads `app.npk` and finds Tone Fill's package; "differ 0" for the band and the area; the band native under 5000 ms on the long line; the area native under 500 ms on the 872-point outline; taps answer within a second during the work. **Miss on time only:** [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]] is put to Edwin with the measured figures. **Differ above 0:** the cells that differ are logged by position, and the cause is fixed in Kotlin before anything ships. "differ 0" is in the Notes below, the band took 1.7 to 2.5 s, and each choice turned black at once. The first area after loading took 711 ms against 500 (642 ms on 1.0.29, then 155 ms at the second opening). Edwin accepted that on 2026-12-28 ("yes"), and [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]] is cancelled.
- [~] The comparison is removed, and `npm test`, `npx tsc --noEmit`, `npm run lint` and `npm run build:plugin` pass. Cut: the comparison code stays on purpose, switched off with `COMPARE_NATIVE_WITH_JS = false`, so a later change to the Kotlin can be compared again. `npm test` (22 suites, 1065 passed), `npx tsc --noEmit` and `npm run lint` are clean on 2026-12-28, and build 1.0.29 succeeded.
- [~] [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]] gets what the tablet showed: load lines, times, memory if logged. The times are written there. The load lines were not recorded and memory was not logged.

## Notes
- **Switched off in 1.0.20, 2026-12-23, before the walk of TST-0007.** Edwin: "It took very long to read the original page for edge tone". Of the 25.5 s that Edge tone needed to open, the comparison took 16.4 s. It runs on the first area and the first band after every start of the plugin, and the screen waits for it.
- **What it showed until then, all on 2026-12-23:** seven areas (four of 119,300 and three of 23,415 cells), six sets of lines (247 or 58 lines) and two bands (5,101 and 22,879 cells). "differ 0" every time, and the largest difference in the share was 0.
- **The code of the comparison stays,** behind `COMPARE_NATIVE_WITH_JS` (now false), so a later change to the Kotlin can be compared again. So the box "The comparison is removed" is not ticked.
- Read the module's own time (K in "in Kotlin K ms") beside the whole time (N). A large gap means the bridge or the unpacking costs too much, which [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] then revisits.
- Record the "marks" step's time too. If it is now the slowest step of the screen, that is a follow-up, not part of this feature.

## Close-out, 2026-12-28
Closed with the four boxes above accepted or cut, each with its reason.
