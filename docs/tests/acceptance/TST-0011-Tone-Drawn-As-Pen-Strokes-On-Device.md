---
type: "[[test]]"
id: TST-0011
title: "Tone drawn as pen strokes, on a Supernote"
status: active
owner: user:edwin
created: 2026-12-22
updated: 2026-12-28
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
scope: feature
level: acceptance
entrypoint: "Shape tone lasso button, then Fill"
command: ""
last_verified: ""
covers: ["[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"]
issues: []
tasks: ["[[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]", "[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
area: "Drawing the tone"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---
# Tone drawn as pen strokes, on a Supernote

## Purpose
Shows that a fill is on the page in about half the time it took, that the tone looks the same, and that Replace removes new and old tone and no handwriting.

## Setup
The build of [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]] is installed. Work on a COPY of a note with a page that has tone from 1.0.6 or earlier on the layer "Tone". Keep the Supernote on USB, so the log can be read after each fill.

## Steps
1. Draw a closed outline about half the page wide, lasso it and tap "Shape tone". Set Lines and a Density that makes the band under the title bar say about 700 lines, and Old tone on Keep. Note the seconds it says, tap Fill, and note how long it takes.
2. Put the new lines beside lines of the same settings from the old build, and look closely at how dark, how wide and how straight they are, and at their ends. Tap undo once, then redo.
3. On a new outline set Pattern Dots, first Size Fine and then Size Coarse, and Fill. Look closely at the dots.
4. Draw a bent pipe, lasso it, set Pattern Along and Fill. Look at the bends and at lines that close on themselves.
5. On a new outline set Dots, Shade White and Background Black, and Fill.
6. Write a word by hand on the layer "Tone" inside the outline of old tone from 1.0.6. Lasso that outline, on its own layer, set Old tone to Replace, and Fill.
7. Lasso the outline of step 1, set Dots and Old tone to Replace, and Fill. Tap undo twice.
8. Rub the eraser through some of the new tone, so that part of each line goes. Lasso that outline and Fill it with Old tone on Replace.
9. Close the note, open it again and look at every fill.

## Expect
Taps on undo: when the outline is on another layer than the tone, the first tap only takes back the change of layer, so each count below is one tap more, for undo and for redo ([[TST-0008-Undo-A-Fill-On-Device]]).

1. The fill ends in about the time the band under the title bar said, and in about half the time of the old build (740 lines took about 50 s).
2. No difference in darkness, width or ends. One undo takes the fill away and redo brings it back.
3. The dots are round, of even size, and none is missing.
4. The lines bend as smoothly as before. A closed line has no gap.
5. The white dots lie over the black.
6. The old tone is gone, the new tone is there, and the handwritten word stays.
7. The lines are gone and the dots are there. The first undo takes the dots away, the second brings the lines back.
8. Recorded, not judged: whether pieces of the erased tone stay on the page.
9. Nothing looks different.

## What only the tablet can show
Each is read from the log lines after the step, and none blocks the code:
- the time per mark to make and to write a pen stroke of the length of a tone mark (steps 1, 3 and 4);
- how long Replace takes to read the points of the old marks (step 7, the "replace:" lines);
- whether a rectangle lasso of the plugin takes pen strokes that reach its edge (steps 6 and 7, the "lasso holds" line);
- whether the pieces of an erased mark keep the tag (step 8).

## Not this check
- Undo in all its cases, and other layers: [[TST-0008-Undo-A-Fill-On-Device]].
- Whether each pattern is the right one for its settings: [[TST-0002-Tone-Fill-On-Device]] and [[TST-0003-Line-Styles-On-Device]].

## Evidence (fill after running)
- Steps 2 and 6, the comparison with tone from 1.0.6 or earlier, 2026-12-28: not run, and accepted as untested on the tablet. Asked whether he still has a note with such tone, or else to accept that, Edwin: "just accept".
- Steps 1 to 5 and 7 to 9, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Held as far as walked.**
  - Walk steps 1, 2, 5, 6 and 13, Edwin: "works", "works as above", "yes", "yes", "yes". Undo takes one tap more than the steps say, because the switch of layer is a step of its own ([[TST-0008-Undo-A-Fill-On-Device]]).
  - Step 1's time: 958 strokes took 9.8 s where the screen says 9 s, and 2,787 took 17.1 and 18.9 s where it says 17 s.
  - Step 6 in part (walk 12): a handwritten word on "Tone" stayed when 2,787 pen strokes round it were replaced.
  - Step 8, recorded: 1,156 of the 1,397 dots were still there after rubbing. All 1,156 carried their tag and were removed.
  - Not walked: the comparison with tone from 1.0.6 or earlier (steps 2 and 6), which needs a note that still has some.
- Part of steps 3, 4 and 7, 2026-12-23, 07:44 to 07:48, build 1.0.10 (versionCode 29), Edwin's own fills on other settings than the steps ask, read from the log and a screenshot of the page: Along with "Loose pen" on the big curved outline (1,119 strokes, 17.1 s, 616 old strokes replaced), and on the rectangle (2,713 strokes, 29.1 s). Then Dots with Replace on the rectangle (2,005 strokes, 35.0 s, 2,713 old strokes replaced). The dots are round and evenly spaced, and no line of the old tone is left between them. The lasso held exactly the old tone both times. Undo was not tapped, and the steps are not walked as written, so the check stays open.
