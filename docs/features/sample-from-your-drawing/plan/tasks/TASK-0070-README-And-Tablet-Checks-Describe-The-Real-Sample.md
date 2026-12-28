---
type: "[[task]]"
id: TASK-0070
title: "README and tablet checks describe the real sample"
status: done
phase:
owner: unassigned
created: 2026-12-20
updated: 2026-12-28
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: ["[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]"]
blocks: []
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]", "[[FEAT-0001-Tone-Fill-First-Version]]"]
tests: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# README and tablet checks describe the real sample

The README and three tablet checks still describe the made-up sample: a ball and a rectangle for Shape tone, a ball and a bent line for Edge tone. This task rewrites those lines to say the sample shows part of the user's own drawing at actual size, that a drag moves it and a double tap centres it, and that the made-up scene shows only while the area is read or when none was found.

Constraints: other plugins are named only in notes under `docs/`: never in the code, its comments, the README or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No new package. Only the main session builds, with `npm run build:plugin`.

## Definition of Done
- [x] README, the Sample paragraphs: line 58 (Edge tone) and line 70 (Shape tone) on 2026-12-20. Lines 88 and 93 mention what the sample shows for Along and for Hand; they stay true for the real sample, but check their wording ("the rectangle is filled with rectangles", line 88, names the made-up rectangle and must change).
- [x] [[TST-0004-Edge-Tone-On-Device]]: Expect 1 (the ball, the bent line and where the tone lies in them) and step 12 with its Expect (the light turned in turn, looking at the sample). Rewrite them to look at the user's own line in the sample.
- [x] [[TST-0005-Shadows-And-The-Light-On-Device]]: step 7 and Expect 7 ("the sample shades each shape in rings around its middle"). Rewrite them for the pipe as the sample shows it.
- [x] [[TST-0002-Tone-Fill-On-Device]]: search it for "sample" and rewrite each line that names the ball or the rectangle.
- [x] [[FEAT-0001-Tone-Fill-First-Version]]: if its description of the Sample row names the made-up scene, rewrite that sentence.
- [x] `rg -n -i "ball|rectangle|bent line" README.md docs/tests/acceptance` shows no line that still describes the sample as a made-up scene (lines about the user's own drawing, such as "draw a ball", may stay).
- [x] `bash tools/scripts/validate-docs.sh` passes.

## Notes
- The made-up scenes still exist as the stand-in. One sentence in each README paragraph says when they show.

## Outcome
Rewritten: the README's paragraphs for Edge tone and Shape tone and the Along bullet; [[TST-0004-Edge-Tone-On-Device]] Expect 1 and step 12; [[TST-0005-Shadows-And-The-Light-On-Device]] step 7 and Expect 7; [[TST-0002-Tone-Fill-On-Device]] Expect 19, 24, 51; and the Sample sentence of [[FEAT-0001-Tone-Fill-First-Version]]. The README's Hand bullet says "the sample shows it" and stays true. Beyond the note's list, the sentence about the footer on the sub-pages in TST-0002 Expect 35 and TST-0004 Expect 13 now says the line shows "This fill:" with the count once the work is done, because those pages now work out the whole fill. The grep for "ball|rectangle|bent line" still lists lines about the user's own drawings (ball to draw, ball filled), and the README's lines that name the made-up scene only as the stand-in.

## Close-out, 2026-12-28
[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] is the tablet check of the sample these texts describe, and is now linked. All boxes were already ticked.
