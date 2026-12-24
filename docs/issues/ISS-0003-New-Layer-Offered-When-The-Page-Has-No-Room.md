---
type: "[[issue]]"
id: ISS-0003
title: "Tone Fill offers a new layer when the page already has the most layers it can hold, and Fill then fails with the SDK's error"
status: fixed
phase:
owner: unassigned
created: 2026-12-17
updated: 2026-12-24
source: ["Edwin, 2026-12-17, about the same fault in Perspective Guides (its ISS-0009): \"this needs to be highlighted as an issue and we should not allow to create more than allowed\"", "Edwin, 2026-12-17: \"make sure the layer issue is raised for all the supernote plugins using this layer capability\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "App.tsx (Layer row and Layer page); src/plan.ts (resolveLayerChoice); src/supernote.ts (drawTone, describeError)"
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[TASK-0059-No-New-Layer-On-A-Full-Page]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Tone Fill offers a new layer when the page already has the most layers it can hold, and Fill then fails with the SDK's error

## Problem
On a page that already has five layers, Tone Fill still offers to put the tone on a new layer. Tapping Fill then draws nothing and shows the SDK's raw error under the Fill button. A note page holds at most five layers: the Background Layer, Main Layer and three more.

Anyone who fills on a full page can hit this without opening the Layer page. When the page has no layer named "Tone", the Layer row starts on a new layer called "Tone". So the first Fill on a full page tries to make a sixth layer.

> [!quote] As reported — 2026-12-17 (user:edwin)
> this needs to be highlighted as an issue and we should not allow to create more than allowed
>
> make sure the layer issue is raised for all the supernote plugins using this layer capability

Edwin's first sentence was about the same fault in Perspective Guides. His second sentence asks for it to be raised in every plugin that makes layers, which is why this issue exists. The five-layer limit and the error it causes are recorded once, in the shared plugin notes: `../supernote-plugins-common/docs/reference/REF-0002-Layers.md`, section "The layers of a note page".

This issue is not verified on the device for Tone Fill. It is filed from reading the code. The device evidence comes from Perspective Guides: `../supernote-perspective-guides/docs/issues/ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room.md`.

## Repro
Not yet run on the device for Tone Fill. The expected steps, in a standard note:
1. In the Supernote's Layers panel, add layers until the panel lets you add no more. The page then has five layers, the Background Layer included. Name none of them "Tone".
2. Lasso a closed outline and tap "Shape tone".
3. Look at the Layer row: it shows "Tone", a new layer. Tap Fill.

## Expected
- When the page already uses layer ids 1, 2 and 3, Tone Fill does not offer to make a new layer. On the Layer page, "+ New layer" is hidden or greyed out, with a plain sentence saying the page has no room for another layer. The Layer row does not start on a new layer either; it starts on a layer the page has.
- If `insertLayer` still fails for any reason, the screen shows a plain sentence that says what to do, not the SDK's message.

## Actual
Read from the code, not seen on the device:
- The Layer row shows "Tone" and Fill can be tapped.
- Fill saves the note, reads the layers, and asks the device to make a layer with id 4. The device refuses it.
- The message under the Fill button is expected to read: The tone was not drawn. Could not make the layer "Tone". insertLayer.layer.layerId must be <= 3 (code 107)
- Nothing is drawn. No old tone is removed, because Replace only removes tone from a layer that already exists.

## Evidence
All line numbers are from commit a071f0d.
- `App.tsx:1055`: the Layer page always shows the "+ New layer" row. Nothing checks how many layers the page has.
- `App.tsx:553-554`: when the screen opens and the page has no layer with the remembered name ("Tone" by default), the Layer row is set to a new layer.
- `App.tsx:644`: Fill is enabled whenever `resolveLayerChoice` returns a layer. It does not consider whether the page has room.
- `src/plan.ts:2224-2225`: a new layer gets the id one above the highest the page has, with no upper limit. On a full page that is id 4.
- `src/supernote.ts:581-586`: `drawTone` calls `PluginFileAPI.insertLayer`. When it fails, the error it throws ends with `describeError`'s text.
- `src/supernote.ts:693-694`: `describeError` passes on the SDK's own message and code.
- `App.tsx:684` and `App.tsx:926`: the screen puts "The tone was not drawn. " in front of that error and shows it under the Fill button.
- Sibling search: no sibling found in this repo (searched docs/issues for: layer, insertLayer, 107, New layer).

## Next Actions
- [x] Plan the fix under a feature: [[TASK-0059-No-New-Layer-On-A-Full-Page]] under [[FEAT-0008-Tone-Fill-1-0-1]] (2026-12-18). Hide or grey out "+ New layer" when the page uses layer ids 1, 2 and 3, with a plain sentence why. Start the Layer row on an existing layer on such a page. Keep a plain sentence for a failed `insertLayer`.
- [x] No device check needed for the gap case: TASK-0059 gives a new layer the lowest free id of 1 to 3, so a page using ids 1 and 3 gets id 2 whether or not the Supernote ever leaves such a gap. The original item read: While planning, check one more case on the device. The new id is "highest plus one", so a page using ids 1 and 3 but not 2 would also ask for id 4 and fail, although it has room. It is not known whether the Supernote ever leaves such a gap.
- [x] Add a step to [[TST-0002-Tone-Fill-On-Device]] for a full page (step 54, 2026-12-18). The unit tests are in the Definition of Done of [[TASK-0059-No-New-Layer-On-A-Full-Page]].

## Close-out, 2026-12-24
Fixed by [[TASK-0059-No-New-Layer-On-A-Full-Page]]; [[TST-0002-Tone-Fill-On-Device]] step 54 passed on the walk on build 1.0.27, 2026-12-24.
