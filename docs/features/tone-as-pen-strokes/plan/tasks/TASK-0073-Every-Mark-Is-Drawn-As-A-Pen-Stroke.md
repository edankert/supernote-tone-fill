---
type: "[[task]]"
id: TASK-0073
title: "Every mark of a fill is drawn as a pen stroke, with the old shapes as the fallback"
status: done
phase:
owner: unassigned
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
parent: "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"
effort: "M"
due: ""
depends: ["[[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]"]
blocks: ["[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]"]
related: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Every mark of a fill is drawn as a pen stroke, with the old shapes as the fallback

Fill draws its lines, dots, bent lines and background as pen strokes, which the Supernote writes in about 20 ms each instead of about 65 ms. When it refuses them, the same fill is drawn as straight lines and polygons, as today.

Constraints: other plugins are named only in notes under `docs/`: never in the code, its comments, the README or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No new package. Only the main session builds, with `npm run build:plugin`.

## What the code does today (checked 2026-12-22)
- `drawnElements` and `drawnGroups` (`src/plan.ts`, about line 1657 and 1700) turn the marks into straight lines and, by `BENT_LINE_AS` (about 1636), polygons or straight pieces. `elementKinds` puts them in words for the log, and `boundsOfMarks` gives their box.
- `makeElements` (`src/supernote.ts`, about 431) makes type 700 for each.
- A refused sticker with polygons is tried once more with straight pieces, in `drawToneTimed` (about 874 to 915) and in `drawThroughFile` (about 1183 to 1235).
- The seconds come from `MAKE_SECONDS_PER_MARK` (0.0057), `DRAW_SECONDS_PER_MARK` (0.0727) and `STICKER_SECONDS_PER_MARK`; `STAGE_SHARES` splits the progress bar.
- A dot is a straight mark 1 px long and as wide as the dot. The background is straight marks.

## Definition of Done
- [x] **A third way to draw, 'stroke', and it is the build's choice.** One constant in `src/plan.ts` says how this build draws marks. With 'stroke' every mark is one pen stroke: a straight mark or a dot has its two ends as points; an open bent line has its own points once, not there and back; a closed one repeats its first point at the end. The number of elements is the same as with polygons, so the count on the screen does not change.
- [x] **The marks keep their look:** the same width units (`penWidthFor`), pen type 10, colour, order (background first) and tag.
- [x] **The fallback is a list, tried in order:** pen strokes, then polygons, then straight pieces. The last step is skipped when the marks hold no bent line. It holds in the sticker way and in the file way. A refusal of any step before the page is touched (making a stroke, its lists, or the sticker) moves on to the next, and the log says why. Nothing is drawn twice.
- [x] **The strokes a fill made are released when it no longer needs them.** The SDK keeps each element's lists in native memory until its `recycle()` is called (`node_modules/sn-plugin-lib/src/model/Element.ts`, about line 550), and a fill can make 3,000 strokes with three lists each. They go after the last write that uses them, also when a step is refused. The same elements can be written twice (the sticker with a neighbour's copies), so not before. Releasing never fails a fill.
- [x] **The times.** Pen strokes: 0.015 s to make and 0.020 s to write (supernote-event-probe TST-0018: 100 lines made in 1.89 and 0.99 s, written in 1.95 and 2.01 s). The shapes keep their measured times for the fallback, so the progress bar is right there too. The comments say that these figures come from a test of 100 long lines, and that the tablet run of [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]] replaces them. `STAGE_SHARES` follows, because making is now a large part of a fill.
- [x] **The log** names the kind, for example "740 pen strokes (1480 points)", and gives the time per mark to make and to write on the sticker way too, so the tablet run can read both.
- [x] **Tests:** `drawnElements` with 'stroke' for each kind of mark; the stand-in fill makes pen strokes with the right points, thickness, colour, tag, pressures and flags; a refused pen stroke, a refused list and a refused sticker each fall back and draw the fill once; a fill, then a Replace of it, then two undos bring the page back. Tests that describe today's shapes keep testing the fallback.
- [x] The comments above `drawTone`, `makeElements`, `drawThroughFile` and the constants say what the code does now.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- A new stroke's lists are empty, so each is filled without asking its size first. That saves three device calls a mark against the test the times come from.

## Outcome

This build draws every mark as one pen stroke (`DRAW_AS` in `src/plan.ts`). When the Supernote refuses that before the page has changed, the fill is made again as polygons, and then as straight pieces when a line is bent. The sticker way and the file way use the same list (`fallbackKinds`).

A fill is expected to take 21.5 s for 300 marks, 36.9 s for 740 and 116 s for 3,000. The same counts as shapes took 34.5 s, 69 s and 246 s. These are calculations from the test of 100 long lines, not timed fills; [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]] times them.

The Supernote keeps whole pixels for both kinds. The SDK reads a stroke's points with `getInt` (`readIntXyFromReadable` in `CommAPIModule.java`), and a shape's points are whole numbers too, so pen strokes lie where straight lines lay. A dot that Breaks up puts on a slanted line could end with both points on one pixel; its second point then goes one pixel to the right (`strokePoints` in `src/plan.ts`).

Two choices go beyond the note. The time the plugin holds the tablet awake is still worked out from the slower shape times, so that the hold lasts when a fill falls back. The file way starts again with pen strokes even when the sticker way was refused them, because it asks the Supernote through a different call.

Automated tests: `npm test` 778 passed, 0 failed. `npx tsc --noEmit` and `npm run lint` pass. Nothing was built or run on the tablet.
