---
type: "[[task]]"
id: TASK-0002
title: "Find the inside of an outline and make the tone marks"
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
related: ["[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Find the inside of an outline and make the tone marks

`src/tone.ts` turns the lassoed lines into the area to fill, and the area plus the chosen settings into the lines and dots to draw. It makes no device calls, so all of it is unit-tested.

Only `src/tone.ts` and `__tests__/tone.test.ts` are touched. The exported names, types and constants at the head of `src/tone.ts` are fixed, because [[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]] is written against them at the same time; write the bodies and add private helpers. Do not read or copy code from the Palette plugin. Helpers may be copied from Perspective Guides' `src/pixels.ts` (`../supernote-perspective-guides`), which is Edwin's own code.

## `findInside(strokes, page, {closeGaps, inner})`
1. Leave out strokes with fewer than 2 points. If none is left, answer `{ok: false, reason: 'nothing'}`.
2. Make a grid of `TONE_CELL` cells around all points, with a margin of 8 cells plus half the widest stroke on every side. The grid is not cut at the page edge: the page edge does not close an outline.
3. Draw each stroke into the grid as ink, at its width and at least one cell wide.
4. Widen the ink by `CLOSE_GAP_CELLS[closeGaps]` cells on every side. Call the result the wide ink.
5. Flood from the grid's border through every cell that is not wide ink, moving up, down, left and right. Those cells are outside.
6. A cell that is neither outside nor wide ink is empty and enclosed. Group such cells into areas (cells joined up, down, left or right). Leave out areas of fewer than 4 cells. If none is left, answer `{ok: false, reason: 'open'}`.
7. Give each area a level. Level 1: areas separated from the outside by one band of wide ink. Level 2: areas separated from a level-1 area by one more band, and so on. In practice: from the cells of level n (the outside is level 0), spread through touching wide-ink cells (diagonals count); every area not yet numbered that touches that ink gets level n + 1.
8. `inner: 'fill'` keeps every area; `'skip'` keeps the odd levels.
9. The cells to fill are the kept areas, plus every wide-ink cell within `CLOSE_GAP_CELLS[closeGaps] + 1` cells of a kept area. So the tone reaches one cell under the real line, and a thin line inside an area is covered from both sides. Cells outside the page are never filled.
10. Answer the region: grid, origin, the smallest rectangle around the cells to fill, their area in square pixels, and the number of kept areas.

## `toneMarks(region, options)`
Angles: for angle θ the line direction is `(cos θ, −sin θ)` (y points down on the page, so 45 is "/"), and the normal is `(sin θ, cos θ)`. The coverage `c` is `density / 100`, held between 0.1 and 1.

The fade share `f` of a point is 1 for `fade: 'none'`. Otherwise it falls evenly across `region.bounds` from 1 at the dark side to 0 at the side named: for 'right', `(bounds.right − x) / width`; for 'left', `(x − bounds.left) / width`; for 'down', `(bounds.bottom − y) / height`; for 'up', `(y − bounds.top) / height`.

**One set of lines** at angle θ, coverage `c` and width `w = LINE_WIDTH_PX[size]`:
- The base distance between lines is `w / c`. Lines are placed by their offset along the normal, across the whole of `region.bounds`, the first one half a distance in.
- Without a fade: every base distance.
- With a fade, when the lines run at right angles to the fade direction (0° lines with Up or Down, 90° lines with Left or Right): start at the dark side and step by `w / (c × f)`, with `f` taken at the line just placed; stop when `c × f` falls under 0.04.
- With a fade, for every other angle: keep the base distance, and give line number k the threshold `(r + 0.5) / 8`, where `r` is `[0, 4, 2, 6, 1, 5, 3, 7][k mod 8]`. The line is drawn only where `f` is at least its threshold.
- Along each line, test a point every pixel with `inRegion` (and the threshold). Each unbroken run of at least 3 px becomes one mark from its first to its last point, with `widthPx: w`.

**Lines**: one set at the chosen angle with coverage `c`. **Crossed**: two sets, at the angle and at the angle plus 90 (135 + 90 is 45), each with coverage `1 − √(1 − c)`.

**Dots**: with `P = DOT_PITCH_PX[size]`, a square grid of points `P` apart, its rows along the line direction of the angle (0 and 90 give the same grid, 45 and 135 too), with one grid point at the centre of `region.bounds`. For each grid point that `inRegion` accepts: the diameter is `P × √(4 × c × f / π)`, at most `1.1 × P`; under 1.5 px the dot is left out. The mark runs from `(x − 0.5, y)` to `(x + 0.5, y)` with `widthPx` the diameter.

The marks come out in a fixed order (by line offset, then along the line; dots row by row), so the same input always gives the same list.

## Tests to write (`__tests__/tone.test.ts`)
- A square drawn as four strokes: one area, its size within a few percent of the square, bounds within 3 px of the square.
- The same square as one closed stroke gives the same result.
- A square with a 6 px gap: 'open' with Close gaps Off, filled with Small. A 16 px gap: 'open' with Small, filled with Large.
- A lone open line, and an empty list: 'open' and 'nothing'.
- A small square inside a big one: 'fill' fills both levels; 'skip' leaves the small one empty; a third square inside the small one is filled again with 'skip'.
- A thin line across the inside of a square (not touching the sides): the tone lines crossing it are not cut in two.
- No cell to fill lies outside the outline's outer edge by more than one cell, also with Close gaps Large.
- Lines at each of the four angles: every mark lies in the region, runs in the right direction, and the number of lines matches the square's size, the width and the density. The ink covered (sum of length × width) is within 15 % of density × area, at 10 %, 30 %, 60 % and 100 %.
- Crossed: two directions, and about the same total coverage as Lines at the same density.
- Dots: every dot centre is in the region; the count matches area / P²; the diameters follow the formula; density 100 % is capped at 1.1 × P.
- Each fade direction, for lines across the fade, lines along it, diagonal lines and dots: the dark half holds clearly more ink than the light half, and nothing is drawn in the last tenth at the light side.
- A concave outline (an L shape): no mark crosses the notch.
- The same input twice gives the same marks.

## Definition of Done
- [x] The bodies of `findInside`, `inRegion` and `toneMarks` follow the rules above, with the exports unchanged. The departures are listed under Outcome.
- [x] The tests above exist and pass with `npm test`; `npx tsc --noEmit` and `npx eslint src __tests__` are clean for these two files. 2026-12-12: 67 tests in `__tests__/tone.test.ts`, 121 in all, 0 failed; tsc and eslint exit 0.
- [x] A 600 × 600 px outline is found and filled with 100 % Fine lines in well under a second on the Mac (a rough guard for the device). About 35 ms; the test fails above 500 ms. With Node's compiler off, which is closer to the tablet, about 250 ms.

## Outcome
Done on 2026-12-12. A picture of nine fills made by this code is `docs/images/patterns.png`.

Where the code departs from the rules above, or settles what they leave open:
- **Dots must fit inside the outline.** Added after the first picture showed dots near the edge sticking out. A dot is tested at 8 points on a circle of 0.85 times its radius. If it does not fit, it is tried at 0.75 and then at 0.5 of its size; if neither fits, or it would be under 1.5 px, it is left out.
- **Line ends are pulled in by half the line width.** Added after the first picture showed bold line ends poking through the outline, because the pen's round end adds half a width. A run that would be under 1 px afterwards is dropped.
- **"Nothing is drawn in the last tenth at the light side" does not hold**, because the fade rules above reach further: diagonal lines and lines along the fade are drawn down to a fade share of 1/16, and dots at 30 % Medium down to about 0.02. The test checks instead that the light tenth holds less than a tenth of the dark tenth's ink. Edwin judges the fades on the device.
- A cell is ink when its centre is within half the stroke width of the line, or within half a cell for a line thinner than a cell.
- An enclosed area of fewer than 4 cells counts as part of the line, so it leaves no pin-hole in the tone.
- 'open' is also the answer when every cell to fill is off the page.
- Mark coordinates are not rounded to whole pixels.

Not verified: the speed on a Supernote.
