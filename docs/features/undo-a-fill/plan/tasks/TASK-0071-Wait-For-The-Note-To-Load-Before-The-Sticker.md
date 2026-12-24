---
type: "[[task]]"
id: TASK-0071
title: "Wait for the note to load after opening the tone's layer, and send the sticker again when no box comes"
status: done
phase: 
owner: unassigned
created: 2026-12-20
updated: 2026-12-24
source: ["Edwin, 2026-12-20: \"The fill failed can you check whY?\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]"]
blocks: ["[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]"]
related: ["[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Wait for the note to load after opening the tone's layer, and send the sticker again when no box comes

A fill on 1.0.5 failed on the tablet (2026-12-20 12:26, 740 marks on "Tone", layer 1). The log shows the order:
1. `convertElement2Sticker` took 47,467 ms for 740 marks.
2. `modifyLayers, open 1` at 12:27:27.412.
3. `insertSticker` at 27.447, answered true at 27.453.
4. The note app started `loadNoteData` at 27.452, a reload caused by the change of layer. No selection box came for the sticker in ten asks, and `deleteLassoElements` was refused with 904 "No lasso action has been performed". The fill ended "undo lost (the sticker had no selection box, and it could not be taken away)".

So the sticker went in while the note was loading again after the change of layer, and the reload threw it away. supernote-composition-guides avoids this in two ways (`src/supernote.ts`): `openLayerForPage` waits `LAYER_LOAD_MS` = 1000 ms after `modifyLayers` before the next lasso or sticker, and `placeSticker` sends the sticker once more (`STICKER_TRIES` = 2) when no selection box comes. Tone Fill does neither.

## Definition of Done
- [x] After `modifyLayers` opens the tone's layer for a step on the page (the lasso of TASK-0062/0067, or the sticker), the fill waits `LAYER_LOAD_MS` = 1000 ms. No wait when the layer is already open, or when it goes back to the user's layer at the end. The device log says "layer: opened <id>, waiting 1000 ms for the note to load".
- [x] When no selection box comes after `insertSticker`, the sticker is sent once more; the log says so. If the second also gets no box, it ends as today.
- [x] Stand-in tests in `__tests__/draw.test.ts`: the wait comes between opening the layer and the first lasso or sticker; a stand-in that drops the first sticker gets a second, and the fill ends with undo kept; a stand-in that drops both ends as today.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- Done 2026-12-20, not yet run on the tablet. `openLayerForPage` in `src/supernote.ts` opens the tone's layer, logs "layer: opened <id>, waiting 1000 ms for the note to load" and waits `LAYER_LOAD_MS`. Only the open before the lasso and the sticker uses it; the open that gives the user's layer back does not wait. `placeSticker` sends `insertSticker` again only when `placedBox` found no selection box for the first, and logs "no selection box after 10 asks, so the sticker is sent again". If the second also gets no box, the sticker is taken away or reported lost as before. A refusal of the second `insertSticker` ends as 'lost', because the first one was accepted.
- Five stand-in tests were added to `__tests__/draw.test.ts`. `npm test`: 754 tests in 11 suites pass; `npx tsc --noEmit` and `npm run lint` are clean. The tablet check is TST-0008.
- The 47 s for `convertElement2Sticker` (64 ms a mark) is as slow as the old way's `insertElements` (66 ms a mark on 2026-12-20 09:47). The sticker buys undo, not speed. That is for Edwin to know, not for this task.

## Handoff
- 2026-12-20 12:40: in 1.0.6 (versionCode 25), in MyStyle on the tablet. Next: Edwin fills a new area and a Replace next to another fill, then undoes each; read `adb logcat -d -v time | rg TFTIME` right after. Look for "layer: opened", "sticker box after", "sent again" and the final "undo" words. Edwin still needs to hear that a sticker of 740 marks takes about 47 s to make, as slow as the old way.

## Close-out, 2026-12-24
The wait after opening the layer ran on the tablet (1.3 s with the opening, [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]], Notes), and [[TST-0008-Undo-A-Fill-On-Device]] held on the walk on build 1.0.27, 2026-12-24. The second send of a sticker was not seen on the tablet; only the stand-in tests cover it.
