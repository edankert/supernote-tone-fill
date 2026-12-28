---
type: "[[issue]]"
id: ISS-0006
title: "With handwriting on the tone's layer inside the shape, Replace empties undo and the screen stays open"
status: fixed
phase:
owner: unassigned
created: 2026-12-24
updated: 2026-12-28
source: ["Edwin, 2026-12-24, on step 12 of the walk on 1.0.27: \"yes but could not undo, which is probably expected, the page stayed open (capture this situation and create an issue, a future version we might want to fix that the page stays open)\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "src/plan.ts (closesAfterFill, undoNotice), src/supernote.ts (drawToneTimed)"
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
related: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]", "[[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]]", "[[TASK-0104-The-Screen-Always-Closes-After-Fill]]"]
tests: ["[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# With handwriting on the tone's layer inside the shape, Replace empties undo and the screen stays open

## Problem
Edwin replaced the tone in a rectangle with a handwritten word inside it, on the layer "Tone". The word stayed and the new tone is right. But the fill could not be undone, and Tone Fill's screen did not close by itself afterwards.

Edwin expected that undo would not work. The screen staying open is what a future version might change. It is not planned for the current one.

## Repro
1. On Main Layer draw a large rectangle and fill it, with the tone on the layer "Tone".
2. Open the layer "Tone" and write a word by hand inside the rectangle.
3. Lasso the rectangle, tap "Shape tone", set Pattern Dots and Old tone to Replace, and Fill.

## Expected
The word stays, the tone is replaced, and the screen closes by itself, as after other fills.

## Actual
The word stays and the tone is replaced. The Supernote's undo list is empty, and the screen stays open with "Undo can't take this fill away."

## Evidence
The tablet's log, 1.0.27 (versionCode 46), 2026-12-24, 14:07:32 to 14:07:57:
- "the lasso named the old tone among other marks (it holds a pen stroke that is not Tone Fill's own tone): 2787 old marks in 1 runs".
- "by way of the note's file, because: old tone: it lies among marks that are not Tone Fill's own", then `deleteElements` 2787, `insertElements` 1397 and `reloadFile`.
- "1397 of 1397 marks on "Tone" […] 2787 old marks removed […] total 25583 ms […] undo refused".
- It is also slower than a Replace by sticker: 25.6 s, where the screen counts on about 19 s for this many strokes.

## Cause
Deleting what the lasso holds would take the word too, so the plugin removes the old tone through the note's file. That is right, and it empties the undo list. The screen then stays open on purpose, so the user reads that undo does not work (`closesAfterFill`).

For an outline on the tone's layer the screen says this before the fill, and can therefore close ([[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]). For handwriting inside the shape it cannot say so yet: the plugin only sees the word during the fill, when it opens the tone's layer and lassos the area.

## Decision
Edwin, 2026-12-28: "I don't want the screen to stay open in any case […] having no undo is not such a big deal either." [[TASK-0104-The-Screen-Always-Closes-After-Fill]] closes the screen after every fill. That undo is empty after such a fill stays as it is.

## Close-out, 2026-12-28
Fixed in 1.0.30. Edwin wrote a word on the layer "Tone" inside a filled shape and replaced the tone: 1,557 dots in, 201 lines out, 17.6 s. The word stayed, and the screen closed by itself. Undo is still empty after such a fill; that is accepted.

## Ideas for a later version
- Find out before the fill whether anything else lies on the tone's layer inside the shape, and say so then. That needs the layer opened or the page read, about 2 s or more when the screen opens.
- Take only the tone with several small lassos, so undo keeps working ([[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]]).
