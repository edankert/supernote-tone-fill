---
type: "[[change]]"
id: CHG-20261212-Lines-That-Run-Along-The-Walls
title: "A fifth pattern, Along, draws lines that run along the walls of the area"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, cockpit card 2ffc2c1c0eed: \"Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards.\"", "Edwin, 2026-12-12: \"I like the lines along the pipe option as well, is this part of the current solution?\""]
commit: "f5595df58c88ef95498205f430dfd14b7df501ac"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[CHG-20261212-Fades-That-Follow-The-Outline]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# A fifth pattern, Along, draws lines that run along the walls of the area

## Summary
The Pattern row has a fifth choice, "Along". Its lines run parallel to the walls of the area, so on a bent pipe they run the way the pipe goes and turn with every bend. Build 0.1.8 (versionCode 8) holds the change.

- **Where the lines lie.** The first line is one gap from the wall, the next ones one gap further in each, until the middle. The gap comes from the Density row and the line width from the Size row. The Angle row is greyed.
- **With a fade.** A piece of a line is drawn where the tone is dark enough for it, as for Lines. With the Lit fade only the walls away from the light get lines, which is the usual way to draw a pipe by hand. With Outline toward Middle the lines stay near the walls.
- **How a bent line is drawn.** The Supernote has straight lines and closed polygons, and no open line through many points. Each bent line is therefore one polygon. A line with two ends is a polygon that goes along the line and back the same way. If the Supernote refuses the polygons, the same fill is drawn again as straight pieces, and the log says so.
- **Old tone.** "Old tone: Replace" removes the pattern's polygons by the rules it has for straight lines.
- **The screen.** Pattern shows its five choices in two rows.

The picture `docs/images/along-lines.png` shows the pattern on a bent pipe, a pipe that joins a wider part, a ball and a ring, without a fade and with Lit.

## Impact
- The Pattern row, the sample and the cost line of the Tone fill screen; "Repeat tone" repeats the pattern like any other. The plugin has no `SUR-*` surface notes.
- One device call is used in a new way: `createElement(700)` with a `GEO_polygon` of many points.
- Replace now also removes polygons on the tone layer. With the outline on another layer than the tone, that includes polygons the plugin did not draw, as it does for straight lines.

## Known limits
- Where the area is narrower than two gaps, such as a sharp tip, no line is drawn.
- When the width of a pipe is close to a whole number of gaps, the innermost line runs up the middle and back very close to itself and reads as a doubled line.
- Lines on curves show kinks of about a pixel.
- Where a pipe joins a wider part, the lines of the wider part bulge toward the opening.

## Verification
- `npm test`: 4 suites, 277 tests, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- The picture was made with the real code and looked at.
- Not run on the Supernote. Steps 32 to 34 of [[TST-0002-Tone-Fill-On-Device]] check the pattern.

## Not proven
Everything about polygons on the device: whether it accepts one with many points, how long one takes, whether a polygon that runs back over itself is drawn as one clean line, and whether a polygon keeps its tag. The screen estimates a polygon at the time of one straight line (0.066 s) until it is measured. Recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]]. If polygons look wrong, the constant `BENT_LINE_AS` in `src/plan.ts` goes to `'pieces'`.
