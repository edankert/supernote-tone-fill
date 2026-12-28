---
type: "[[task]]"
id: TASK-0100
title: "A fill that makes a layer lands on that layer, not on Main Layer"
status: done
phase:
owner: unassigned
created: 2026-12-27
updated: 2026-12-27
source: ["Edwin, 2026-12-27: \"Make that change (the first way + the check) in all the other plugins including the drawing guides plugin. And document this in the common plugin project.\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0071-Wait-For-The-Note-To-Load-Before-The-Sticker]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# A fill that makes a layer lands on that layer, not on Main Layer

A fill that makes its own layer can put the tone on Main Layer. After `insertLayer` the note app loads the page again. It reads the list of layers when that load starts and writes it back 100 to 135 ms after `insertLayer` has answered. A `modifyLayers` sent before that answers success and is written over. The sticker then lands on Main Layer, which is still open.

Measured on an A5 X2 on 2026-12-27 by supernote-event-probe (its TST-0020; facts in supernote-plugins-common `docs/reference/REF-0002-Layers.md`).

## The change
1. `insertLayer` with `isCurrentLayer: true`, and no `modifyLayers` to open the new layer.
2. Wait `LAYER_LOAD_MS` (1 s).
3. Read `getLayers` and go on only when the new layer is the only open one. Otherwise open it once with `modifyLayers`, wait and read again. When it is still not open, send no sticker and say so.
4. Every way out after `insertLayer` opens the user's layer again.
5. A fill on a layer the page already has keeps its calls and its speed.

## Definition of Done
- [x] A fill that makes a layer follows steps 1 to 4 above, in `src/supernote.ts`.
- [x] A fill on an existing layer makes the same calls as before.
- [x] Stand-in tests in `__tests__/draw.test.ts` cover the new layer, the existing layer, a layer that does not open and a failure after `insertLayer`. A test fails on the code from before and passes after.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet, on a page without the "Tone" layer, a fill puts its lines on the new layer, and undo is tried by hand (step 13 of [[TST-0008-Undo-A-Fill-On-Device]]).

## Outcome
**Works on the tablet (2026-12-27, 1.0.29, versionCode 48, A5 X2).** A fill of 126 lines made the layer "Tone", and all of them landed on it. `getLayers` showed the layer open at the first look, so no `modifyLayers` was needed to open it. The whole fill took 5.5 s, and Main Layer was the open one afterwards. Edwin, 2026-12-27: "drawing guides is okay, tone fill works, figure guides works as well." The undo taps are in the Evidence of [[TST-0008-Undo-A-Fill-On-Device]], step 13.

Built 2026-12-27 in `src/supernote.ts` (`checkNewLayer`). The new tests in `__tests__/draw.test.ts` run against the code from before the change give 7 failures of 167; with the change `npm test` passes 1065 of 1065, and `npx tsc --noEmit` and `npm run lint` are clean. When the new layer does not open, the fill stops with `layerNotOpenMessage` and the empty layer stays on the page. When a fill that made its layer ends in an error and the user's layer cannot be opened again, the message says so. The fill's time estimates are unchanged: the 1 s wait moved from before the sticker to right after `insertLayer`.

## Notes
- Undo takes two taps, as with a layer the page already has: the first changes only which layer is open, the second takes the tone away. The empty layer stays.
