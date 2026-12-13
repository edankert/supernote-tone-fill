---
type: "[[plan]]"
title: "Edge tone plan"
status: active
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
implements: ["[[FEAT-0003-Edge-Tone]]"]
related: []
---

# Edge tone plan

## Delivery sequence
1. The edge maths in `src/tone.ts` ([[TASK-0019-Edge-Tone-Band-And-Its-Fade]]): the band, its share, the rule for enclosed areas, and the six existing patterns drawn in the band. No screen yet; unit tests and a picture show it.
2. The pattern Strokes ([[TASK-0020-Strokes-Pattern]]), in `src/tone.ts` and as a choice in `src/plan.ts`. It needs the band and the distance field of step 1.
3. The lasso item "Edge tone" and its screen ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]): `index.js`, `src/buttons.ts`, `src/plan.ts`, `App.tsx`, and `src/supernote.ts` where needed. It needs the maths of steps 1 and 2.

The coordinator makes a build at the close-out of each task with `npm run build:plugin`, copies it with `npm run install:device`, and tells Edwin the version. Only after step 3 can Edwin try Edge tone on the Supernote ([[TST-0004-Edge-Tone-On-Device]]).

## Dependencies
- **Hard:** each step depends on the one before.
- **Soft:** the device runs of [[FEAT-0001-Tone-Fill-First-Version]] and [[FEAT-0002-Line-Styles]]. Edwin's "Go for it, make it so" starts this work without them. If those runs show that polygons fail, `BENT_LINE_AS` goes to `'pieces'`, and every step here already works that way.

## Open questions
None that block the work. The numbers (the stroke thresholds, how far a stroke must keep from another) are the implementer's to choose and show in the pictures; Edwin tunes them on the device. Two questions for Edwin are recorded on the tasks and do not block: what Replace should remove after the Side changes ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]), and whether Strokes should also be offered in Tone fill ([[TASK-0020-Strokes-Pattern]]).
