---
type: "[[plan]]"
title: "Tone Fill first version plan"
status: active
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
implements: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
related: []
---

# Tone Fill first version plan

## Delivery sequence
1. The new repo, the build scaffold copied from Perspective Guides, the project notes and the icons ([[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]). It also writes `src/geometry.ts` and the head of `src/tone.ts`: the exported types and function names that steps 2 and 3 both build on.
2. Two tasks side by side, because they share no file:
   - The tone maths ([[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]). Only `src/tone.ts` and `__tests__/tone.test.ts`.
   - The lasso button, the screen and the drawing ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]). `index.js`, `App.tsx`, `src/plan.ts`, `src/supernote.ts` and their tests.
3. Build, install over USB and run with Edwin ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).

## Dependencies
- Step 2's two tasks meet at the exports of `src/tone.ts`. Neither may change them without the other.
- Step 3 needs Edwin and his Supernote.

## Open questions
All are answered by the device run in step 3; see [[RISK-0001-A-Fill-May-Take-Too-Long]] and [[RISK-0002-Device-Calls-Not-Yet-Run]].
- How long does a fill take per mark, split into making the elements and inserting them?
- Does a one-pixel line with a wide pen come out as a round dot of the expected size?
- Does `getLassoElements` hand over the points of lassoed freehand lines?
- Where does a new layer land in the Layers panel, and can it be moved under the drawing?
