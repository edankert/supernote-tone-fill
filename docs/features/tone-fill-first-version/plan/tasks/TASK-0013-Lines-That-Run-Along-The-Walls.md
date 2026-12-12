---
type: "[[task]]"
id: TASK-0013
title: "A pattern of lines that run along the walls"
status: doing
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
- A line is a path where the distance to the wall (`d` of TASK-0012) has one value. The values start half a gap from the wall and go on by one gap until the middle is reached. The gap comes from the Spacing row, the line width from the Line width row, as for Lines.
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
- [ ] The tone maths returns the bent lines for Along, with and without a fade; unit tests on a rectangle (the lines are rectangles one inside the other, one gap apart, the first half a gap from the wall), on a ring, and with Lit (no line at the wall that faces the light).
- [ ] Thinning keeps every point within 0.5 px; a unit test counts the points of a straight run (two).
- [ ] `src/supernote.ts` draws a bent line as a polygon or as straight pieces by the constant, falls back to pieces when the device refuses, and logs the time per element for each kind.
- [ ] Replace removes the pattern's polygons by the rules above; unit tests in `__tests__/plan.test.ts`.
- [ ] The Pattern row, the greyed Angle row, the sample and the texts are as designed; unit tests for the choices and texts.
- [ ] A picture made with the real code, `docs/images/along-lines.png`: the bent pipe, the pipe joined to a wider part, a ball and a ring, each with no fade and with Lit. Looked at before reporting.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] The README describes the pattern; [[TST-0002-Tone-Fill-On-Device]] gains the device steps below; [[RISK-0002-Device-Calls-Not-Yet-Run]] lists what is unproven about polygons.
- [ ] A change note, written at close-out.
- [ ] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version.

## Device steps for TST-0002
1. Draw a bent pipe and fill it with Pattern Along and no fade.
2. Fill it again with Fade shape Lit and the arrow to the top left.
3. Use "Old tone: Replace" on the filled pipe with another pattern.

Expect: 1. Lines run along both walls round every bend, evenly spaced, each drawn once and not thicker than a straight tone line of the same width; the fill takes seconds, not half a minute. 2. Lines only at the walls away from the top left; their ends are clean. 3. The bent lines are gone and the outline is kept.

What to tell back: whether the lines look right, and how long the fill took. If a polygon looks wrong (doubled, thicker, closed where it should be open, smoothed), the constant goes to `'pieces'` in the next build.

## Notes
- Risk scan, 2026-12-12: no new dependency, setting, path or permission. One device call is used in a new way: `createElement(700)` with a `GEO_polygon` of many points. Unproven: the largest number of points, the time per polygon, and how a polygon that runs back over itself is drawn. These go on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- Set aside: handwriting stroke elements (the docs do not show how to fill one); lines across the pipe (rings); a guide line drawn by the user.
