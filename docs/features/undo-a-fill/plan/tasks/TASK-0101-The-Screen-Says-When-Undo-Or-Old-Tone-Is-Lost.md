---
type: "[[task]]"
id: TASK-0101
title: "The screen says when a fill cost you undo or the old tone"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0009 and FEAT-0013, round 1, 2026-12-28, on 2465940", "Edwin, 2026-12-28: \"yes, start the final reviews\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---
# The screen says when a fill cost you undo or the old tone

When the Supernote refuses a step of a fill, the screen can close as if all went well while undo is gone, or stay silent about old tone that was removed. Two independent reviewers found three such cases by making the stand-in Supernote refuse a step. None was seen on a tablet.

## The three cases
1. **The selection does not close after the sticker is placed.** Closing it is what adds the undo step. `placeSticker` in `src/supernote.ts` only writes to the log and answers `works`, so the screen closes.
2. **The outline is on the tone's layer, there is no old tone, and the sticker is refused.** `closesAfterFill` in `src/plan.ts` closes the screen because the page warned beforehand. The warning was only about replacing tone, and nothing was replaced.
3. **Replace removed the old tone through the note's file, and the new marks then fail.** The message says only "The tone was not drawn." When no mark can be made at all, `drawThroughFile` throws, so the note is not reloaded either and the page may still show the old tone.

## The change
1. After placing, closing the selection is tried once more after `LASSO_WAIT_MS`. When it is refused again, the fill reports a new undo way, `unsure`: the marks are on the page and in their place. It is handled as `works` is everywhere else (save, layer back, no reload), but the screen stays open and adds "Undo may not take this fill away."
2. `closesAfterFill` closes after a warned fill only when old tone was removed (`removed > 0`).
3. Once old tone is gone, a failure to make or insert the new marks ends in a report and not in a throw, so the note is reloaded and the user's layer opened again. The message is then "The old tone was removed, but the new tone was not drawn. Undo can't bring it back." and the reason. When the reload failed or the user is left on the tone's layer, the existing sentences for that are added.
4. The stand-in Supernote in `__tests__/draw.test.ts` counts opening another layer as an undo step, as the tablet does. The undo tests then show the real number of taps.
5. The comments on `UndoWay` and `closesAfterFill` say what is true now.

A fill where nothing is refused makes the same device calls, in the same order, as before.

## Definition of Done
- [ ] The three cases behave as described, each with a stand-in test that fails on the code from before.
- [ ] The stand-in counts a change of layer as an undo step, and the undo tests expect the taps the tablet needs.
- [ ] A fill without a refusal makes the same device calls as before.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
