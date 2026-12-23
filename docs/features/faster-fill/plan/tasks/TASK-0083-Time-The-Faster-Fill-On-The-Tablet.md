---
type: "[[task]]"
id: TASK-0083
title: "Time the faster Fill on the tablet and correct the seconds on the screen"
status: backlog
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]"]
blocks: []
related: ["[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0012-Faster-Fill-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]", "[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# Time the faster Fill on the tablet and correct the seconds on the screen

Edwin's fills on the new build show whether Fill is fast enough. The goal is about 15 s or less for a fill that took 35 s: Dots with Replace, about 2,000 new strokes, about 2,700 old ones and about 4,000 items on the page. That number is an estimate. The run also gives the figures for the seconds the screen shows before a fill, which are too high today.

## Definition of Done
- [ ] A new version is built with `npm run build:plugin` and installed with `npm run install:device`, without the extra timing of the trial. Edwin is told its version.
- [ ] Edwin walks [[TST-0012-Faster-Fill-On-Device]]. The log is read right after each fill (`adb logcat -d -v time | rg TFTIME`), because the tablet keeps only the last minute or two.
- [ ] At least three fills are timed: a small one, a large one without old tone, and a large one with Replace. Each step's time, with the call and Kotlin apart, is in [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured", beside the times of build 1.0.10.
- [ ] The goal is met. If it is not, the note says which step holds the time and whether the library call or the plugin takes it, and the question goes to Edwin.
- [ ] `FILL_FIXED_SECONDS` and the seconds per mark for pen strokes (`MARK_SECONDS.stroke`) come from these fills. The figures for shapes stay. When a Replace costs at least 3 s more than a fill without old tone, the screen counts the two apart. For the timed fills, the screen's figure is at most a quarter off.
- [ ] The parts of the progress bar (`STAGE_SHARES`) follow the measured times. Today reading and removing the old tone gets a twentieth of the bar and took about a quarter of the time.
- [ ] The tablet is still held awake long enough for the slowest fall-back (`holdMs`, which uses the same figures). A test covers it.
- [ ] The README names no time that is no longer true.
- [ ] What the run taught is drafted for supernote-plugins-common: REF-0013 (Kotlin calling the library's module, the thread, the identity) and REF-0015 (time per stroke).
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.

## Notes
- `FILL_FIXED_SECONDS` is 11 and comes from shapes on a page of 5,931 items. The screen said about 39 s for a fill that took 29.1 s ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]], Handoff).
- A fill without Replace does not read the page at all, so its fixed part is only saving, the layer and placing the sticker.
- [[TST-0008-Undo-A-Fill-On-Device]] and [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] can be walked in the same sitting. Both are still open, and this feature touches what they check.
