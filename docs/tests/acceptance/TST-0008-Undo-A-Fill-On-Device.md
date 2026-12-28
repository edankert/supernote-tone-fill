---
type: "[[test]]"
id: TST-0008
title: "Undo a fill on a Supernote"
status: active
owner: user:edwin
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons, then the Supernote's undo and redo"
command: ""
last_verified: ""
covers: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
issues: []
tasks: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]", "[[TASK-0100-A-New-Layer-Is-Open-Before-The-Sticker]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
area: "Undo"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---
# Undo a fill on a Supernote

## Purpose
Shows on the tablet that one tap on the Supernote's undo takes a whole fill away, that the user's earlier strokes can still be undone, and that Replace brings the old tone back with a second tap. It also settles what only the tablet can show about the sticker way. It checks [[FEAT-0009-Undo-A-Fill-With-One-Tap]].

## Setup
The build of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]] is installed. Work on a COPY of a note. Stay on one page during each step, because the Supernote empties its undo list when the page changes. The page has room for one more layer and no layer called "Tone" yet. The Supernote is on USB, so the log can be read after each step with `adb logcat -d -v time | rg "TFTIME|RedoUndoStack|setUndoState"`; the tablet keeps only the last minute or two.

## Steps
1. On Main Layer, draw one stroke by hand. Then draw a closed outline about a third of the page wide, lasso it and tap "Shape tone". Leave Layer on "Tone" (a new layer), Old tone on Keep, and tap Fill. Tap undo once and look. Tap redo. Tap undo twice.
2. Tap redo until everything is back. Open the Layers panel and look at which layer is open.
3. Lasso the same outline, tap "Shape tone", set Pattern Dots and Old tone Replace, and Fill. Tap undo three times and look after each tap. Tap redo three times.
4. Lasso an outline about half the page wide, set Lines, Density 60 %, so the band under the title bar says several hundred marks. Note the clock time, tap Fill, and note it again when the fill ends. Tap undo once.
5. Draw an outline that covers most of the page. Set Dots with a high density so the band under the title bar says over 2000 marks (the most is 3000). Note the clock times as in step 4, and tap undo once.
6. Draw a bent pipe, lasso it and fill it with Pattern Along. Tap undo once, then redo.
7. On a new outline set Pattern Dots, Shade White and Background Black, and Fill. Look closely at the dots. Tap undo once.
8. Draw an outline on Main Layer, lasso it, set Layer to "Main Layer" and Old tone to Replace, and Fill twice with different patterns. Read the band under the title bar each time before tapping Fill.
9. Fill two outlines that touch, both on "Tone". Then lasso one of them and Fill it again with Replace.
10. Fill an outline that touches the edge of the page. Tap undo once.
11. Draw a curved line, lasso it, tap "Edge tone" and Fill. Tap undo once, then redo.
12. Read the log lines for all steps, and copy every "fill:", "lasso:" and "sticker" line into the Evidence.
13. On a page that has no layer called "Tone" and room for one, draw one stroke on Main Layer. Draw a closed outline, lasso it, tap "Shape tone", leave Layer on "Tone" and tap Fill. Open the Layers panel and look at which layer holds the lines and which is open. Then tap undo by hand, one tap at a time, and write down what each tap does.

## Expect
Taps on undo: opening another layer is an undo step of its own. When the outline is on another layer than the tone, the first tap only takes back that change and nothing moves on the page. So each count below is one tap more in that case, for undo and for redo. It is as written when the outline is on the tone's layer.

1. The undo of the fill takes the whole fill away and leaves the hand stroke. Redo brings the fill back. After the fill is undone, further taps take the hand stroke away.
2. The open layer is the one that was open before the fill (Main Layer). The tone is on "Tone".
3. The first undo takes the dots away; the second brings back the lines of step 1. Redo goes the other way.
4. One undo takes all the lines away. The time between the clock readings is close to the estimate above Fill.
5. Recorded, not judged: whether the fill went in as one sticker or took the old way, and how long it took. If it went in as a sticker, one undo takes it all away.
6. The pipe's lines are bent as before, not straight pieces, and one undo takes them away. Recorded: whether the sticker took the polygons or the fill retried with straight pieces.
7. The white dots lie over the black, as with 1.0.0. One undo takes both away.
8. Before each fill the band under the title bar says "Your outline is on the tone layer. Replacing the tone can't be undone." Since build 1.0.32 it is bold, with a black triangle with "!" before it, above the line with what was found (TASK-0110). The outline stays after both fills, and the page closes by itself after each (TASK-0086). The first fill can be undone when there was no old tone. After the second fill undo is empty.
9. The tone of the other outline stays. Recorded, not judged: whether the second fill could be undone or took the old way. The log says why.
10. The tone reaches the page's edge in the right place, and one undo takes it away.
11. One undo takes the Edge tone fill away, and redo brings it back.
12. Every fill has a line saying whether it went in by sticker or the old way, and why.
13. The lines are on the new "Tone" layer and none are on Main Layer. Main Layer is the open one. What each undo tap does is recorded, not judged.

## What only the tablet can show
Each is recorded in the Evidence from the steps above and the log; none blocks the work.
- Whether `modifyLayers`, to open "Tone" and to go back, leaves the undo list alone (steps 1 to 3; `RedoUndoStack` lines).
- Whether `insertLayer`, the first time "Tone" is made, leaves the undo list alone (step 1).
- Whether the user's own lasso, still open when the fill starts, has to be closed before `insertSticker`, and whether closing it is an undo step of its own (step 1).
- Whether a sticker takes polygons, and keeps them as polygons (step 6).
- The largest sticker the tablet takes, and its time per mark against `insertElements` (steps 4 and 5).
- Whether the marks keep their order in the sticker, so the background stays under the marks (step 7), and keep their pen colours (step 7).
- Whether every mark keeps its tag `tf1|…` after the sticker, after undo and after redo (the next Replace's "replace:" line).
- What `getLassoElements` hands over: `userData`, `numInPage` (step 3, the "lasso:" line).
- How often a lasso round old tone catches something else in real drawing (steps 8 and 9).
- Whether a sticker's box may reach past the page's edge (step 10).

## Not this check
- Whether the tone looks right: [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]].
- The order of the calls and the fallback: the stand-in tests of [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]] and [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]] check them on the Mac.

## Evidence (fill after running)
- The look of the warning in step 8, 2026-12-28, build 1.0.32 (versionCode 51), Edwin's tablet. Asked to look for bold text behind a triangle with "!", above what was found, and gone with Old tone on Keep, Edwin: "the warning shows as described". No fill was asked for.
- "What only the tablet can show", answered 2026-12-28 from the walk of 2026-12-24 (build 1.0.27) and step 13 (1.0.29):
  - `modifyLayers`: opening "Tone" and going back does not leave undo alone. The switch of layer is an undo step of its own (step 1).
  - `insertLayer`: it left undo working, and the new empty layer stayed after the tone was undone (step 13).
  - The user's own lasso: the question does not arise. All 14 fills that went in as a sticker logged "closed the selection that was open: no, No lasso action has been performed", so no selection was open when a fill started. The other 2 of the 16 fills went by way of the note's file and have no such line.
  - Polygons in a sticker: the question does not arise any more. Tone is drawn as pen strokes since 1.0.7, and 18 strokes with 1,203 points kept their bends (step 6). A sticker of polygons was never seen on the tablet.
  - The largest sticker: 2,787 strokes went in, none was refused. The whole fill took 17.1 and 18.9 s, of which "insert" was 10.9 s, about 4 ms a stroke. `insertElements` took 66 ms a mark for straight lines on 2026-12-20.
  - Order and pen colours: the white dots lay over the black background (step 7, Edwin: "yes").
  - Tags: a Replace after undo and redo found all 182 marks of the fill by their tag (steps 1 to 3).
  - `getLassoElements` hands over `numInPage` and `userData` ([[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]], Notes).
  - How often the lasso catches something else: in the walk, one Replace held 36 nearby marks of Tone Fill's, which went back in the sticker, and two fills went by way of the note's file because the old tone lay among marks that were not Tone Fill's. The walk set those cases up on purpose, so it says nothing about how often they happen in ordinary drawing, except that tone shapes side by side put nearby tone in the lasso ([[TASK-0089-Replace-Looks-At-The-Old-Tone-First]], Notes).
  - The page's edge: the tone of an outline that touches the edge landed in the right place (step 10, Edwin: "yes").
- Steps 1 to 11, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Held, except that undo takes one tap more than Expect says when the outline is on another layer than the tone.**
  - Step 1 (walk 1): Edwin: "works but undo and redo need 2 steps, since there is also a layer switch in the undo and redo". So Expect 1, "the first undo takes the whole fill away", does not hold: the first tap takes back the switch of layer. This answers "whether `modifyLayers` leaves the undo list alone": it does not. 182 lines, 5.7 s.
  - Step 3 (walk 2): Edwin: "works as above and there is also an empty shape inbetween". After the new tone is undone the shape is empty; the next tap brings the old tone back. 1,006 dots over 182 lines, 9.2 s, "undo works".
  - Steps 4 and 5 (walk 12): 2,787 lines went in as one sticker, twice: 17.1 s on "Main Layer" and 18.9 s on a new "Tone", "undo works".
  - Step 6 (walk 6): "yes". 18 strokes with 1,203 points, so the bends were kept.
  - Step 7 (walk 5): "yes, 2 undos". 958 marks, 9.8 s.
  - Step 8 (walk 9): "yes". The first fill logged "undo works", the second "undo refused (old tone: it lies among marks that are not Tone Fill's own)", as Expect 8 has it.
  - Step 9 (walk 8): "yes". 156 new, 19 old removed, 36 nearby strokes put back, "undo works".
  - Step 10 (walk 7): "yes". 41 marks, 8.2 s.
  - Step 11 (walk 11): "yes". 2,141 marks, 12.2 s, "undo works".
  - Edwin on these undo steps, 2026-12-23: "Don't worry about the undo functionality, you are doing everything right there". They stay, and the README says how many taps it takes.
  - Found besides: a word on the tone's layer inside the shape empties undo and leaves the screen open ([[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]). With nothing on the tone's layer in the area the plugin read the whole page ([[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]]).
- Step 13, 2026-12-27, 10:21, build 1.0.29 (versionCode 48), A5 X2, with the recorded log. **Held.** The 126 lines are on the new layer "Tone" (`setLassoDate: noteLayer LAYER1`), and Main Layer was the open one afterwards. First undo tap: only the open layer changed, to "Tone". Second tap: the tone went, and the empty layer stayed. Two redo taps brought both back. Edwin, 2026-12-27: "drawing guides is okay, tone fill works, figure guides works as well."
- Beside the steps, 2026-12-28, 12:30 to 12:32, build 1.0.30 (versionCode 49), A5 X2, with the recorded log and a screenshot: a word by hand on "Tone" inside the shape, then Replace ([[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]], [[TASK-0104-The-Screen-Always-Closes-After-Fill]]). The first fill, 201 lines on a new layer, took 8.1 s, "undo works". The Replace, 1,557 dots over 201 lines, went by way of the note's file in 17.6 s, "undo refused". The word stayed, no old line is left, and the screen closed by itself after both.
