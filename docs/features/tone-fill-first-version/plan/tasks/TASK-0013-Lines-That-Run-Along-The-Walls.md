---
type: "[[task]]"
id: TASK-0013
title: "A pattern of lines that run along the walls"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, cockpit card 2ffc2c1c0eed: \"Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards.\"", "Edwin, 2026-12-12: \"I like the lines along the pipe option as well, is this part of the current solution?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0012-Fades-That-Follow-The-Outline]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A pattern of lines that run along the walls

The Pattern row gets a fifth choice, "Along". Its lines run parallel to the walls of the area, so on a pipe they run in the direction the pipe goes and turn with every bend. Today's lines all have one angle and cannot do that.

Edwin's words are in `source`. The picture he chose from is `docs/images/pipe-shading-options.png`: panels 5 and 6. This task starts when [[TASK-0012-Fades-That-Follow-The-Outline]] is done, because it uses that task's distance to the wall and its fades, and both tasks change the same files.

Files: `src/tone.ts`, `src/plan.ts`, `src/supernote.ts`, `App.tsx`, the tests, the README, [[TST-0002-Tone-Fill-On-Device]], [[RISK-0002-Device-Calls-Not-Yet-Run]].

## What the Supernote offers for a bent line
Read on docs.supernote.com on 2026-12-12 (the Geometry type page, the insertGeometry page, the element pages) and in `node_modules/sn-plugin-lib/src/model/Element.ts`:
- A geometry has four types: `straightLine`, `GEO_circle`, `GEO_ellipse`, `GEO_polygon`. There is no open line through many points.
- `GEO_polygon` takes a list of points. The documented example repeats the first point at the end. Whether the device closes a polygon by itself, and how many points it accepts, is not stated.
- A plugin can create a handwriting stroke element (type 0), but the docs do not show how to give it points, pressures and outlines. That is set aside.

So a bent line can be drawn two ways, and only the Supernote can say which is better:
1. **As a polygon.** A line that closes on itself is one polygon. A line with two ends is a polygon that goes along the line and back the same way, so it is drawn twice in the same place. One element per line.
2. **As straight pieces.** Proven on the device, 0.064 s each. The test pipe needs 200 to 350.

## The design

### The lines
- A line is a path where the distance to the wall (`d` of TASK-0012) has one value. The values start one gap from the wall and go on by one gap until the middle is reached: 1, 2, 3 ... gaps. The drawn outline is the line at 0 (coordinator, 2026-12-12, after the first picture: half a gap put the first line almost on the outline and made it look thick). The gap comes from the Spacing row, the line width from the Line width row, as for Lines.
- The Angle row does not apply.
- The paths are traced on the region's 2 px grid (marching squares on `d`), joined into long paths, and thinned so no point is further than 0.5 px from the path it replaces.

### With a fade
The fade decides where a line is drawn, with the rule Lines use today: a piece of a line is drawn where the tone at that place is dark enough for that line.
- No fade: every line all the way round (panel 5, but evenly spaced).
- Lit: lines only near the walls away from the light, fewer toward the light (panel 6).
- Outline toward Middle: lines near the walls and none in the middle. Outline toward Edges: lines in the middle only.
- Straight, Mirrored and Round work as they do for Lines.

### What a mark is
`ToneMark` is a straight piece today. The tone maths now returns bent lines as lists of points with a flag for "closes on itself". `src/supernote.ts` turns each into elements one of the two ways above. Which way is one constant, `BENT_LINE_AS: 'polygon' | 'pieces'`, set to `'polygon'` for the first build. If the device refuses a polygon (the insert call fails), the fill is done again as straight pieces in the same run and the log says so. The count the screen shows, and the time it estimates, follow the elements really drawn.

### Old tone
- Every element the pattern draws carries the tag, as all tone does.
- "Old tone: Replace" removes a tagged polygon when all its points are in or near the area. With the rule for an outline on another layer, it also removes untagged polygons on the tone layer that lie inside the area, as it does straight lines.
- A tagged polygon in the lasso is skipped when the outline is read, as tagged lines are.

### On the screen
- Pattern has five choices: Lines, Crossed, Dots, Solid, Along. They are laid out in rows of three by the rule TASK-0012 adds.
- `toneRowApplies`: for Along the Angle row is greyed; Spacing, Line width and Shade apply. Every fade applies.
- The sample draws the pattern on its rectangle: rectangles one inside the other.
- The texts name the new choice within their limits.

## Definition of Done
- [x] The tone maths returns the bent lines for Along, with and without a fade; unit tests on a rectangle (the lines are rectangles one inside the other, one gap apart, the first one gap from the wall), on a ring, and with Lit (no line at the wall that faces the light).
- [x] Thinning keeps every point within 0.5 px; a unit test counts the points of a straight run (two).
- [x] `src/supernote.ts` draws a bent line as a polygon or as straight pieces by the constant, falls back to pieces when the device refuses, and logs the time per element for each kind.
- [x] Replace removes the pattern's polygons by the rules above; unit tests in `__tests__/plan.test.ts`.
- [x] The Pattern row, the greyed Angle row, the sample and the texts are as designed; unit tests for the choices and texts.
- [x] A picture made with the real code, `docs/images/along-lines.png`: the bent pipe, the pipe joined to a wider part, a ball and a ring, each with no fade and with Lit. Looked at before reporting.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes the pattern; [[TST-0002-Tone-Fill-On-Device]] gains the device steps below; [[RISK-0002-Device-Calls-Not-Yet-Run]] lists what is unproven about polygons.
- [x] A change note, written at close-out: [[CHG-20261212-Lines-That-Run-Along-The-Walls]].
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. Build 0.1.8 (versionCode 8) is made and Edwin is told. The first copy failed because no Supernote was connected. Edwin connected it later on 2026-12-12 and the copy went through; the md5 is 52c9c1596f7db1fb8565c93f2258adbd on both sides.

## Outcome
Built and closed on 2026-12-12 as build 0.1.8 (versionCode 8). Nothing of it has run on the Supernote.

- **The lines.** `toneLines` in `src/tone.ts` returns the Along pattern as bent lines: a list of points and a flag `closed`. It traces the distance to the wall that TASK-0012 keeps per region, with marching squares on the grid of cell centres, and thins each line with Douglas and Peucker at `THIN_TOLERANCE_PX` (0.5 px). The grid gets one extra ring of outside cells, so a line close to the wall is found also on the sample, whose area fills its grid to the border. `toneMarks` still returns only straight marks: for Along it gives the straight pieces of the bent lines, which is what the sample draws.
- **The fade.** Each line has the fade threshold Lines use (1st, 5th, 3rd, 7th ...), counted from the wall inward, and a piece is drawn where the tone is dark enough for it. A piece shorter than one gap is left out, because it showed as a stray dash in the picture.
- **Drawing.** `BENT_LINE_AS` is `'polygon'`. It lives in `src/plan.ts`, not in `src/supernote.ts`, because the screen counts the elements with it and `src/plan.ts` must not import the SDK. `drawnElements` turns the lines into elements: a closed line is one polygon with its first point repeated at the end; an open line goes there and back. `drawTone` makes them with `createElement(700)`, a `GEO_polygon` geometry and the tag. When the insert fails and the batch held polygons, it makes and inserts the same lines again as straight pieces and logs "the device refused the polygons". Each pass logs `fill: made ...` and `fill: inserted ...` with the kinds ("5 polygons (412 points)") and the milliseconds per element.
- **Count and time.** The cost line and the bar of squares count the elements really drawn (`drawnElements(...).length`). A polygon is estimated at the straight-line rate, 0.066 s, because its own time is not measured yet.
- **Replace.** `toneElementsToRemove` treats `GEO_polygon` like `straightLine`: a tagged polygon goes when every point is in or within two cells of the area; with the rule 'all' an untagged polygon on the tone layer inside the area goes too. Circles and ellipses are still kept. The outline read already skips every tagged element, polygons included.
- **Screen.** Pattern has five choices, laid out in rows of three. With Along only Angle is greyed. The Pattern and Angle texts name Along (84 characters each); the Pattern text no longer says "Dots take the longest".
- **First line.** The first build of this task put the first line half a gap from the wall, as the note first said. In the picture it lay almost on the outline and made it look thick, so the lines now lie at 1, 2, 3 ... gaps and the outline is the line at 0.
- **Picture.** `docs/images/along-lines.png`: the bent pipe (56 px wide), a 40 px pipe into a 150 px part, a ball and a ring, each without a fade and with Lit from the top left. Without a fade the pipe gets 4 closed lines with 179 points in all. With Lit it gets 8 open lines with 71 points.

What looks wrong in the picture:
- At the outline: the first line now lies one gap (6.7 px at 30 % Medium) inside the edge of the area, with white between it and the outline about as wide as the gaps between the lines. The outline reads as a line of its own and no longer looks thick.
- In the 56 px pipe the innermost line lies 26.7 px from each wall, only 1.3 px from the middle. So it runs up the middle and back 2.6 px apart, and reads as a thin doubled line.
- On curves the lines show small kinks of up to about a pixel. The distance is measured to the centres of 2 px cells, and thinning at 0.5 px keeps that unevenness.
- Where the pipe joins the wider part, the inner rectangles bulge toward the opening in a "<" shape. This is where the distance to the wall really is larger.
- At the corners of a square, Outline toward Edges keeps short pieces of the first line up to about 53 px from each corner. The square's diagonals bring the local half-width down there.
- Where the area is narrower than two gaps, nothing is drawn, so a sharp tip stays empty.

Not verified without the device: everything about `GEO_polygon` (see [[RISK-0002-Device-Calls-Not-Yet-Run]]), the time per polygon, and whether the fallback to pieces works when an insert fails.

## Device steps for TST-0002
1. Draw a bent pipe and fill it with Pattern Along and no fade.
2. Fill it again with Fade shape Lit and the arrow to the top left.
3. Use "Old tone: Replace" on the filled pipe with another pattern.

Expect: 1. Lines run along both walls round every bend, evenly spaced, each drawn once and not thicker than a straight tone line of the same width; the fill takes seconds, not half a minute. 2. Lines only at the walls away from the top left; their ends are clean. 3. The bent lines are gone and the outline is kept.

What to tell back: whether the lines look right, and how long the fill took. If a polygon looks wrong (doubled, thicker, closed where it should be open, smoothed), the constant goes to `'pieces'` in the next build.

## Notes
- Risk scan, 2026-12-12: no new dependency, setting, path or permission. One device call is used in a new way: `createElement(700)` with a `GEO_polygon` of many points. Unproven: the largest number of points, the time per polygon, and how a polygon that runs back over itself is drawn. These go on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- Set aside: handwriting stroke elements (the docs do not show how to fill one); lines across the pipe (rings); a guide line drawn by the user.
