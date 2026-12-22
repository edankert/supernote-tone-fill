---
type: "[[task]]"
id: TASK-0072
title: "Replace finds tone drawn as pen strokes, and never takes handwriting"
status: done
phase:
owner: unassigned
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
parent: "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]"]
related: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Replace finds tone drawn as pen strokes, and never takes handwriting

"Old tone: Replace" learns to find tone that is drawn as pen strokes, beside the straight lines and polygons it finds today. A pen stroke is an element of type 0, the kind the pen writes, so the tag is all that tells it from handwriting. This task draws nothing new; [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]] does.

Constraints: other plugins are named only in notes under `docs/`: never in the code, its comments, the README or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No new package. Only the main session builds, with `npm run build:plugin`.

## What the code does today (checked 2026-12-22)
- `toneElementsToRemove` (`src/plan.ts`, about line 2547) skips every element whose type is not 700, and places a mark by `geometry.points`.
- `markCopyOf` (about 2614) copies a neighbour's mark from its `geometry`; `makeCopies` (`src/supernote.ts`, about 459) makes type 700 from the copy.
- `lassoVerdict` (about 2663) refuses a held item that is not type 700, in both of its branches (about 2691 and 2705).
- A pen stroke has no `geometry`. Its pen is in `stroke.penType` and `stroke.penColor`, its width in `thickness`, its tag in `userData`, and its points behind `stroke.points`, an accessor whose `size()` and `getRange(0, n)` are device calls (`node_modules/sn-plugin-lib/src/model/Element.ts`). `elementStroke` in `src/supernote.ts` (about 242) already reads one. `size()` answers -1 for a list that is empty.

## Definition of Done
- [x] **The points are read in `src/supernote.ts`, before the pure functions run.** After `getElements` in a Replace, the points of each pen stroke that is on the tone's layer and carries the tag `tf1|…` (`readTag`) are read and put on the element as plain data (for example `strokePoints`). No other stroke's points are read, so handwriting costs nothing. The reads run in batches at the same time (about 25), because each is two device calls. A stroke whose points cannot be read, or that has none, stays without them. The device log says how many were read, how many had none, and how long it took.
- [x] **`toneElementsToRemove` finds both kinds.** A type 0 element counts only when `readTag` gives a tag, it is on the layer, it has a page number, and every one of its points lies in the area by today's rule. This holds under both rules: with 'all', an untagged pen stroke stays, as handwriting does today. The old text `tone-fill` does not make a pen stroke tone, because no build that wrote it drew pen strokes.
- [x] **`markCopyOf` and `makeCopies` copy both kinds as what they are:** a pen stroke is copied as a pen stroke with its points, pen type, colour, thickness and tag, and a shape as a shape. The copy is null when any of them is missing.
- [x] **`lassoVerdict` accepts both kinds, mixed too.** The points of a held pen stroke come from the page as listed, by page number, so they are not read twice. An untagged pen stroke in the lasso still gives 'other', and nothing is deleted.
- [x] **One function makes a pen stroke** from points, width units, pen colour, pen type, tag and layer: `createElement(0)`, the pen fields, `recognizeResult` with `predict_name: 'others'` and the box of the points, then `setRange` for `points`, `pressures` (1500 each) and `flagDraw` (true each). How: supernote-plugins-common REF-0015, "How to make a line as a pen stroke", with working code in supernote-event-probe `src/cut-run.ts` (`newStroke`, `setLists`) and `src/cut.ts` (`copyPenFields`, `withBox`). A `setRange` that does not answer true is an error that names the list. [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]] uses the same function.
- [x] **Unit tests** in `__tests__/plan.test.ts`: a tagged pen stroke in the area is found; one partly outside, on another layer, without points, untagged, with another plugin's tag or with the old text is not, under both rules; the lasso cases of TASK-0067 with pen strokes and with both kinds together.
- [x] **Stand-in tests** in `__tests__/draw.test.ts`: the stand-in learns pen strokes with their lists. A page with old straight-line tone, pen-stroke tone and a handwritten stroke on the tone's layer: Replace takes both kinds of tone and leaves the handwriting, by lasso and by the file way. A neighbour's pen strokes caught by the lasso come back as pen strokes with the same points and tag, and two undos bring the page back. The points of the handwriting are never asked for.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Before this task: 754 tests in 11 suites.

## Notes
- The box in `recognizeResult` could tell the place without a device call, but the Supernote does not correct it when a stroke moves (REF-0015), and a sticker is moved after it lands. So it is not used to decide what Replace removes.
- A piece the eraser left has no points. It is left alone (open question 4 of [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]).

## Outcome
"Old tone: Replace" now finds tone drawn as pen strokes as well as straight lines and polygons, and leaves every pen stroke without the tag `tf1|…` alone. Nothing draws new tone as pen strokes yet. Not tried on the tablet.

- A pen stroke (type 0) is removed only when `readTag` reads its tag, it is on the tone's layer, it has a page number, and every point read for it lies in the area or within 2 cells of it. Both rules, 'tagged' and 'all', ask the same.
- `lassoVerdict` also answers 'other' for any held pen stroke without the tag before it compares page numbers, so an untagged stroke under a number Replace expects is not deleted.
- A copy of a pen stroke needs at least 2 points, as a copy of a shape does. A stroke of 1 point is still removed when it is old tone.
- A new stroke's lists are empty, so `setRange` gets index 0 and end index -1, with no `size()` call, as the probe does for an empty list.
- When a neighbour's copy cannot be made, the lasso is closed, nothing is deleted with it and the fill takes the old way.
- `npm test`: 764 passed, 0 failed, 11 suites. `npx tsc --noEmit` and `npm run lint` are clean.
