---
type: "[[test]]"
id: TST-0010
title: "The sample from your own drawing on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-20
updated: 2026-12-20
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons, then the Sample row on the main screen and on the Tone, Shading and Shadow pages"
command: ""
last_verified: ""
covers: ["[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"]
issues: []
tasks: ["[[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]", "[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]", "[[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
area: "The screen"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# The sample from your own drawing on a Supernote

## Purpose
Shows on the tablet that the Sample row shows part of the user's own drawing at actual size with the tone the settings would draw, that a drag moves it and a double tap centres it, and whether drawing it during a drag is cheap enough on e-ink. It checks [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]].

## Setup
The first build with [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]] and [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]] in it is in `MyStyle` and installed under Settings → Apps → Plugins. A note is open. On one page draw:
- a closed outline about a third of the page wide (larger than the sample box), with a small mark of your own near one edge inside it, so you can find that edge in the sample;
- away from it, a small closed outline about 1 cm across (smaller than the sample box);
- an open curved line about half the page long.

The Supernote is on USB, so screenshots can be taken with `adb exec-out screencap -p > shot.png` and the device log read with `adb logcat -d`.

## Steps
1. Lasso the large outline and tap "Shape tone". Look at the Sample row while the screen opens, then once the first line says "Found …".
2. Open the Tone page. Pick Dots from Pattern, then Lines again, and look at the sample after each.
3. Go back. Drag on the sample toward the left, slowly, about the width of the sample, and lift. Take a screenshot.
4. Drag far past the edge of the outline in one direction and lift.
5. Drag back until your small mark shows in the sample. Open the Shading page and change the light twice.
6. Tap the sample twice quickly.
7. Drag up and down on the sample.
8. Close the screen. Lasso the small outline and tap "Shape tone".
9. Close the screen. Lasso the curved line and tap "Edge tone". Look at the sample once the first line says "Found …".
10. Open the Shadow page. Set the light to the opposite side and wait. Then drag along the line and lift.
11. Read `adb logcat -d | grep "sample:"` for the drags of steps 3 and 10.
12. Lasso the large outline again and tap "Shape tone". On the Tone page tap the preset "Loose pen", then press "+" at Density three times, waiting for the sample each time. Then read `adb logcat -d | grep "tap to result"`.

## Expect
1. Until the outline is found the sample shows the made-up ball and rectangle, without tone. Then it shows a piece of your own outline in black, at the size it has on the page, filled with the tone, and the row's text says it is part of your area at actual size and can be dragged.
2. The sample shows dots, then lines, in your outline. While each is worked out the sample keeps the previous tone; it never goes empty.
3. The piece of the drawing follows the finger: what lay to the left of the window comes into view. The sample is drawn again when you lift, and the page does not scroll. During the drag the sample was drawn again a few times at most, without leaving a smeared trail (note what you saw: this decides whether drawing during the drag stays on).
4. The sample stops at the edge of the outline: it does not show empty page beyond the outline's bounds.
5. The small mark stays in the sample after each change of the light; only the tone changes.
6. The sample goes back to the middle of the outline.
7. The page's rows do not scroll while the finger is on the sample.
8. The whole small outline shows, centred in the sample. A drag does not move it.
9. The sample shows the middle of your line in black with the tone beside it. No ball or bent line shows.
10. After the light change the sample shows the previous tone for about 2 s, then the tone on the other side of the line. The drag moves along the line and stops at the ends of the line and band.
11. One line per drag, with where it ended and how many times the sample was drawn during it.
12. The sample follows each tap in about 2 seconds or less, where build 1.0.8 took 7 to 14. Write the times into the Evidence.

## Not this check
- What each pattern, shading or light draws: [[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].
- That a tap on the sample closes an open drop-down list: [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]], step 4.
- Where the window starts, how far it moves and what is cut: the unit tests of [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]] in `__tests__/plan.test.ts`.

## Evidence (fill after running)
- Not run yet.
