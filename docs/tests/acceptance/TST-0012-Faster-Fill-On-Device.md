---
type: "[[test]]"
id: TST-0012
title: "A faster Fill, on a Supernote"
status: active
owner: user:edwin
created: 2026-12-23
updated: 2026-12-28
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
scope: feature
level: acceptance
entrypoint: "Shape tone lasso button, then Fill"
command: ""
last_verified: ""
covers: ["[[FEAT-0014-Fill-Is-Much-Faster]]"]
issues: []
tasks: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]", "[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0008-Undo-A-Fill-On-Device]]", "[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
area: "Drawing the tone"
after: ["[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# A faster Fill, on a Supernote

## Purpose
Shows that a large fill with Replace is much faster than on build 1.0.10, that the tone looks the same, that handwriting stays, and that undo still works.

## Setup
The build of [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]] is installed. Work on a COPY of a note. On a page, draw a closed rectangle about half the page wide. Keep the Supernote on USB, so the log can be read after each fill. Have a watch at hand.

## Steps
1. Draw a small closed outline, lasso it, tap "Shape tone", set Pattern Lines, and Fill. Tap undo once, then redo.
2. Lasso the same outline, set Pattern Dots and Old tone to Replace, and Fill.
3. Lasso the rectangle and pick "Loose pen", Size Fine and a Density for which the band under the title bar says about 2,700 lines. Tap Fill, watch the bar, and note the seconds.
4. Write a word by hand on the layer "Tone", inside the rectangle and between its edges.
5. Lasso the rectangle, set Pattern Dots and a Density for about 2,000 dots, set Old tone to Replace, and Fill. Note the seconds.
6. Rub out the handwritten word, all of it. Lasso the rectangle, set Pattern Lines and Old tone to Replace, and Fill. Note the seconds the band under the title bar says and the seconds it takes.
7. Tap undo three times and look after each tap.
8. Rub the eraser through part of the tone. Lasso the rectangle and Fill with Old tone on Replace.
9. Close the note, open it again and look at the page.

## Expect
Taps on undo: when the outline is on another layer than the tone, the first tap only takes back the change of layer, for undo and for redo ([[TST-0008-Undo-A-Fill-On-Device]]).

1. The lines are there. Undo takes them away and redo brings them back, with one tap each, or two when the layers differ.
2. The lines are gone and the dots are there.
3. The bar keeps moving. The fill takes clearly less than the 29 s of build 1.0.10.
4. The word is on the page.
5. The word is still there and whole. The old lines are gone and the dots are there. Undo is empty after this fill, because the word was in the lasso and the fill went by way of the note's file. It may be slow for the same reason.
6. The fill takes about 20 s (35 s on build 1.0.10), and the band under the title bar was at most a quarter off.
7. One tap takes the new lines away and the next brings the dots back. When the layers differ, the tap before them only changes the open layer.
8. Recorded, not judged: pieces of partly erased tone may stay on the page, as on build 1.0.10.
9. Nothing looks different. Lines and dots are as dark, as wide and in the same places as with build 1.0.10.

## What the log has to show
- After step 2: the strokes of step 1 were found by their tag and removed, and nowhere in the log stands "treat as host identity".
- After steps 3, 5 and 6: the lines for making the strokes and writing the sticker, each with the time of the call and the time in Kotlin; and the line for reading the lasso, with its time.
- No line says that JavaScript took over.

## Not this check
- How pen strokes look in each pattern: [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]].
- Undo in all its cases and on other layers: [[TST-0008-Undo-A-Fill-On-Device]].
- How fast the preview answers: [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]].

## Evidence (fill after running)
- One fill and one Replace, 2026-12-28, 15:26 to 15:27, build 1.0.31 (versionCode 50), Edwin's tablet, read from the recorded log. It is the first build with the fixes of [[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]. **Held.** Both used a 1,664-point outline.
  - The fill: 201 lines on a new layer "Tone", 8.5 s from the tap on Fill, "undo works". Making the strokes took 0.5 s and the sticker 3.6 s.
  - The Replace: 201 of 201 old marks found by their tag and taken away, 1,557 dots drawn, 13.3 s, "undo works". Making the strokes took 2.8 s and the sticker 3.1 s.
  - All strokes were made through Kotlin. Edwin did not report on undo here; "undo works" is what the log says.
- Steps 1 to 9, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Held, except that step 6 ran on fewer lines than it asks for.** Edwin: "Replace is fast enough".
  - Steps 1 and 2: 182 lines in 5.7 s, then 1,006 dots over them in 9.2 s. "finds 182 of the 182 marks […] by their tag".
  - Step 3: 2,787 lines in 17.1 and 18.9 s, against 29 s for 2,713 on build 1.0.10.
  - Steps 4 and 5: the word stayed. 1,397 dots over 2,787 lines took 25.6 s by way of the note's file, and could not be undone ([[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]).
  - Steps 6 to 8: 128 lines over 1,156 dots took 9.8 s, "undo works", and Edwin answered "yes" to undo bringing the dots back. The step asks for a large fill. It was one fill, not two: the rubbing and the Replace after it fell together.
  - Step 9: "yes", nothing looked different after opening the note again.
