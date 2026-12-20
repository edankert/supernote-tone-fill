---
type: "[[task]]"
id: TASK-0063
title: "Run undo of a fill on the tablet with Edwin, and settle what only the tablet can show"
status: backlog
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]"]
blocks: []
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]"]
tests: ["[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Run undo of a fill on the tablet with Edwin, and settle what only the tablet can show

The sticker way has run on a tablet only in a probe, with at most 48 straight lines. This task installs the 1.0.1 build, Edwin walks [[TST-0008-Undo-A-Fill-On-Device]] on a copy of a note, and the device log settles the open points: large fills, bent lines, layers, the user's open lasso, and what the lasso hands over. It runs in the same sitting as the other 1.0.1 checks ([[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]).

## Definition of Done
- [ ] The build of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]] is installed, and Edwin is told its version.
- [ ] Edwin walks [[TST-0008-Undo-A-Fill-On-Device]]. The log is read over USB soon after each step, because the tablet keeps only the last minute or two: `adb logcat -d -v time | rg "TFTIME|RedoUndoStack|setUndoState"`. Each step's result goes into TST-0008's Evidence.
- [ ] Every open point in TST-0008's "What only the tablet can show" has an answer in its Evidence.
- [ ] The time per mark of the sticker way is measured on a fill of several hundred marks and on one of over 2000. The progress bar's figure for the sticker way is set from it, and the estimate above Fill is checked against it.
- [ ] If a large fill is refused as one sticker, the measured size is put to Edwin with the choice: the old way for large fills, or a few stickers and a few taps ([[FEAT-0009-Undo-A-Fill-With-One-Tap]], open question 1).
- [ ] [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]] gets what the tablet showed. The lines for supernote-plugins-common REF-0004, "Undo", are drafted for Edwin, since that is another repository.

## Notes
- 2026-12-20: this run also decides whether the sticker way stays. It is no faster than the old way (about 64 ms a mark against 66), so it is worth keeping only if undo works reliably; see "Speed: the sticker way is no faster" in [[FEAT-0009-Undo-A-Fill-With-One-Tap]]. Record each fill's outcome (undo kept, lost, or failed) in TST-0008's Evidence so Edwin can decide.
- Undo empties itself when the page changes, so each step stays on one page.
