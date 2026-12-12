---
type: "[[risk]]"
id: RISK-0002
title: "Reading lassoed freehand lines and drawing wide marks have not run on a device yet"
status: open
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\""]
likelihood: medium
impact: high
mitigation: ["[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
---

# Reading lassoed freehand lines and drawing wide marks have not run on a device yet

## Description
The first version leans on things no project of Edwin's has tried on a Supernote:
- `getLassoElements` must hand over the points of lassoed freehand lines. Perspective Guides only ever read lassoed shapes (`getLassoGeometries`) and read freehand lines from the whole page (`getElements`). If the call fails, a freehand outline cannot be filled, which is the main use.
- The points must be in page pixels, as the page-wide read gives them.
- A pen width of several hundred units must draw a line that many pixels wide, at 96 units a pixel. Perspective Guides only drew widths 100 and 200.
- A line one pixel long with a wide pen must come out as a round dot.
- A new layer must be movable under the drawing, or the tone covers the line art.

## Mitigation
- When `getLassoElements` gives nothing usable, the plugin falls back to the lassoed shapes and says so on the screen; it logs what came back ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]).
- If freehand lines cannot be read from the lasso, read the whole page with `getElements` and keep the strokes inside the lasso rectangle (`getLassoRect`). That is a follow-up task, decided after the run.
- The device run checks each point above and records it here ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).

## Triggers
- The screen says only shapes were used, the tone lands beside the outline, the dots are not round, or the line widths are off.
