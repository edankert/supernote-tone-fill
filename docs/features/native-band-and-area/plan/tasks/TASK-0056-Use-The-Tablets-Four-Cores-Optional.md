---
type: "[[task]]"
id: TASK-0056
title: "Use the tablet's four cores for the band (optional, only if the tablet run misses its targets)"
status: cancelled
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "M"
due: ""
depends: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]"]
blocks: []
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# Use the tablet's four cores for the band (optional)

This task is built only if [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] shows the band above 5 s on the long line, and Edwin chooses to go on. The tablet has four Cortex-A55 cores, and the module uses one. Using all four could bring the band to perhaps 2 s (ISS-0001, handoff 2026-12-18 16:57).

## Why it is not part of the first build
- **The slow part cannot simply be split.** The sweeps that find each cell's nearest piece run row after row, and each cell uses the answer of the cells before it. Splitting the grid into strips that run side by side needs an overlap between strips and a final pass, which is a different method.
- **A different method can give a different answer.** Where two pieces lie at the same distance from a cell, the order of the sweep settles which one is nearest. A split grid can settle it the other way, so the cells would no longer be the same as the JavaScript fallback's, which this feature promises.
- **The other plugins share the host.** Four busy threads in the shared plugin host take the cores from everything else on the tablet, and their memory adds to the plugin's budget.
- **It may not be needed.** The estimate for one core is 1.5 to 5 s.

## Definition of Done
- [ ] The parts that can run side by side without changing the answer are used first: per-line work such as the free ends and the grown grids. The marks' band and the background's band already come from one pass ([[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]).
- [ ] If that is not enough, the sweeps are split into strips with an overlap, and the shared fixture shows the same cells as the JavaScript, or the differences are put to Edwin with their count before anything ships.
- [ ] The number of threads is at most four and the module's peak memory is written in Notes.
- [ ] The tablet run of [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] is repeated, with "differ 0".
- [ ] `cd android && ./gradlew :app:testDebugUnitTest`, `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Cancelled, 2026-12-28
Asked whether about 0.7 seconds is fine for finding the first shape after the plugin loads, with the suggestion to accept it and drop this task, Edwin: "yes". The band, which this task was for, took 1.7 to 2.5 s on a 2,005-point line against a limit of 5 s ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], Evidence).
