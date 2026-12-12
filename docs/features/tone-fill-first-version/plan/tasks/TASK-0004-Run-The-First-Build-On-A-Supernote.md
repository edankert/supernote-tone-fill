---
type: "[[task]]"
id: TASK-0004
title: "Run the first build on a Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
blocks: []
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Run the first build on a Supernote

Edwin installs the first build and tries it on his own drawings. The run answers what cannot be known from the Mac.

## What the run must answer
- Does the "Tone fill" item show in the lasso menu for a freehand outline, and does the screen say an area was found? This answers Edwin's "I am not sure how to actually select a free hand outline ... will need to test?"
- How long does a fill take per mark, split into making and inserting? The figure replaces the guess of 0.15 s in `src/plan.ts`.
- Does a dot come out round and at the expected size? Do 2 px and 4 px lines come out at those widths?
- Where does the new "Tone" layer land, and can it be moved under the drawing?
- Does Replace remove the first fill and nothing else?
- Which of the sizes, densities and fades are worth keeping, and what is missing?

## Definition of Done
- [ ] Each build is made with `npm run build:plugin` and installed with `npm run install:device`; Edwin is told the new version.
- [ ] [[TST-0002-Tone-Fill-On-Device]] is run with Edwin and each step's outcome is in its Evidence.
- [ ] The measured time per mark is recorded on [[RISK-0001-A-Fill-May-Take-Too-Long]], and what the device calls did on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- [ ] Anything that fails, and anything Edwin wants changed, gets its own task.
