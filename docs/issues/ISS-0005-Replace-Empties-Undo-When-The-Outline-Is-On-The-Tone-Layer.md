---
type: "[[issue]]"
id: ISS-0005
title: "Replace empties the undo list when the outline is on the same layer as the tone"
status: fixed
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23, after a small Replace on 1.0.11: \"there was an issue with the latest draw, please check\"", "Edwin, 2026-12-23: \"yes, the lost undo is what I meant\" and \"I do think people accidentally or not might write on the tone layer and we need to be able to handle this\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "src/supernote.ts (drawToneTimed, takeOldToneAway, removeThroughFile)"
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
related: ["[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
tests: ["[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# Replace empties the undo list when the outline is on the same layer as the tone

## Problem
Edwin replaced the tone in a small outline. The new tone is right, but undo and redo are both grey afterwards, so nothing he did before on that page can be undone either. The fill also took 17.8 s for 50 lines.

> [!quote] As reported (Edwin, 2026-12-23)
> there was an issue with the latest draw, please check

Edwin confirmed that the lost undo is what he meant. He wants Replace to work with undo when someone draws on the tone's layer, by accident or not.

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

**How the outline can end up on the layer "Tone" without anyone choosing it.** Opening a layer is most likely a step in the undo list too. For a fill from Main Layer the plugin opens "Tone", places the tone and opens Main Layer again. On 2026-12-23 at 09:04 the list grew at each of the three: "undoList 6", "7", "8" (note app's log, 1.0.11). So the first undo would only open "Tone" again, the second would take the tone away, and the user would still be on "Tone". What is drawn next lands there. This was read from the log. Edwin saw it on 1.0.27 on 2026-12-24: "undo and redo need 2 steps, since there is also a layer switch in the undo and redo".

That also touches [[FEAT-0009-Undo-A-Fill-With-One-Tap]]: from another layer, taking a fill away would need two taps and not one, and a third to get back to the own layer.

Edwin, 2026-12-23: "Don't worry about the undo functionality, you are doing everything right there, work on the actual reason we see this issue." So these steps stay as they are.

## What is done
- **The page says so when it opens,** whenever the outline is on the layer the tone goes on and Old tone is on Replace. The user can put the outline on another layer, or fill and know that undo will not work. After the fill the page closes as usual ([[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]). Edwin decided this on 2026-12-23 and saw it work on 1.0.16: "The message shows." Replace still empties undo there. The issue stays open until [[TST-0008-Undo-A-Fill-On-Device]] has been walked.
- **Not built:** several small lassos inside the outline, which would touch only tone ([[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]]).
- **Not possible:** deleting the outline with the tone and drawing a copy back. The copy would not be the user's own stroke any more.

## Close-out, 2026-12-24
Fixed by the warning, on Edwin's decision of 2026-12-23. Replace with the outline on the tone's layer still empties undo; the page now says so beforehand. [[TST-0008-Undo-A-Fill-On-Device]] step 8 held on the walk on build 1.0.27, 2026-12-24.
