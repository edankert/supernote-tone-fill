---
type: "[[task]]"
id: TASK-0062
title: "Replace takes the old tone away with a lasso, so undo can bring it back"
status: backlog
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "M"
due: ""
depends: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]"]
blocks: ["[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]"]
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Replace takes the old tone away with a lasso, so undo can bring it back

With Old tone on Replace, a fill removes the old tone in the area with `deleteElements` and then draws. Removing it that way cannot be undone, and it needs the reload that greys out undo. After this task Replace takes the old tone away with a lasso first, then puts the new fill on as one sticker ([[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]). The first tap on undo takes the new fill away, and the second brings the old tone back. That order, old tone out with a lasso before the sticker, is the only one shown to keep undo (supernote-plugins-common REF-0004, "Undo").

## How the old tone goes
1. Write the sticker file first, so most things that can fail do so before anything is removed.
2. Open the tone's layer, since `lassoElements` takes only items of the open layer (REF-0004, "The lasso").
3. `lassoElements` with the rectangle round the area, kept inside the page. Read what it holds with `getLassoElements`.
4. Delete with `deleteLassoElements` only when the lasso holds exactly the marks Replace removes today: the elements `toneElementsToRemove` names for the same layer, area and rule ('tagged', or 'all' on a layer of its own, [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]). One item more or less, and nothing is deleted.
5. Otherwise close the selection with `setLassoBoxState(2)` and draw the whole fill the old way, with the sentence that undo cannot take it away.

A lasso takes everything that lies even partly in its rectangle. So it catches the outline when the tone is on the outline's layer, and it catches a neighbouring fill that reaches into the rectangle. Those fills take the old way. How often that happens in real drawing is a tablet check ([[TST-0008-Undo-A-Fill-On-Device]]).

## Definition of Done
- [ ] A pure function in `src/plan.ts` decides whether what the lasso holds is exactly the old tone (a "lasso verdict"), and another gives the lasso's rectangle for an area. Unit tests: exactly the old tone; one stroke of the user's in it; a mark of another fill partly in the rectangle; a line with another plugin's tag (`fg1|…`), which [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]] spares; old tone from 1.0.0 with the tag `tone-fill`; the rule 'all'.
- [ ] `drawTone` removes old tone by the steps above on the sticker way, and by `deleteElements` only on the old way.
- [ ] The device log has one line for the lasso: how many items it holds, how many carry Tone Fill's tag, how many old marks Replace expected, and the verdict.
- [ ] Stand-in tests in `__tests__/draw.test.ts`: Replace makes two undo steps, and two taps bring the old tone back; a stroke of the user's inside the rectangle on the tone layer stays and the fill takes the old way; nothing is removed when the sticker file could not be written.
- [ ] Breaking the verdict once (accepting one extra item) makes a test fail. Tried once, put back, written in Notes.
- [ ] The README says that Replace with undo takes two taps: one for the new tone, one for the old.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- **What `getLassoElements` hands over.** It gives each element with its `layerNum` (REF-0004). Whether it also gives `userData` and `numInPage` has not been seen on a tablet. The verdict should compare by `numInPage` when it is there, and by count, layer, kind and tag otherwise. The tablet run records which.
- Tone Fill's own risk for this is [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]].
- Files: `src/plan.ts` (the verdict and the rectangle, beside `toneElementsToRemove`), `src/supernote.ts` (`drawToneTimed`), `__tests__/plan.test.ts`, `__tests__/draw.test.ts`, `README.md`.
