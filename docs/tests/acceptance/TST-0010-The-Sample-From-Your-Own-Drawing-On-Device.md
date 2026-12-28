---
type: "[[test]]"
id: TST-0010
title: "The sample from your own drawing on a Supernote"
status: active
owner: user:edwin
created: 2026-12-20
updated: 2026-12-28
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons, then the Sample row on the main screen and on the Tone, Shading and Shadow pages"
command: ""
last_verified: ""
covers: ["[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"]
issues: []
tasks: ["[[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]", "[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]", "[[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]"]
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
Shows on the tablet that the Sample row shows, in a square box, part of the user's own drawing at actual size with the tone the settings would draw; that the square box left of it, the overview, shows the whole area with a frame round that part; that a drag or a tap on either box moves the part shown, and a double tap on the sample centres it; and whether drawing it during a drag is cheap enough on e-ink. It checks [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]].

## Setup
The first build with [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] in it is in `MyStyle` and installed under Settings → Apps → Plugins. A note is open. On one page draw:
- a closed outline about a third of the page wide (larger than the sample box, which is about 4.5 cm a side), with a small mark of your own near one edge inside it, so you can find that edge in the sample;
- away from it, a small closed outline about 1 cm across (smaller than the sample box);
- an open curved line about half the page long.

The Supernote is on USB, so screenshots can be taken with `adb exec-out screencap -p > shot.png` and the device log read with `adb logcat -d`.

## Steps
1. Lasso the large outline and tap "Shape tone". Look at the Sample row while the screen opens, then once the band under the title bar says "Found …".
2. Open the Tone page. Pick Dots from Pattern, then Lines again, and look at the sample after each.
3. Go back. Drag on the sample toward the left, slowly, about the width of the sample, and lift. Take a screenshot.
4. Drag far past the edge of the outline in one direction and lift.
5. Drag back until your small mark shows in the sample. Open the Shading page and change the light twice.
6. Tap the sample twice quickly.
7. Drag up and down on the sample.
8. Close the screen. Lasso the small outline and tap "Shape tone".
9. Close the screen. Lasso the curved line and tap "Edge tone". Look at the sample once the band under the title bar says "Found …".
10. Open the Shadow page. Set the light to the opposite side and wait. Then drag along the line and lift.
11. Read `adb logcat -d | grep "sample:"` for the drags of steps 3 and 10.
12. Lasso the large outline again and tap "Shape tone". On the Tone page tap the preset "Loose pen", then press "+" at Density three times, waiting for the sample each time. Then read `adb logcat -d | grep "tap to result"`.
13. Go back to the main screen. Look at the two boxes of the Sample row and take a screenshot.
14. On the overview (the left box), tap near your small mark.
15. Drag on the overview, starting inside the frame, and lift.
16. Drag on the overview, starting well outside the frame, and lift.
17. Drag on the sample and watch the frame. Then tap the sample twice quickly.
18. Set Shade to Black and Pattern to Solid on the Tone page, and look at the frame. Set them back afterwards.
19. Scroll the rows under the Sample row, if "▼ More below" shows.
20. Close the screen. Lasso the small outline and tap "Shape tone". Then close it, lasso the curved line and tap "Edge tone". Look at the overview each time.
21. Read `adb logcat -d | grep "overview:"`.
22. Lasso the large outline again, tap "Shape tone" and tap the preset "Loose pen". Watch both boxes while they change, then read `adb logcat -d | grep -E "picture|tap to result"`.
23. With the same settings tap "Fill", and compare the tone on the page with the two boxes.
24. Lasso again. Open the Tone page, go back, and watch the two boxes. Set Shade to White with no background, then back.

## Expect
1. The Sample row holds its name and text, then two square boxes of the same size. Until the outline is found the right box shows the made-up ball and rectangle, without tone, and the left box is empty. Then the right box shows a piece of your own outline in black, at the size it has on the page, filled with the tone, and the left box shows the whole outline small. Nothing on the page jumps. The row's text says the left box is your whole area and the right one the framed part at actual size, and that you can drag in either.
2. The sample shows dots, then lines, in your outline. While each is worked out the sample keeps the previous tone; it never goes empty.
3. The piece of the drawing follows the finger: what lay to the left of the window comes into view. The sample is drawn again when you lift, and the page does not scroll. During the drag the sample was drawn again a few times at most, without leaving a smeared trail (note what you saw: this decides whether drawing during the drag stays on).
4. The sample stops at the edge of the outline: it does not show empty page beyond the outline's bounds.
5. The small mark stays in the sample after each change of the light; only the tone changes.
6. The sample goes back to the middle of the outline.
7. The page's rows do not scroll while the finger is on the sample.
8. The whole small outline shows, centred in the sample. A drag does not move it.
9. The sample shows the middle of your line in black with the tone beside it. Until it is there both boxes are empty, and no ball or bent line shows at any time.
10. After the light change the sample shows the previous tone for about 2 s, then the tone on the other side of the line. The drag moves along the line and stops at the ends of the line and band.
11. One line per drag, with where it ended and how many times the sample was drawn during it.
12. The sample follows each tap in about 2 seconds or less, where build 1.0.8 took 7 to 14. Write the times into the Evidence.
13. Both boxes are square and about 4.5 cm a side. The overview shows your whole outline and your small mark, centred, with a frame round the part the sample shows. The frame matches the sample.
14. The frame centres on the place tapped, or stops at the edge of the outline's bounds, and the sample shows that place, with your mark.
15. The frame goes with the finger. The sample is drawn again when you lift, and a few times at most while you move. The page does not scroll, and no smeared trail stays (note what you saw).
16. The frame first jumps under the finger, then follows it.
17. The frame follows the drag on the sample, the opposite way from your finger, as the picture follows the finger in the sample. After the double tap both are back at the start.
18. The frame can still be seen on the solid black.
19. The two boxes stay where they are while the rows scroll.
20. The small outline shows whole in the overview, not enlarged, with the frame round it and inside the box. For the curved line the overview shows all of it with the frame on its middle.
21. One line per tap or drag on the overview, such as "overview: at 412, 830, moved 2 times"; a tap says "moved 0 times".
22. Both boxes show the new tone within about 2 seconds, without a blank or a flash between the old and the new. The overview shows the tone too. The log has "screen: sample picture N ms (in Kotlin M ms)" and the same for "overview picture", "tap to result" comes right after the sample's line, and no line says "pictures unavailable". Write the times into the Evidence.
23. The tone on the page is the same as in the boxes.
24. The boxes do not stay empty after a page change (note whether they blink). With white tone both boxes have a dark grey ground.

## Not this check
- What each pattern, shading or light draws: [[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].
- That a tap on the sample closes an open drop-down list: [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]], step 4.
- Where the window starts, how far it moves and what is cut, and how the overview is scaled: the unit tests of [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]] and [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] in `__tests__/plan.test.ts`.

## Evidence (fill after running)
- A drag away and back on the large sample, 2026-12-28, 15:34 to 15:35, build 1.0.31 (versionCode 50), Edwin's tablet. **Held.** Edwin: "I have actually tried the sample feature again and it works perfectly". By the recorded log it was one touch of 11.5 s that moved the piece 23 times and lifted 17 and 41 page pixels from its start. The piece ended 16 and 42 from where it began, so where the finger lifted.
- A drag away and back, 2026-12-28, 15:33, build 1.0.31 (versionCode 50), Edwin's tablet, read from the recorded log. **Held on the overview, not tried on the sample.** One touch of 15 s moved the frame on the small picture 16 times and lifted within 16 page pixels of its start. Edwin: "the sample ended in the right place". The fix of [[TASK-0107-The-Findings-Of-The-Review-Of-The-Sample]] is for the same drag on the large sample.
- Drags, 2026-12-28, 15:27, build 1.0.31 (versionCode 50), Edwin's tablet, read from the recorded log. **Held in part.** One drag on the sample moved the piece by 355 and 361 page pixels, as far as the finger went. A second in the same direction stopped after 115 and 81. Two drags on the overview moved the frame. No drag on the sample went away and back before the finger lifted, so the fix of [[TASK-0107-The-Findings-Of-The-Review-Of-The-Sample]] has not been seen on the tablet.
- Step 23, 2026-12-28, build 1.0.29 (versionCode 48), Edwin's tablet, his fill of 10:38. Asked whether the tone on the page looked the same as in the two preview boxes, Edwin: "yes". The fill used the pattern Lines with the other settings at their start, not "Loose pen" as steps 22 and 23 set it. Step 1 is still not asked about.
- Steps 2 to 10, 12 to 20 and 24, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Held as far as walked.** Edwin on walk steps 3, 4, 7 and 11: "yes" to each.
  - Drags on the sample logged "moved 0 times" or "moved 1 time". Drags on the overview logged "moved 1 time" to "moved 7 times", and one long drag "moved 17 times" (13:39:07). Edwin saw no smeared trail.
  - Steps 12 and 22, the time of a tap: with crossed lines, Size Fine and Medium, on the large rectangle (14:01 to 14:03), "tap to result" took 557 to 1,486 ms, under the 2 s asked. Build 1.0.10 took 4,310 and 5,363 ms.
  - Not walked as written: steps 1 and 23 (the tone on the page beside the two boxes), which the walk did not ask about.
- Steps 12 and 22, 2026-12-23, 07:39 to 07:46, build 1.0.10 (versionCode 29), Edwin's tablet (1920 × 2560), read from the log: step 12 fails on time ("tap to result" 5,363 and 4,310 ms for the slow taps). The pictures load ("sample picture" 270 to 773 ms, "overview picture" 457 to 880 ms), and no line says "pictures unavailable". Whether the boxes blink and look like the page is Edwin's to say. [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] is the next step for the time.
