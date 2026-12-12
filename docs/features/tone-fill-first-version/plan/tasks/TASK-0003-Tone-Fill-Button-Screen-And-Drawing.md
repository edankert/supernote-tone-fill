---
type: "[[task]]"
id: TASK-0003
title: "The \"Tone fill\" lasso button, its screen, and drawing the tone on a layer"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "L"
due: ""
depends: ["[[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]"]
blocks: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
related: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The "Tone fill" lasso button, its screen, and drawing the tone on a layer

The lasso menu gets a "Tone fill" item. It opens a screen with one row per setting and a Fill button, and Fill draws the tone on a layer of the note.

Files: `index.js`, `App.tsx`, `src/buttons.ts`, `src/plan.ts`, `src/outline.ts`, `src/supernote.ts` and tests for the three pure files. `src/tone.ts` and `src/geometry.ts` are not touched: [[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]] writes the bodies of `findInside` and `toneMarks` at the same time, against the exports already in the file. Until that lands, calling them throws, so test the screen's rules with hand-made regions and marks.

Start from Perspective Guides (`../supernote-perspective-guides`, Edwin's own code): its `App.tsx` for the look of the rows, the choice buttons, the − and + stepper, the layer list with a name field, "▼ More below" and the progress line; its `src/plan.ts` for the layer rules; its `src/supernote.ts` for permissions, the page, layers, making elements, inserting them in one batch and reloading the note. Copy what is needed and leave the rest. Do not read or copy code from the Palette plugin.

## The button (`index.js`, `src/buttons.ts`)
One lasso toolbar button, for notes only: `PluginManager.registerButton(2, ['NOTE'], {id, name: 'Tone fill', icon, editDataTypes: [0, 5], showType: 1})`. Types 0 and 5 are handwriting and straight lines or shapes. The icon is `assets/icon.png`.

## Reading the outline (`src/outline.ts` pure, `src/supernote.ts` device)
- `readLassoOutline()` asks for the read permission, then calls `PluginCommAPI.getLassoElements()`. Read `node_modules/sn-plugin-lib/src/model/Element.ts` for the element's fields before writing this. For a stroke (`type` 0) the points come from `element.stroke.points`, an accessor with `size()` and `getRange(start, count)`, as Perspective Guides' `readPageStrokes` reads them. For a shape (`type` 700) they come from `element.geometry`. The width in pixels is `thickness / 96`, or 2 when it is missing. Call `recycle()` on each element afterwards where it exists.
- `shapeOutline(geometry)` in `src/outline.ts`: a 'straightLine' gives its points; a 'GEO_polygon' its points with the first repeated at the end; a 'GEO_circle' or 'GEO_ellipse' 72 points around the centre, from the two radii and the angle, closed.
- This call has not run on a device in Edwin's projects ([[RISK-0002-Device-Calls-Not-Yet-Run]]). So when it fails, or hands back no strokes, fall back to `getLassoGeometries()` (shapes only, as Perspective Guides reads its marks) and tell the screen, which then says "Could not read the handwriting in the selection; only straight lines and shapes were used." Log the element count and the first element's keys with the `TFTIME` prefix, so the device run shows what came back.

## The screen's rules (`src/plan.ts`, pure)
- The choices and what each starts on, as in the table on [[FEAT-0001-Tone-Fill-First-Version]]: `PATTERN_CHOICES`, `ANGLE_CHOICES` (labels "0°", "45°", "90°", "135°"), `DENSITY_MIN` 10, `DENSITY_MAX` 100, `DENSITY_STEP` 10, `DENSITY_DEFAULT` 30 with `stepDensity`, `SIZE_CHOICES`, `SHADE_CHOICES` (pen colours 0, 157 and 201), `FADE_CHOICES`, `CLOSE_GAPS_CHOICES`, `INNER_CHOICES`, `OLD_TONE_CHOICES`.
- The row texts, each at most 85 characters, checked by a test:
  - Pattern: "Lines, crossed lines, or dots as in printed manga tone. Dots take the longest."
  - Angle: "The direction of the lines, or of the rows of dots."
  - Density: "How much of the area is covered with ink. A higher number gives a darker tone."
  - Size: "Fine: thin lines or small dots, close together. Coarse: bold ones, further apart."
  - Shade: "The pen shade of the tone. Black prints strongest; light grey is the softest."
  - Fade: "The tone gets lighter toward this side and fades to nothing. None keeps it even."
  - Close gaps: "Bridges small gaps in the outline, so the tone does not leak out through them."
  - Inner shapes: "Fill: tone everything inside. Skip: leave closed shapes inside the outline empty."
  - Old tone: "Replace: tone already inside this outline is removed. Keep: the new tone is added."
  - Layer: "The tone goes on this layer. Move it below your drawing in the Layers panel."
- The first line of the screen, from the result of `findInside`: "Found 1 closed area, 312 × 280 px." or "Found 3 closed areas, 640 × 410 px."; for 'open': "The lines you selected do not close: the outline has a gap. Try Close gaps."; for 'nothing': "Select the outline of an area with the lasso first."
- The cost line: "45 lines, about 7 seconds" or "312 dots, about 47 seconds", from the number of marks at `SECONDS_PER_MARK` 0.15; under 2 seconds it says "about 1 second"; from 90 seconds on it speaks in minutes ("about 2 minutes"). Over `MAX_MARKS` 3000 the Fill button is off and the line says "Too many marks (4120). Choose a coarser Size or a lower Density."
- `penWidthFor(widthPx)`: `round(widthPx × 96)`, at least 100.
- The layer rules copied from Perspective Guides (pickable layers, top first, an existing layer or a new name, a fresh name when taken), with the layer called "Tone".
- `toneElementsToRemove(listed, layerId, region)`: the page numbers (`numInPage`) of elements on that layer that are straight-line shapes (`geometry.type === 'straightLine'`) with every point inside the region or within 2 cells of it. Handwriting is never removed.
- The choices are kept in module-level variables, so the next opening of the screen starts from them, with the time of the last fill: "Last fill: 45 lines in 6.8 s."

## Drawing (`src/supernote.ts`)
`drawTone(marks, page, {penColor, layer, oldTone, region})`, for notes:
1. Ask for the write permission, save the note, read the layers, resolve the layer choice.
2. With Old tone on Replace and a layer that exists: list the page's elements, pick `toneElementsToRemove`, delete them. A failure here is reported in the outcome and does not stop the fill.
3. Make the layer when it is new.
4. Make one element per mark with `createElement(700)`: a 'straightLine' from a to b, technical pen (type 10), the chosen colour, `penWidthFor(mark.widthPx)`.
5. Insert all of them with one `insertElements` call, then reload the note.
6. Report: marks drawn, old marks removed, the layer's name and whether it was made, and the milliseconds spent making, inserting and in total. Log each step with the `TFTIME` prefix.

## The screen (`App.tsx`)
- On opening from the button: read the page, its layers and the outline; then `findInside` with the current Close gaps and Inner shapes, again whenever either changes; then `toneMarks` whenever a setting changes, for the cost line.
- The rows in the order of the table, then the cost line, then Fill and Cancel. Fill is off when no area was found or there are too many marks.
- While filling, the progress line says the step: "Removing the old tone", "Making 45 marks", "Drawing 45 marks".
- On success the screen closes. On a failure it stays open and says what failed.
- A note without layers (a real-time recognition note, error 804) gets the same message as in Perspective Guides, reworded for tone.

## Definition of Done
- [x] The files above exist; `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. 2026-12-12: both exit 0.
- [x] Tests cover `src/plan.ts` (texts and their length, the first line, the cost line, the density stepper, the pen width, what Replace removes, the layer rules) and `src/outline.ts` (each shape type), and pass with `npm test`. 2026-12-12: 35 tests for the plan and 14 for outlines, 121 in all, 0 failed.
- [x] No code path calls a device API outside `src/supernote.ts`, apart from the button registration in `index.js` and what Perspective Guides' `App.tsx` already does there. `App.tsx` only listens for the button and closes the screen.

## Outcome
Done on 2026-12-12 and built as 0.1.1. The screen has no automated test; it is checked by the type checker and lint only. No device call has run on a Supernote yet.

Choices this note left open:
- The outline read falls back to shapes when `getLassoElements` fails, throws, or gives no usable line. A selection of shapes only is read through `getLassoElements` too.
- An ellipse's angle is read as degrees, clockwise on the page, with the major radius along it.
- Replace never removes an element whose type is set and is not a shape (700).
- With no marks the cost line says "No marks fit in this area. Choose a finer Size or a higher Density." and Fill is off. Exactly 3000 marks is allowed.
- The screen closes only after a clean fill. It stays open with a message when the insert failed, the old tone could not be removed, or the note could not be reloaded.
- A failure before drawing stops the fill with "The tone was not drawn. …". A layer made just before such a failure stays on the page, empty.
- The layer is remembered by name, because layer ids differ between pages.
- The page is read first and the outline after it, not both at once, so the device does not show its permission dialog twice.
- All ten rows show even when the outline is open, so "Close gaps" can be reached.
- The column of controls is 420 px wide so Fade's five buttons fit; Shade is three colour squares; Fill and Cancel sit side by side. Whether this fits the Supernote's screen is not known.
- The screen also logs how long finding the inside and making the marks took, with the `TFTIME` prefix.

What the code assumes about the device, none of it run yet: `getLassoElements` answers `{success, result}` with strokes of `type` 0 whose `stroke.points` has `size()` and `getRange(0, n)` in page pixels, and shapes of `type` 700 with a `geometry`; `recycle()` is called only where an element has it; `createElement(700)` takes a pen width of several hundred units. These are the points of [[RISK-0002-Device-Calls-Not-Yet-Run]].
