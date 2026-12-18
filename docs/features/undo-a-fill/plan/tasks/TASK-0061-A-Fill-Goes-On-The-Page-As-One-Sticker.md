---
type: "[[task]]"
id: TASK-0061
title: "A fill goes on the page as one sticker, so one tap on the Supernote's undo takes it away"
status: backlog
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "L"
due: ""
depends: ["[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]", "[[TASK-0059-No-New-Layer-On-A-Full-Page]]"]
blocks: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]"]
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# A fill goes on the page as one sticker, so one tap on the Supernote's undo takes it away

Today a fill greys out the Supernote's undo button, also for the user's own strokes, because it writes its marks into the note's file and then reloads the note. After this task a fill puts its marks on the page as one sticker, which the Supernote's undo treats as one step. One tap on undo takes the whole fill away, and the strokes before it can still be undone. When a step of that way is refused, the fill is drawn the old way, and the screen stays open and says that undo cannot take this fill away.

Replace with old tone to remove is [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]. Until that task lands, a fill that must remove old tone takes the old way.

## How the fill goes in
The steps were measured on an A5 X2 with supernote-event-probe; the facts are in supernote-plugins-common `docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo". supernote-composition-guides built the same route (its TASK-0008, `src/supernote.ts` and `__tests__/draw.test.ts`); that is Edwin's own code and may be copied, without naming it in the code.
1. Save the note and read the layers, as today. The layer comes from `resolveLayerChoice` ([[TASK-0059-No-New-Layer-On-A-Full-Page]]).
2. Make the elements with `createElement(700)`, as `makeElements` does today, each with the tag of [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]. The background group goes first, then the marks, as the insert calls send them today.
3. Write them to one sticker file with `convertElement2Sticker`: `tone.sticker` in the plugin's own folder (`PluginManager.getPluginDirPath`). The same name is written again by each fill.
4. Make the layer with `insertLayer` when it is new. When the tone's layer is not the open one, open it with `modifyLayers`, since a sticker always lands on the open layer. The list sent to `modifyLayers` leaves out the Background Layer (it fails with error 107 otherwise, REF-0002).
5. `insertSticker`, then wait until `getLassoRect` answers (about 0.4 s on the probe). Move the box to the marks' place with `resizeLassoRect`, keeping the box's own width and height; resizing it shrinks the marks by about 2 % (REF-0004). Then `setLassoBoxState(2)` closes the selection, which adds the undo step.
6. Open the user's own layer again. Do not call `reloadFile`: it empties the undo list.

## When the sticker way is refused
- Before the sticker is on the page (no plugin folder, `convertElement2Sticker`, `modifyLayers` or `insertSticker` refused): draw the old way, `insertElements` and `reloadFile`, as today.
- The sticker is on the page but cannot be placed: take it away with `deleteLassoElements` and draw the old way. If that also fails, the report says marks are on the page in the wrong place, and the screen says so.
- **Bent lines.** A fill can hold polygons: the Along pattern's lines and Hand Loose strokes, drawn as one shape each (`BENT_LINE_AS`). Only straight lines have been put in a sticker so far. When the sticker is refused and the marks hold polygons, try once more with the bent lines as straight pieces, as the insert does today; then the old way.

## Definition of Done
- [ ] `drawTone` in `src/supernote.ts` draws by the steps above, with the old way as the fallback. The `FillReport` says which way it went (for example `undo: 'works' | 'refused' | 'lost'`), and the device log has one line saying which way and why.
- [ ] A good fill by sticker closes the screen as today (`closesAfterFill` no longer asks for `reloaded` on that way). A fill drawn the old way keeps the screen open with a plain sentence from `src/plan.ts`, for example "The tone is drawn, but undo can't take this fill away."
- [ ] **The progress bar** keeps its steps. "Drawing" now covers writing the sticker and placing it, and fills by time as today, from a time per mark for the sticker way. Until [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]] measures it, that time is `DRAW_SECONDS_PER_MARK`. The device log gives the time of `convertElement2Sticker`, `insertSticker` and the placing, each on its own line, with the number of marks.
- [ ] The hold that keeps the tablet awake ([[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]) covers the sticker way too, and is given back in every ending.
- [ ] **A stand-in Supernote for jest,** in `__tests__/draw.test.ts`, with layers and an open layer, a lasso, a sticker file and an undo list, as Composition Guides' stand-in has. Tests: one fill is one undo step and an earlier stroke stays undoable; the sticker way calls none of `insertElements`, `reloadFile`, `deleteElements`, `deletePageElements`, `insertPageElements` or `batchUpdatePageElements`; the marks land on the chosen layer and the user's layer is open again; each refused step falls back and the screen keeps its sentence; a refused sticker with polygons tries pieces first; a fill of 3000 marks (`MAX_MARKS`) goes in as one sticker.
- [ ] Breaking the route once (for example calling `reloadFile` at the end) makes a test fail. Tried once, put back, written in Notes.
- [ ] The README says that one tap on undo takes a fill away, and when it cannot.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- **One sticker for the whole fill.** The undo list holds 20 steps at most, and Edwin does not want each mark to be its own step: "having each stroke to be undone is definitely not what we want but having a separate button goes to far". If the tablet refuses a sticker of thousands of marks, the fill takes the old way. Splitting a large fill into a few stickers, each one undo step, is a question for Edwin only if the tablet run shows it is needed ([[FEAT-0009-Undo-A-Fill-With-One-Tap]], open question 1).
- The user started Tone Fill from a lasso, so their selection may still be open when the fill starts. Whether `insertSticker` needs it closed first, and whether closing it is an undo step, is a tablet check ([[TST-0008-Undo-A-Fill-On-Device]]). If it must be closed, close it with `setLassoBoxState(2)` before the sticker goes in.
- Files: `src/supernote.ts` (`drawTone`, `drawToneTimed`, `makeElements`, new sticker and layer helpers), `src/plan.ts` (`FillReport`, `closesAfterFill`, `fillMessage`, the progress steps), `App.tsx` (only if the message needs it), `__tests__/draw.test.ts` (new), `README.md`.
