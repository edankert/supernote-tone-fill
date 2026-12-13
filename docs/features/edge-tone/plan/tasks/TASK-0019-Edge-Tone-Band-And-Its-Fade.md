---
type: "[[task]]"
id: TASK-0019
title: "Edge tone maths: a band of tone beside the lassoed lines"
status: backlog
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
parent: "[[FEAT-0003-Edge-Tone]]"
effort: "L"
due: ""
depends: []
blocks: ["[[TASK-0020-Strokes-Pattern]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# Edge tone maths: a band of tone beside the lassoed lines

The tone maths learns to put tone in a band beside lassoed lines, on the side of each line that an arrow points to, fading to paper away from the line. The six patterns of Tone fill (Lines, Crossed, Dots, Solid, Along, Layered) draw in that band. Nothing on the screen changes in this task; unit tests and a picture show the result.

Edwin's words are in `source`; the accepted design is on [[FEAT-0003-Edge-Tone]]. This is the first of its three tasks.

Files: `src/tone.ts`, `__tests__/tone.test.ts`, `docs/images/edge-tone-band.png` (new), [[RISK-0001-A-Fill-May-Take-Too-Long]], [[TST-0004-Edge-Tone-On-Device]] (steps 2 to 5 and 7, adjusted to what was built).

Constraints (from [[FEAT-0003-Edge-Tone]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; artist names stay out of the code, its comments, the screen texts and the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end.

## What the code does today
- `findInside` in `src/tone.ts` draws the lines onto a grid of 2 px cells (`TONE_CELL`) and returns the enclosed cells as a `Region`, or `{ok: false, reason: 'open'}` when nothing is enclosed. Close gaps widens the lines first (`CLOSE_GAP_CELLS`).
- `toneLines(region, options)` makes the marks; a fade comes in as a `FadeField` built by `fadeField` from the region and the Fade settings. Its share runs from 1 (the chosen density) to 0 (the "Fade to" density).
- `distanceToWall` is a distance transform (each cell's distance to the nearest ink cell, and which cell that is, `wallCell`). Along traces lines of equal distance with `levelPaths`.
- A run of points along a tone line shorter than `MIN_RUN_PX` (3 px) is not drawn.

## The behaviour
Terms: the **band** is the cells that get any edge tone; the **share** is how strong the tone is at a spot, from 1 to 0.

### The share at a spot
1. The lines are the `OutlineStroke`s that `readLassoOutline` gives, unchanged.
2. For a spot p, find its nearest line and the exact nearest point q on that line's segments (the line's centre, as the stroke's points give it). d = |p − q|.
3. The Side arrow is a unit vector a: one of the eight directions of `FadeDirection` (the diagonals normalised), or "both". f = (p − q) · a / d, the cosine of the angle between the arrow and the direction from q to p. With "both", f = 1.
4. share(p) = 1 − d / (W × f^0.8), where W is the width in px (30, 60 or 120). share = 0 where f ≤ 0 or where the formula gives less than 0.
5. So, with the arrow pointing right and W = 60: beside a vertical line, a spot 30 px to its right has share 0.5, and every spot to its left has share 0. Beside a level line, no spot gets tone, because f is 0 everywhere. Beside a line at 45° to the arrow, the band is 60 × 0.707^0.8 ≈ 46 px wide.

### Enclosed areas
6. Run `findInside` on the same lines with the screen's Close gaps setting and `inner: 'fill'`, so inner shapes count as inside. If it returns a region, that region's cells are the enclosed areas; if it returns `open`, there are none.
7. A spot outside every enclosed area gets share 0 when its nearest line borders an enclosed area at the point nearest the spot. "Borders" means: within half the line's width, plus the Close gaps widening, plus one cell, of an enclosed cell. Judged at the nearest point and not for the whole line (an assumption, below), so a tail running on from a closed outline gets tone outside like any open line.
8. Inside an enclosed area the share is as in steps 2 to 5, measured to every lassoed line, inner arcs included.

### The band
9. The band's cells are those whose centre has share > 0, plus the cells under the ink within one cell of a band cell, so the tone reaches one cell under the ink as in Tone fill. With white tone (`underInk: false`) the band stops at the edge of the ink.
10. The band is returned as a `Region` (its `cells`, `bounds`, `areaPx`; `areas` counts the enclosed areas found in step 6), so the cost line, `nearRegion` and Replace can use it as they use Tone fill's region.
11. With nothing usable lassoed, the result is `{ok: false, reason: 'nothing'}`, as from `findInside`. Open lines are never an error.

### The patterns in the band
12. Lines, Crossed, Dots and Layered use the band as their area and the share as their fade, through a `FadeField` whose share is the edge share and whose "Fade to" is 0. So the tone has the chosen density at the line and fades to paper at the band's edge. Angle, Density, Size, Hand and "Toward the light" (Breaks up) work as with a Tone fill fade.
13. Solid fills the whole band evenly: a solid tone has no fade.
14. Along draws lines at 1, 2, 3 … gaps from the lassoed lines: level paths of the distance to the nearest line (not to the band's outer edge). Each line ends where the share runs out, as Along's lines end in a Tone fill fade. Lines of equal distance on the wrong side of a line, or outside a closed outline, are not drawn, because the share there is 0.
15. Straight marks shorter than 4 px are dropped (`EDGE_MIN_MARK_PX`, new). Dots are not marks of a length and stay as they are. Tone fill's `MIN_RUN_PX` (3 px) is unchanged.
16. Every mark lies inside the band, checked the way Tone fill checks marks against its region.

### Suggested exports
For the next two tasks to build on. The implementer may choose other names and says so in the Outcome.
- `type EdgeSide = FadeDirection | 'both'`, `type EdgeWidth = 'narrow' | 'medium' | 'wide'`, `EDGE_WIDTH_PX: Record<EdgeWidth, number> = {narrow: 30, medium: 60, wide: 120}`.
- `findEdgeBand(strokes, page, {side, width, closeGaps, underInk}): EdgeResult`, where `EdgeResult` is `{ok: true; band: EdgeBand} | {ok: false; reason: 'nothing'}` and `EdgeBand` is a `Region` plus what the marks need (the share, the distance to the line).
- `edgeShare(band): (p: Point) => number`, for tests and pictures, like `fadeShare`.
- `edgeLines(band, options): ToneLine[]` and `edgeMarks(band, options): ToneMark[]`, like `toneLines` and `toneMarks`.

## A hazard to handle: the direction near the line
On the 2 px grid, the direction from the nearest ink cell to a spot is unreliable within a few px of the line. f taken from it would jump from spot to spot, and the tone near the line would come out speckled. A way round it: find the nearest ink cell with the existing distance transform (`distanceToWall` or the same method), then take the exact nearest point q on the stroke segments that pass through that cell and its neighbours, and measure d and f from q. That needs a map from each ink cell to the segments drawn through it. A unit test checks that the share along a straight line, at the same distance, does not vary by more than a small amount (for example 0.05) from spot to spot.

## Assumptions
- **"Borders" is judged at the nearest point.** The decision says "its nearest line borders an enclosed area". A line that closes an outline and then runs on as a tail would, read per line, get no tone outside along the tail. Judging at the nearest point keeps the tail's tone and changes nothing for a closed outline.
- **d is measured from the line's centre**, as in the cloud script. Beside a 4 px pen the band therefore starts 2 px inside the ink, which the one cell under the ink covers.
- **"Fade to" is 0 in Edge tone.** The tone always fades to paper; there is no Fade page.

## Definition of Done
- [ ] `src/tone.ts` finds the band and its share for an open line, for a closed outline with inner lines, and for both lassoed together, by the rule above, with Side as any of the eight arrows or Both and Width as 30, 60 or 120 px.
- [ ] Lines, Crossed, Dots, Solid, Along and Layered draw in the band as described, with Hand and "Toward the light" as with a Tone fill fade.
- [ ] Unit tests in `__tests__/tone.test.ts`: a vertical line with the arrow right has tone only on its right, share 0.5 at 30 px with W = 60, and none beyond 60 px; a level line with the arrow right gets no tone; Both gives tone on both sides; a line at 45° gives a band of about 46 px at W = 60; a closed circle gets tone only inside, and an open line beside it gets tone outside the circle; a closed outline with a tail gets tone outside along the tail; Close gaps Small makes an outline with a 6 px gap count as closed; the share at equal distance along a straight line varies by at most 0.05; no straight mark is shorter than 4 px; every mark lies in the band; Solid covers the band evenly; Along's lines lie at whole gaps from the line; white tone stops at the ink; the same input gives the same marks twice; nothing lassoed gives `nothing`.
- [ ] Tone fill is unchanged: the fingerprint test of build 0.1.8 and every existing test pass.
- [ ] Works with `BENT_LINE_AS` set to `'pieces'` (a unit test of Along in the band, through `drawnElements` both ways).
- [ ] A picture made with the real code, `docs/images/edge-tone-band.png`, in the manner of `docs/images/outline-fades.png`: a cloud like the one in `docs/images/edge-tone-clouds.png` (closed outline, three inner arcs, arrow to the top left), and an open S-shaped line (arrow to the right, and Both), each with Lines at 45°, Lines at 0°, Along, Dots and Solid, at Medium width. Looked at before reporting, and what looks wrong is said in the Outcome.
- [ ] The time to find the band for the cloud of the picture and for an area of 600 × 600 px, on the Mac, is in the Outcome.
- [ ] [[RISK-0001-A-Fill-May-Take-Too-Long]] gets the counts of the picture's cloud with edge tone against a Tone fill of the same cloud.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] Steps 2 to 5 and 7 of [[TST-0004-Edge-Tone-On-Device]] match what was built.

## Device steps
None run in this task; there is no screen yet. [[TST-0004-Edge-Tone-On-Device]] covers it after [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]].

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path or permission. Marks and time are on [[RISK-0001-A-Fill-May-Take-Too-Long]].
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. Tone fill's maths and marks must not change.
