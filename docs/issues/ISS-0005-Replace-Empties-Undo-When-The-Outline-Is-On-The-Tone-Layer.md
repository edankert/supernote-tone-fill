---
type: "[[issue]]"
id: ISS-0005
title: "Replace empties the undo list when the outline is on the same layer as the tone"
status: triage
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, after a small Replace on 1.0.11: \"there was an issue with the latest draw, please check\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "src/supernote.ts (drawToneTimed, takeOldToneAway, removeThroughFile)"
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
related: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
tests: ["[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# Replace empties the undo list when the outline is on the same layer as the tone

## Problem
Edwin replaced the tone in a small outline. The new tone is right, but undo and redo are both grey afterwards, so nothing he did before on that page can be undone either. The fill also took 17.8 s for 50 lines.

> [!quote] As reported (Edwin, 2026-12-23)
> there was an issue with the latest draw, please check

He did not say what he saw. That undo is the issue he means is read from the log and from the screen.

## Repro
1. Open the layer "Tone" in the Layers panel and draw a closed outline on it.
2. Lasso it, tap "Shape tone" and Fill. Undo works.
3. Lasso it again, set Old tone to Replace and Fill.

## Expected
The old tone goes, the new tone comes, and undo takes both steps back, as it does when the outline is on another layer.

## Actual
The tone is replaced, and the screen says "Undo can't take this fill away." The whole undo list is empty.

## Evidence
The tablet's log, 1.0.11, 2026-12-23, 08:55:50 to 08:56:26:
- The outline is "on layers 1", which is the layer "Tone", and the tablet had that layer open ("mCurrentLayer LAYER1").
- "lasso holds 53 items, 52 carry Tone Fill's tag, Replace expected 52 […] not exactly the old tone, so nothing is deleted (it holds a pen stroke that is not Tone Fill's own tone)". The 53rd item is the outline.
- The fill then went through the note's file (`deleteElements`, `insertElements`, `reloadFile`), which empties the undo list.

## Cause
The lasso takes everything in its rectangle on the open layer, and deleting takes all of it. With the outline in it, the plugin does not delete, because that would take Edwin's own line away. That part is right. What is left is the old way, which costs the undo list. [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]] foresaw this and left open how often it would happen in real drawing.

**Not known: why the outline was on the layer "Tone".** After the large fill the plugin opened layer 0 again ("modifyLayers, open 0", 08:44:01). Half a minute later the outline was drawn on layer 1. Either Edwin chose that layer, or undoing the large fill opened it. Step 6 of the session asked him to undo that fill once. If undo does open the tone's layer, everyone who undoes a fill goes on drawing on "Tone" without noticing.

## Possible ways out
- **Say it before the fill.** The screen knows the outline's layer when it opens. It could say that a Replace here cannot be undone, and how to avoid it.
- **Several small lassos inside the outline.** A rectangle that does not touch the outline holds only tone. Each one is a step of its own in the undo list, and Dots would need many.
- **Not possible:** deleting the outline with the tone and drawing a copy back. The copy would not be Edwin's own stroke any more.
