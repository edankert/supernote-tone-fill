---
type: "[[plan]]"
title: "Line styles plan"
status: active
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
implements: ["[[FEAT-0002-Line-Styles]]"]
related: []
---

# Line styles plan

## Delivery sequence
1. The Hand row and "Toward the light" ([[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]). It adds the seeded random numbers (the same marks for the same area every time) that the later tasks use.
2. The Layered pattern ([[TASK-0015-Layered-Pattern]]). Hand and "Toward the light" apply to it.
3. The Style row ([[TASK-0016-Style-Row]]). It needs the rows and the pattern of steps 1 and 2.
4. Inner shapes "Each" ([[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]).

The coordinator makes a build at the close-out of each task with `npm run build:plugin`, copies it with `npm run install:device`, and tells Edwin the version.

## Dependencies
- **Hard:** each step depends on the one before, because all four change `src/tone.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts` and the tests.
- **Soft:** the device run of FEAT-0001 ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]). Edwin chose to start without it (see the feature note). If that run shows polygons fail, `BENT_LINE_AS` goes to `'pieces'`, and every step already works that way.

## Open questions
None that block the work. The numbers (how uneven Steady and Loose are, the angles and thresholds of Layered) are the implementer's to choose and show in the pictures; Edwin tunes them on the device.
