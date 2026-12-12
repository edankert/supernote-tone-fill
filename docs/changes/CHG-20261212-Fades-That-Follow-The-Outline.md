---
type: "[[change]]"
id: CHG-20261212-Fades-That-Follow-The-Outline
title: "Two new fades, Outline and Lit, follow the walls of the area"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"When I would draw some pipes, I would like to shade the pipes into the direction the pipe goes, how can we do this, is this a common option for other tools?\"", "Edwin, 2026-12-12, cockpit card 2ffc2c1c0eed: \"Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards.\""]
commit: "0b9c6d7cc4d3ecc82c5beb46192378893285378d"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Two new fades, Outline and Lit, follow the walls of the area

## Summary
The Shape row of the Fade page has two new choices, "Outline" and "Lit". Both shade by how far a point is from the walls of the area, so the shading turns with a bent pipe. The fades before them run straight or round across the whole area. Build 0.1.7 (versionCode 7) holds the change.

- **Outline.** The tone changes from the walls to the middle line of the area. With "Fades toward: Middle" the walls are dark and the middle line is light, which reads as a round pipe. "Edges" is the reverse. The Direction row does not apply.
- **Lit.** The tone is dark at the walls away from the light and light at the walls that face it. The arrow of the Direction row points to the light. The "Fades toward" row does not apply.
- **Thin and wide parts.** Each part of an area fades over its own width, so a thin pipe that joins a wide tank is not dark all over.
- **The screen.** The Shape row shows its six choices in two rows of three. The Fade row of the main screen reads "An even tone, or one that fades to a side, two sides, all round or along the walls."

Both fades work with every pattern except Solid, which has no fade. They look best with dots. The picture `docs/images/outline-fades.png` shows both on a bent pipe, a pipe that joins a wider part, a ball, a ring and a cone.

## Impact
- The Fade page and the Fade row of the Tone fill screen; "Repeat tone" repeats the new fades like any other. The plugin has no `SUR-*` surface notes.
- No device call changes. The plugin works out two measures of the area (distance to the wall, local half-width) once per area. On the Mac that takes 7 ms for an area of 600 × 600 px.

## Known limits
- A closed end of a pipe is a wall like any other, so the shading wraps around it.
- Lit measures straight away from the light. A hole in the area therefore casts a dark patch with a straight edge (the ring in the picture), and a wide base that faces away from the light gets a dark band with a level edge (the cone). A pipe that runs straight toward the light gets little shading.

## Verification
- `npm test`: 4 suites, 255 tests, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- The picture was made with the real code and looked at.
- Not run on the Supernote. Steps 29 to 31 of [[TST-0002-Tone-Fill-On-Device]] check the two fades and the Shape row. How long the two measures take on the Supernote is not known.
