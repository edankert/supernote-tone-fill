---
type: "[[plan]]"
title: "After trying build 0.1.11 plan"
status: active
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.11, on Edge tone: \"The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes.\"", "Edwin, 2026-12-14, on Edge tone: \"The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better\"", "Edwin, 2026-12-14, on Edge tone: \"it needs its own distinct icon\"", "Edwin, 2026-12-14, on Edge tone: \"it takes significant amounts of time changing an option. (probably because it needs to redraw the sample?)\"", "Edwin, 2026-12-14, on Edge tone: \"I don't think the shadow options are saved between opening of the page\"", "Edwin, 2026-12-14, on Edge tone: \"the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)\"", "Edwin, 2026-12-14, on Tone fill: \"Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?\"", "Edwin, 2026-12-14, on Tone fill: \"Why are the light options not possible when chosing a certain shape?\"", "Edwin, 2026-12-14, on Tone fill: \"The end result seems to be the same as selected, not sure if I had it wrong with the edge tone option?\"", "Edwin, 2026-12-14, on Tone fill: \"the sample is not very clear, suggest how to make this better\"", "Edwin, 2026-12-14, on Tone fill: \"quite slow\"", "Edwin, 2026-12-14, on Tone fill (his \"Shape Tone\"): \"distinct icon\"", "Edwin, 2026-12-14: \"Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.\"", "Edwin, 2026-12-14, on the suggested Shading row: \"Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest.\"", "Edwin, 2026-12-14: \"Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rebuild the Fade page around the light (a Shading row of None, Flat and Form in place of the Shape list, the light pad always available, Mirrored and Round removed): \"Yes, build it (Recommended)\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rename 'Tone fill' to 'Shape tone': \"Rename to 'Shape tone'\""]
implements: ["[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
related: []
---

# After trying build 0.1.11 plan

## Delivery sequence
1. Presets ([[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]): `src/plan.ts` and the Tone page in `App.tsx`. Small, and first because Edwin named it first.
2. Pictures and no Repeat tone ([[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]): `assets/`, `index.js`, `src/buttons.ts`, `src/plan.ts`, `App.tsx`. Removing Repeat tone before steps 3 and 4 means they do not have to keep its page working.
3. Samples ([[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]): `src/plan.ts` and `App.tsx`. It adds the one function that gives the marks Fill draws.
4. Taps that answer at once ([[TASK-0028-A-Tap-Answers-At-Once]]): `App.tsx` and `src/plan.ts`, and `src/tone.ts` if the band's cells can be kept when Boundary or Core change. It builds on the function of step 3 and on the cheaper samples.
5. Settings kept ([[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]): a search of the plugin API first; then, if a documented way exists, `src/plan.ts` and `src/supernote.ts`. It uses step 4's log lines.
6. The shadow's profile on the straight and round fades ([[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]): `src/tone.ts`, `__tests__/tone.test.ts` and the picture `docs/images/flat-shading.png`. No screen change; first, because step 7 needs it.
7. The Shading page ([[TASK-0031-The-Shading-Page]]): `src/plan.ts`, `App.tsx`, `__tests__/plan.test.ts`, the README, FEAT-0001, FEAT-0004 and the device tests TST-0002, TST-0003 and TST-0005.
8. The name Shape tone ([[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]): `index.js`, `src/plan.ts`, `PluginConfig.json`'s `desc`, the README and the live notes. Last, so the rename runs over the texts step 7 rewrites.

The coordinator builds at each task's close-out with `npm run build:plugin`, copies the build with `npm run install:device`, and tells Edwin the version.

## Dependencies
- **Hard:** each step depends on the one before, because they change the same files (`src/plan.ts`, `App.tsx` and `__tests__/plan.test.ts`; step 6 `src/tone.ts`, which step 7 needs). Steps 1 to 5 are built as build 0.1.12.
- **Soft:** the device tests [[TST-0002-Tone-Fill-On-Device]] to [[TST-0005-Shadows-And-The-Light-On-Device]] have not been run step by step; Edwin reported impressions. Each task rewrites the steps its change touches, so the tests match the build they will run on.

## Open questions
None blocks the work. They are on [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Open questions for Edwin".
