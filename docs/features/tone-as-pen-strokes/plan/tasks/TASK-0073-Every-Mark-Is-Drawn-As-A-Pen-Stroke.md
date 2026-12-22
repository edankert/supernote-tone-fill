---
type: "[[task]]"
id: TASK-0073
title: "Every mark of a fill is drawn as a pen stroke, with the old shapes as the fallback"
status: backlog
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
- [ ] **A third way to draw, 'stroke', and it is the build's choice.** One constant in `src/plan.ts` says how this build draws marks. With 'stroke' every mark is one pen stroke: a straight mark or a dot has its two ends as points; an open bent line has its own points once, not there and back; a closed one repeats its first point at the end. The number of elements is the same as with polygons, so the count on the screen does not change.
- [ ] **The marks keep their look:** the same width units (`penWidthFor`), pen type 10, colour, order (background first) and tag.
- [ ] **The fallback is a list, tried in order:** pen strokes, then polygons, then straight pieces. The last step is skipped when the marks hold no bent line. It holds in the sticker way and in the file way. A refusal of any step before the page is touched (making a stroke, its lists, or the sticker) moves on to the next, and the log says why. Nothing is drawn twice.
- [ ] **The times.** Pen strokes: 0.015 s to make and 0.020 s to write (supernote-event-probe TST-0018: 100 lines made in 1.89 and 0.99 s, written in 1.95 and 2.01 s). The shapes keep their measured times for the fallback, so the progress bar is right there too. The comments say that these figures come from a test of 100 long lines, and that the tablet run of [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]] replaces them. `STAGE_SHARES` follows, because making is now a large part of a fill.
- [ ] **The log** names the kind, for example "740 pen strokes (1480 points)", and gives the time per mark to make and to write on the sticker way too, so the tablet run can read both.
- [ ] **Tests:** `drawnElements` with 'stroke' for each kind of mark; the stand-in fill makes pen strokes with the right points, thickness, colour, tag, pressures and flags; a refused pen stroke, a refused list and a refused sticker each fall back and draw the fill once; a fill, then a Replace of it, then two undos bring the page back. Tests that describe today's shapes keep testing the fallback.
- [ ] The comments above `drawTone`, `makeElements`, `drawThroughFile` and the constants say what the code does now.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- A new stroke's lists are empty, so each is filled without asking its size first. That saves three device calls a mark against the test the times come from.
