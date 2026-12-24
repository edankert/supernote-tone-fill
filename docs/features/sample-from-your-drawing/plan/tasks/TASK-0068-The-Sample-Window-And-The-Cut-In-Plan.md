---
type: "[[task]]"
id: TASK-0068
title: "The sample window and the cut, in src/plan.ts"
status: done
phase:
owner: unassigned
created: 2026-12-20
updated: 2026-12-24
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]"]
related: ["[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The sample window and the cut, in src/plan.ts

This task writes every part of the real sample that has no screen in it, in `src/plan.ts`, with unit tests in `__tests__/plan.test.ts`. It decides which piece of the drawing the sample shows, how a drag moves that piece, and what is drawn in it. It also makes the Tone, Shading and Shadow pages work out the whole fill. [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]] then wires it into `App.tsx`.

The *window* in this note is the rectangle of the page the sample shows: as large as the sample box, in page pixels.

Constraints: other plugins are named only in notes under `docs/`: never in the code, its comments, the README or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No new package. Only the main session builds, with `npm run build:plugin`.

## What the code does today (checked 2026-12-20)
- `sampleBox(width, height)` (`src/plan.ts`, about line 717) gives the sample box in page pixels, rounded to whole cells of `TONE_CELL`; its top left corner is the page point (0, 0). `SAMPLE_HEIGHT_PX` is 140. `App.tsx` makes `SAMPLE_BOX` from it (about line 241).
- The made-up scenes are `toneSampleScene(box)` (about line 898; a ball and a rectangle as a `Region`, with `outlines`) and `edgeSampleScene(box)` (about line 845; a ball and a bent line as `OutlineStroke`s, with `outlines`). `App.tsx` makes them once, as `TONE_SAMPLE` and `EDGE_SAMPLE` (about lines 243 and 245).
- The sample is a piece of the screen's work. `WorkPiece` (about line 2598) lists `'area' | 'band' | 'bandShare' | 'marks' | 'count' | 'sampleBand' | 'sampleShare' | 'sample'`. `SAMPLE_WORK` (about line 2604) is `['sample']` for Shape tone and `['sampleBand', 'sampleShare', 'sample']` for Edge tone. `FILL_WORK` (about line 2606) is `['area', 'marks', 'count']` and `['band', 'bandShare', 'marks', 'count']`.
- `workOnPage(kind, page, selectionRead)` (about line 2619) gives the main screen `SAMPLE_WORK` plus `FILL_WORK` once the selection is read, and the Tone, Shading ('fade') and Shadow pages only `SAMPLE_WORK`. So on those pages nothing works out the area's marks.
- The `'marks'` piece (`WorkValues['marks']`, about line 2675) is `{marks: ToneLine[]; background?: ToneLine[]} | {error: string} | null`, in page pixels, for the whole area or band. It is null when no area or band was found.
- The `'sample'` case of `workOutAny` (about line 2815) builds a `SampleDrawing` (about line 2669): `marks` and `background` as straight `ToneMark`s (`straightPieces`, about line 818), `outlines` (`{rings, frames, pieces}`), `sun` (`sunMarks(box, light)`), `shade` (the swatch of `s.shade`), `ground` (`sampleGround`). The colour lines at its end (`backgroundOn`, `SHADE_CHOICES` swatches, `sampleGround`) are what a real sample needs too.
- The area's result is an `InsideResult` with a `Region` (`src/tone.ts` line 34: `cells`, `cell`, `origin`, `bounds`, `parts`). Edge tone's `EdgeBand` (`src/tone.ts` about line 2641) is a `Region` with `lines: OutlineStroke[]` among other fields.
- `piecesThrough(points, widthPx)` (about line 838, not exported) turns a stroke's points into straight pieces.
- `SAMPLE_DESCRIPTION` (about line 703) is "The tone at its real size, as the fill will draw it." Row texts must be within `ROW_DESCRIPTION_MAX` (85, about line 425).

## Definition of Done
- [x] **Where the window starts.** A function such as `sampleStart(kind, found, strokes, box)` returns the window's top left corner in page pixels. Shape tone: the window centred on the middle of the area's bounds. If no cell of the area lies in that window (an area in pieces with a gap in the middle), it is centred on the area's cell nearest that middle instead. Edge tone: centred on the point halfway along the longest lassoed stroke, measured by length. Unit tests: a round area larger than the box; an area smaller than the box; two areas with a gap between them; an L-shaped line and a C-shaped line.
- [x] **The window's limits.** A function such as `sampleLimits(kind, found, strokes, box)` gives the rectangle the window must stay inside: the area's bounds for Shape tone; the band's bounds joined with the strokes' bounds for Edge tone. On a side where those bounds are narrower than the box, the window is centred on the bounds on that side, so the whole area shows centred.
- [x] **Clamping a move.** A function such as `moveSample(at, dx, dy, limits, box)` returns the new corner after a drag of dx, dy page pixels, kept inside the limits. The picture follows the finger: a drag to the right moves the window to the left (open question 2 of [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]). The same function with dx = dy = 0 moves a kept corner back inside new limits after a setting changed them. Unit tests: a drag past each edge stops at the edge; a side narrower than the box never moves; a corner outside new, smaller limits comes back inside.
- [x] **The cut.** A function such as `cutToWindow(lines, at, box)` takes `ToneLine[]` in page pixels, turns them into straight pieces with `straightPieces`, cuts each piece to the window (a straight segment cut to a rectangle, for example Liang–Barsky), drops what lies wholly outside, and moves the rest so the window's corner is (0, 0). A piece cut at the window's edge keeps its width. The user's strokes are cut the same way, after `piecesThrough(points, widthPx)` at each stroke's own `widthPx`. Unit tests: a piece wholly inside is moved and unchanged in length; a piece across an edge is shortened to the edge; a piece wholly outside is gone; a dot (a piece with a = b) inside stays.
- [x] **The real sample drawing.** A function such as `realSample(kind, marks, strokes, at, box, settings, edge)` returns a `SampleDrawing`: `marks` and `background.marks` cut from the `'marks'` piece, `outlines` with only `pieces` (the user's strokes, cut), `sun` from `sunMarks` as today, and `shade`, `ground` and the background colour exactly as the `'sample'` case works them out. Move those colour lines into one helper both use, so they cannot drift. It returns null when `marks` is null or an error, so the screen falls back to the made-up scene. Unit test: for a square outline with Lines at 45°, every mark of the real sample lies inside the box, and the count is the count of the whole fill's marks that cross the window.
- [x] **A double tap.** A function such as `isDoubleTap(previous, now)`, true for two taps within 350 ms and 24 layout units of each other, and none of them a drag. Unit tests for both limits.
- [x] **The redraw during a drag.** A constant `SAMPLE_DRAG_REDRAW_MS` = 250, and a function such as `redrawDuringDrag(lastDrawnAt, now)` that is true when at least that long has passed and the constant is above 0. With the constant at 0 the sample is drawn only when the finger lifts (open question 4 of [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]).
- [x] **The Tone, Shading and Shadow pages work out the whole fill.** `workOnPage` gives those pages `SAMPLE_WORK` plus `FILL_WORK` once the selection is read, as the main screen has (open question 1 of [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]], default (a)). The Layer page still works out nothing. The made-up sample pieces stay, so the stand-in is ready while the area is read. Update the doc comments above `workOnPage` and `ScreenPage`, and the unit tests of `workOnPage`. Check that `fillLine('sub', …)` (about line 3520) gives the count and time when the marks are current; add a unit test that says so.
- [x] **The texts.** `SAMPLE_DESCRIPTION` stays for the made-up scene. Two new texts for the real sample, for example "Part of your area, actual size. Drag to move, tap twice to centre." (Shape tone) and "Part of your line, actual size. Drag to move, tap twice to centre." (Edge tone), and a function such as `sampleDescription(kind, real)` that picks one. A unit test checks each is within `ROW_DESCRIPTION_MAX`.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Record the test count here. Done, 2026-12-20: 749 tests in 11 suites pass (`npm test`); `plan.test.ts` has 280 of them, 17 new. The speed test in `tone.test.ts` passed in the parallel run.

## Notes
- The names above are suggestions; what matters is that each part has no React in it and has its own tests.
- The cut works on the whole fill's marks each time the window moves. That is one pass over a few thousand straight pieces at most (the screen refuses fills over 3,000 marks), so it is cheap enough to run on each redraw.
- A stroke of a page-long line can have about 1,600 points (ISS-0001). Only the pieces in the window are drawn, so the number of `View`s stays about what the made-up sample draws.

## Outcome
Done in `src/plan.ts`, with tests in `__tests__/plan.test.ts`. The names are `sampleStart`, `sampleLimits`, `moveSample`, `sampleCorner`, `foundRegionOf`, `cutToWindow`, `realSample`, `isDoubleTap`, `isTap`, `redrawDuringDrag`, `SAMPLE_DRAG_REDRAW_MS`, `sampleDescription`, `SAMPLE_REAL_DESCRIPTION` and `sampleDragLine`. The made-up sample and the real one now share one helper for their colours (`sampleDrawing`).

Readings chosen:
- The window always stays inside the limits, so a line whose middle lies near the edge of its bounds starts with the window pulled inward (an L's corner, the far point of a C). The note said both "centred halfway along the line" and "inside the bounds"; the second wins.
- For Edge tone the limits are the strokes' bounds (each point grown by half its width) joined with the band's bounds.
- A piece across the window's edge is cut to the edge itself, not to half a line width beyond it, as the note says. A mark whose centre line lies just outside the window but whose width reaches in is dropped.
- The user's strokes are cut as straight pieces at their own width in both kinds; the real sample has no rings or frames.
- `isDoubleTap` takes two `SampleTouch` values (time, place, how far the finger moved), and a touch that moved 8 or more layout units is a drag.
- The footer text while the work runs on a sub-page was "The size of this fill is worked out when you go back to the main screen." (`WORKED_OUT_LATER_TEXT`). Those pages now do that work themselves, so the main session replaced it with the main screen's "Working out the tone…" and removed the constant (2026-12-20).
- The colours of the real sample come from the settings now on the screen, while its marks are the latest worked out, so for a moment after a change of Shade the old marks show in the new shade.

## Handoff
- 2026-12-20 12:05: FEAT-0012 is built into 1.0.5 (versionCode 24) and in MyStyle on the tablet. TASK-0068 to 0070 stay `doing` until Edwin walks TST-0010. Edwin, 2026-12-20: "Replace the made up example but I am not sure if a crop is going to work but let's try." Next: read `adb logcat -d -v time | rg TFTIME` right after each TST-0010 step, especially the "sample: at x, y, moved n times" lines and the sub-pages' screen times. Set aside: a small overview of the whole area to tap a place (not built; offered if dragging feels poor).
- 2026-12-20 13:00: 1.0.6 (versionCode 25) is in MyStyle with the bigger sample (180 page px high, as wide as the list; see TASK-0069). Edwin, 2026-12-20: "the sample section is not big enough I think, it needs to be a rectangle probably." Next: TST-0010 on 1.0.6; check that Edge tone's Tone page shows no "▼ More below" (if it has room, raise SAMPLE_HEIGHT_PX). Edwin also said the sticker way goes if it stays finicky (FEAT-0009, "Speed").

## Close-out, 2026-12-24
The window, the drag and the double tap ran on the tablet in [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] on the walk on build 1.0.27, 2026-12-24. Steps 1 and 23 of that test, about the tone beside the boxes, were not asked about.
