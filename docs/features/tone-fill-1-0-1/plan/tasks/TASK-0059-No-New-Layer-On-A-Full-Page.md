---
type: "[[task]]"
id: TASK-0059
title: "No new layer is offered on a page that already has five layers, and a failed new layer shows a plain sentence"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]"]
related: ["[[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---
# No new layer is offered on a page that already has five layers, and a failed new layer shows a plain sentence

On a page that already has five layers, Tone Fill still starts the Layer row on a new layer called "Tone", and Fill then fails with the SDK's text "insertLayer.layer.layerId must be <= 3 (code 107)". After this task Tone Fill never asks for a layer the page has no room for. A new layer takes the lowest free id, and on a full page the screen starts on a layer the page has. This fixes [[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]].

A note page holds at most five layers: the Background Layer (id −1), Main Layer (id 0) and ids 1 to 3. The facts are in supernote-plugins-common `docs/reference/REF-0002-Layers.md`, "The layers of a note page".

## Definition of Done
- [x] `src/plan.ts` has `freeLayerId(layers)`: the lowest of ids 1, 2 and 3 that no layer uses, or null. It also has `canMakeLayer(layers)`.
- [x] `resolveLayerChoice` gives a really new name the id from `freeLayerId`, or null when none is free. Today it gives the highest id plus one, so a page using ids 1 and 3 asks for 4 and fails although it has room.
- [x] **The start on a full page.** `layerChoiceFor` keeps the remembered name when the page has that layer. When it would start on a new layer and none is free, it starts on the layer the user is drawing on (`isCurrentLayer` from `getLayers`). When no layer is marked current, or the Background Layer is, it starts on the top layer.
- [x] **The Layer page.** When `canMakeLayer` is false, "+ New layer" is greyed out and cannot be chosen. A sentence under it says why, for example "This page already has five layers, the most a page can hold. Delete a layer in the Layers panel to make a new one." The text lives in `src/plan.ts`.
- [x] **A failed new layer.** When `insertLayer` fails anyway, the screen shows a plain sentence, for example: Could not make the layer "Tone". Nothing was drawn. Pick a layer the page has on the Layer page. The SDK's message and code go to the device log only.
- [x] Unit tests in `__tests__/plan.test.ts`: `freeLayerId` gives 1 on a page with only Main Layer, 2 on a page with ids 1 and 3, and null with ids 1, 2 and 3. `resolveLayerChoice` gives a new name id 2 on a page with ids 1 and 3, and null on a full page. `layerChoiceFor` on a full page without "Tone" gives the current layer, and the top layer when none is current.
- [x] Breaking `freeLayerId` once (back to the highest plus one) makes a test fail. Tried once, put back, written in Notes.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- Assumption: the issue allows hiding "+ New layer" or greying it out. This task greys it out with a sentence, because that tells the user why.
- The same fix is built in Edwin's own Figure Guides (`freeLayerId`, `canMakeLayer`, `resolveLayerChoice` in its `src/plan.ts`) and Perspective Guides (its TASK-0095). Their code may be copied. The code and its comments must not name another plugin (`CLAUDE.md`).
- **Before [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]].** The fill by sticker also makes the layer through `resolveLayerChoice`, so this rule must be in place first.
- Files: `src/plan.ts` (`resolveLayerChoice` about line 2210, `layerChoiceFor`, new `freeLayerId` and texts), `App.tsx` (the start pick about line 553, the Layer page about line 1055), `src/supernote.ts` (the `insertLayer` error about line 581), `__tests__/plan.test.ts`.
- Line numbers are from commit 95a4273.

## Outcome
- `src/plan.ts`: new `freeLayerId`, `canMakeLayer`, `FULL_PAGE_LAYER_MESSAGE`, `layerFailedMessage`. `resolveLayerChoice` gives a really new name the lowest free id of 1 to 3, or null on a full page. `layerChoiceFor` starts a full page on the current layer, else the top layer.
- `App.tsx`: on the Layer page a full page shows "+ New layer" greyed out with the sentence under it.
- `src/supernote.ts`: a refused `insertLayer` shows `layerFailedMessage`; the SDK's message and code go to the device log.
- Mutation check: `freeLayerId` changed to the highest id plus one made 2 tests fail; put back.
- Assumption: a page whose layer list holds only the background has no pickable layer to start on, so `layerChoiceFor` still returns a new layer there.
- Left for the tablet: [[TST-0002-Tone-Fill-On-Device]] (a full page shows the greyed row and fills on an existing layer).

## Close-out, 2026-12-24
[[TST-0002-Tone-Fill-On-Device]] step 54, the full page, passed on the walk on build 1.0.27, 2026-12-24.
