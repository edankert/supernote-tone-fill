---
type: "[[task]]"
id: TASK-0063
title: "Run undo of a fill on the tablet with Edwin, and settle what only the tablet can show"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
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
- [x] The build of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]] is installed, and Edwin is told its version. Evidence: the walk ran on 1.0.27 (versionCode 46), installed on Edwin's tablet ([[TST-0008-Undo-A-Fill-On-Device]], Evidence, 2026-12-24).
- [x] Edwin walks [[TST-0008-Undo-A-Fill-On-Device]]. The log is read over USB soon after each step, because the tablet keeps only the last minute or two: `adb logcat -d -v time | rg "TFTIME|RedoUndoStack|setUndoState"`. Each step's result goes into TST-0008's Evidence. Evidence: [[TST-0008-Undo-A-Fill-On-Device]], Evidence, steps 1 to 11, the walk on build 1.0.27, 2026-12-24, with the recorded log. Undo takes one tap more when the outline is on another layer than the tone; Edwin accepted that on 2026-12-23.
- [x] Every open point in TST-0008's "What only the tablet can show" has an answer in its Evidence. Evidence: [[TST-0008-Undo-A-Fill-On-Device]], Evidence, "What only the tablet can show", 2026-12-28.
- [x] The time per mark of the sticker way is measured on a fill of several hundred marks and on one of over 2000. The progress bar's figure for the sticker way is set from it, and the estimate above Fill is checked against it. Evidence: 958 strokes took 9.8 s where the screen said 9 s, and 2,787 took 17.1 and 18.9 s where it said 17 s ([[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]], Evidence, 2026-12-24). The figures are `MARK_SECONDS` in `src/plan.ts`.
- [x] If a large fill is refused as one sticker, the measured size is put to Edwin with the choice: the old way for large fills, or a few stickers and a few taps ([[FEAT-0009-Undo-A-Fill-With-One-Tap]], open question 1). Evidence: it did not happen. 2,787 lines went in as one sticker twice ([[TST-0008-Undo-A-Fill-On-Device]], Evidence, steps 4 and 5), so there was nothing to put to Edwin.
- [x] [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]] gets what the tablet showed. The lines for supernote-plugins-common REF-0004, "Undo", are drafted for Edwin, since that is another repository. Evidence: the section "What the tablet showed" in that risk, and the draft below. The other repository is not edited.

## Notes
- 2026-12-20: this run also decides whether the sticker way stays. It is no faster than the old way (about 64 ms a mark against 66), so it is worth keeping only if undo works reliably; see "Speed: the sticker way is no faster" in [[FEAT-0009-Undo-A-Fill-With-One-Tap]]. Record each fill's outcome (undo kept, lost, or failed) in TST-0008's Evidence so Edwin can decide.
- Undo empties itself when the page changes, so each step stays on one page.

## Draft for REF-0004, "Undo" (for Edwin, not copied)
- A sticker is one undo step, also with 2,787 pen strokes in it (A5 X2, 2026-12-24).
- Opening another layer with `modifyLayers` is an undo step of its own. A plugin that opens a layer, places a sticker and opens the user's layer again needs one tap more on undo than the sticker alone.
- A layer made with `insertLayer` stays, empty, after the sticker on it is undone (2026-12-27).
- Deleting with a lasso is an undo step of its own, so replacing a drawing takes a tap for the new one and a tap that brings the old one back.

## Close-out, 2026-12-28
All boxes are met.
