---
type: "[[task]]"
id: TASK-0074
title: "Build it, and time and look at pen-stroke tone on the tablet"
status: backlog
phase:
owner: unassigned
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
parent: "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"
effort: "S"
due: ""
depends: ["[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]"]
blocks: []
related: ["[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# Build it, and time and look at pen-stroke tone on the tablet

The README describes the new tone, the build goes to the tablet, and Edwin walks [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]. The run gives the real seconds per mark and shows whether dots and bends look right.

## Definition of Done
- [ ] The README says how tone is drawn now, what Replace removes, and that the Supernote's lasso takes a tone mark only when the whole mark is inside it.
- [ ] A new version is built with `npm run build:plugin` and copied to `MyStyle` with `npm run install:device`; Edwin is told its version.
- [ ] Edwin walks [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]. The log is read over USB right after each fill, because the tablet keeps only the last minute or two: `adb logcat -d -v time | rg TFTIME`.
- [ ] The measured times per mark replace the ones from the test, in `src/plan.ts` and in [[RISK-0001-A-Fill-May-Take-Too-Long]].
- [ ] The first three open questions of [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]] are answered from the run. If dots or bends look wrong, that kind goes back to its old way.
- [ ] What the run taught is drafted for supernote-plugins-common REF-0015, "Not known".

## Notes
- The checks that wait for 1.0.6 (TST-0008, TST-0009, TST-0010) can be walked on this build in the same sitting.
