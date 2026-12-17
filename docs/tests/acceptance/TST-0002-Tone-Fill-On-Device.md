---
type: "[[test]]"
id: TST-0002
title: "Tone fill on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-12
updated: 2026-12-17
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
scope: feature
level: acceptance
entrypoint: "Shape tone lasso button"
command: "npm test"
hand_steps: [1, 3, 10, 12, 13, 19, 20, 22, 26, 32, 35, 46, 47, 49, 50, 51, 52, 53]
last_verified: ""
covers: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
issues: []
tasks: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[TASK-0006-Tone-Page-And-Named-Values]]", "[[TASK-0007-Tidy-The-Main-Screen]]", "[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]", "[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
---

# Tone fill on a Supernote

## Purpose
The first build fills a lassoed outline with tone on Edwin's Supernote, and the run records the times and the device's behaviour that the Mac cannot show.

## Setup
The latest build is in `MyStyle` (`npm run install:device`) and installed under Settings → Apps → Plugins. A note is open on a page with layers. The Supernote is connected by USB, so the times can be read from its log.

## Steps
1. Draw a closed freehand outline about a third of the page wide. Select it with the lasso and open the lasso menu.
2. Tap "Shape tone". Read the first line of the screen.
   > Covered by the unit tests 'finds one area the size of a square drawn as four strokes' and 'names the areas found and their size'.
3. Leave every setting as it is and tap Fill. Time it, and watch the bar of squares.
4. Lasso the same outline again. Tap the Tone row, set Pattern to Crossed, go back with ‹, and Fill.
   > Same as step 3, and covered by the unit test 'crossed: two directions, about the same ink as lines at the same density'.
5. Again with Pattern Dots, Size Coarse, both on the Tone page. Look closely at the dots.
   > Same as step 3, and covered by the unit tests 'caps the dot size at 1.1 times the pitch at 100 %' and 'puts one dot at the centre of the bounds, and 0 and 90 degrees give the same grid'.
6. Again with Lines, Density 60 %, then 100 %.
   > Same as step 3, and covered by the unit test 'holds the density between 10 % and 100 %'.
7. Again with Lines at 0°: tap the Shading row, set Shading to Flat, the light to ↓ and Reach All, go back with ‹, and Fill. Then 45° with →; then Dots with ↑.
   > Same as step 3, and covered by the unit tests 'moves lines across the fade further apart toward the light side' and 'makes dots smaller toward the light side'.
8. Draw an outline with a gap of a few millimetres. Lasso it and tap "Shape tone". Then set Close gaps to Small, and to Large.
   > Covered by the unit tests 'reports a 6 px gap as open with Close gaps Off and fills it with Small', 'reports a 16 px gap as open with Small and fills it with Large', 'closes gaps of the sizes CLOSE_GAP_CELLS promises', 'says the outline has a gap, or that nothing was selected' and 'says what the line above Fill and the sub-pages' footer show: being worked out, worked out, changed since, nothing to fill'.
9. Draw a face with two closed eyes inside. Fill with Inner shapes on Fill, then on Skip.
   > Covered by the unit tests ''fill' tones both levels' and ''skip' leaves the shape inside empty'.
10. Draw an outline from straight lines (Smart Straight Line) and fill it.
11. Fill one outline twice with Old tone on Keep.
   > Covered by the unit test 'Keep: a second fill of the same outline leaves the first fill's marks and adds the new ones'.
12. Open the Layers panel: find the "Tone" layer, hide it, show it, and try to move it below the drawing.
13. Open the plugin list and the lasso menu and look at the icon.
14. Open the Shading page and look at it: the rows, the eight arrows and Front of the Light pad, and the rows that are greyed out for None, Flat and Form, with the light at an arrow and at Front. Go back and read the Shading row.
   > Covered by the unit tests 'fadeRowApplies: Shading always; under None nothing else; under Flat and Form all but "Fades toward", which needs Front', 'fadeSummary: gives the four examples of the note exactly' and 'shows the Light pad, named Light, on every choice of Shading'.
15. Fill with Lines at 45°, Flat, the light at ↘, Reach All. Then Dots, Flat, the light at ↗, Reach All.
   > Same as step 7, and covered by the unit tests 'moves 45° lines further apart toward the corner they fade to' and 'makes dots smaller toward the light side'.
16. Fill a round outline with Dots, Flat, the light at Front, Boundary Hard, Reach Half, Fades toward Middle.
   > Same as step 39, and covered by the unit tests 'Outline toward Middle: the chosen density at a wall, the "Fade to" density on the centre line' and 'Outline toward Middle, Reach Half, Soft: the tone lies in the outer half of each half-width'.
17. Fill a round outline with Dots, Flat, the light at Front, Boundary Soft, Reach All, Fades toward Edges; then Fades toward Middle; then Lines, Edges.
   > Same as step 39, and covered by the unit tests 'Outline toward Middle: the chosen density at a wall, the "Fade to" density on the centre line' and 'Outline toward Edges: the other way round'.
18. Fill with Dots, Density 60 %, Flat, the light at ↓, Reach All, Fade to 20 %.
   > Same as step 7, and covered by the unit test 'sizes each dot for the density between the two ends'.
19. Open the screen and look at the main screen without scrolling. Look at the Sample row and compare the sample with a fill on the page. Open the Tone page and change Pattern, Angle, Density, Size and Shade one at a time, watching the sample. Do the same on the Shading page. Open the Layer page. Go back with ‹ each time.
   > The device part returned to the hand list on 2026-12-17 after the FEAT-0005 review: no document records anyone looking at the samples on the tablet. The unit tests 'Samples that show what will be drawn (TASK-0027)' still cover the maths.
20. Draw an outline with Smart Straight Line on the Main Layer. Lasso it, open Shape tone, set Layer to "Main Layer" and Old tone to Replace, and Fill. Lasso the same outline again and Fill a second time with other settings.
21. Fill an outline with Solid, Black. Then lasso another outline and fill it with Solid, Light grey.
   > Same as step 3, and covered by the unit test 'leaves no paper between the lines: every row of the area is under the ink of a line'.
22. Fill an outline with Solid, Black; then fill the same outline on a layer above it with Solid, White.
23. Fill an outline with Lines, Dark grey; then on a layer above fill it with Dots, White.
   > Same as step 22.
24. On the Tone page choose Solid and look at the rows and the sample; then choose White and look at the sample and the four shade squares. Go back and look at the Tone, Shading and Layer rows.
   > Covered by the unit tests 'greys out Angle, Density, Size, Hand and "Toward the light" with Solid, and nothing else with Lines and Crossed', 'greys out the Shading row with Solid, which says why' and 'draws white tone on dark grey, because white on white shows nothing, and every other shade on white'.
25. Install this build over build 0.1.11 or older, which had "Repeat tone". Lasso an outline and open the lasso menu, the "⋯" list too.
   > Retired: Repeat tone was removed (TASK-0026).
26. Restart the Supernote. Lasso an outline and open the lasso menu. Tap "Shape tone", close it with ✕, then tap "Edge tone".
27. Read the device log for the line that starts "TFTIME unregister button 101 (Repeat tone):".
   > Retired: Repeat tone was removed (TASK-0026).
28. Draw an outline on the Main Layer. Lasso it, open Shape tone, leave Layer on "Tone" and Old tone on Replace, and Fill. Lasso the outline again and Fill with other settings. Repeat on an outline whose "Tone" layer holds tone drawn by build 0.1.4, if a note still has one.
   > Same as step 20.
29. Draw a bent pipe. Fill it with Dots, Shading Form, the light at Front (the middle of the Light pad), Fades toward Middle, Fade to 0 %, Reach All.
   > Covered by the unit test 'hands Form to the maths as the lit fade with an arrow, as the outline fade with Front, each with its profile'.
30. Fill the same pipe with Shading Form, the light to the top left, Reach All.
   > Covered by the unit test 'Lit from the top left: darkest at the walls away from the light, in a bend too'.
31. Do steps 29 and 30 on a ball, and on a pipe that joins a wider part. Open the Shading page and change the shading a few times.
   > Same as steps 29 and 30.
32. Draw a bent pipe and fill it with Pattern Along and no fade. Time the fill.
33. Fill it again with Shading Form, the light to the top left, Reach All.
   > Same as step 32, and covered by the unit test 'with Lit draws no line at the wall that faces the light, and lines along the wall away from it'.
34. Use "Old tone: Replace" on the filled pipe with another pattern.
   > Covered by the unit test 'removes the Along pattern's tagged polygons when all their points are in or near the area'.
35. Draw a closed outline about a third of the page wide and lasso it. Tap "Shape tone". On the Tone page tap through every choice of every row, one at a time; do the same on the Shading page. Go back to the main screen after each page and watch the line above Fill. Tap Close gaps Small and Off. Close the screen with ✕, open it again with "Shape tone", then run `adb logcat -d -s ReactNativeJS | grep TFTIME` on the Mac.
   > The device part returned to the hand list on 2026-12-17 after the FEAT-0005 review: no document records a tap read on the tablet or the load, open and screen TFTIME lines. The unit tests 'A tap answers at once (TASK-0028)' and 'writes the load, open and tap lines for the device log' still cover the rules.

36. After installing this build, lasso an outline and open the lasso menu, and the "⋯" list if the menu is full.
   > Same as step 13.
37. Lasso an outline, tap "Shape tone" and open the Shading page with Shading on None. Look at the bottom of the page. Then tap Flat, and Form.
   > Covered by the unit test 'The Shading page (TASK-0031)'.
38. Draw a rectangle about a third of the page wide. Fill it with Dots, Shading Flat, the light at ↖, Reach Half, Boundary Soft, Core Off. Fill it again with Boundary Hard; then once more with Boundary Hard and Core On.
   > Covered by the unit tests 'Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it' and 'Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core'.
39. Draw a ball. Fill it with Dots, Shading Flat, the light at Front, Fades toward Middle, Reach Half, Boundary Soft; then with Boundary Hard.
   > Covered by the unit tests 'Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it', 'profileShare gives the four cases, with the worked values of step 4 (r = 0.5)' and 'Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core'.
40. Do steps 38 and 39 again with Shading Form, on the same rectangle and the same ball.
   > Same as steps 38 and 39, and covered by the unit test 'draws Form with Reach All, Soft and no Core mark for mark as the old Lit and Outline fades'.
41. Set Shading Flat, the light at ↖, and every other row of the Shading page at its starting value. Go back and read the Shading row on the main screen.
   > Covered by the unit test 'fadeSummary: gives the four examples of the note exactly'.
42. Draw an outline about half the page wide, lasso it, tap "Shape tone" and set Lines, Density 60 %, so the line above Fill says several hundred lines (over 200). Note the clock time, tap Fill, and put the pen and your hands away from the tablet. Read the screen once without touching it. After about five minutes touch the screen with a finger. When the fill has ended, read the screen and note the clock time again. Then, with the USB cable plugged in, run `adb logcat -d -s ReactNativeJS | grep TFTIME` and `adb logcat -d -b kernel | grep -i -E "Disabling non-boot CPUs|wacom"` on the Mac.
   > Same as step 46.
43. Lasso an outline about a quarter of the page wide, tap "Shape tone" and open the Tone page. Scroll to its bottom and look at the Background row. Set Pattern Dots, Shade White and Background Black, go back, read the Tone row and the line above Fill, and tap Fill. Then set Pattern Lines, Shade Black and Background Light grey, keep Old tone on Replace, and tap Fill again. Read the TFTIME lines as in step 42.
   > Covered by the unit tests 'is a row of Shape tone's Tone page under Shade, None, White, Light grey, Dark grey or Black, starting on None', 'sends the background's marks first and the pattern's after, each in its colour, across both insert calls' and 'counts the background in the cost line, the time and the limit, and names it apart'.
44. On the Tone page set Background to the same colour as Shade and read the row's text. Then set Pattern Solid.
   > Covered by the unit tests 'keeps its texts within 85 characters, and says when the marks have the colour of the background' and 'greys the row with Solid and draws nothing extra then; every other pattern takes a background'.
45. Set Pattern Dots, Shade White, Background Black, Shading Form with the light at ↖, and Fill with Replace.
   > Same as step 43.
46. Unplug the USB cable: while the log is read over USB the tablet does not sleep at all. Draw an outline about half the page wide, lasso it, tap "Shape tone" and set Lines, Density 60 %, so the line above Fill says several hundred lines. Note the clock time, tap Fill, and put the pen and your hands away from the tablet. Do not touch the tablet until the fill has ended, or for ten minutes if it has not. Read the screen once during the fill without touching it, and note the clock time when the fill ends. Then plug the cable in and run on the Mac: `adb logcat -d -s ReactNativeJS | grep TFTIME`, `adb logcat -d -b kernel | grep -i -E "Disabling non-boot CPUs|wacom"` and `adb shell dumpsys power | grep -i vibrator`.
47. Open the tablet's Settings and the Battery page. Find the switch "No Load Shutdown" and read its text.
48. With "No Load Shutdown" switched off (step 47) and the USB cable out, draw an outline about half the page wide, lasso it, tap "Shape tone" and set Lines, Density 60 %, so the line above Fill says several hundred lines. Note the clock time, tap Fill, and leave the tablet alone until the fill has ended. Note the clock time again. Plug the cable in and run `adb logcat -d -s ReactNativeJS | grep TFTIME` on the Mac. Then switch "No Load Shutdown" on again if you want it on.
   > Same as step 46.
49. Draw a curved line about a quarter of the page long, not closed. Lasso it, tap "Edge tone" and open the Tone page. Look at the Background row under Shade. Set Pattern Dots, Shade White and Background Dark grey, with the light at ↖ and Shadow Form. Go back, read the Tone row and the line above Fill, and tap Fill. Then set Shade Black and Background Light grey, keep Old tone on Replace, and tap Fill again. Read the TFTIME lines as in step 42.
50. On Edge tone's Tone page set Strokes on and Background Black, and look at the sample. Then set Pattern Solid with Strokes off, and look at the Background row. Last, with Pattern Dots and Background Black, draw a level straight line, lasso it, tap "Edge tone", set the light at → with Shadow Form, and read the line above Fill.
51. Draw a closed round outline about a quarter of the page wide, lasso it and tap "Shape tone". Open the Tone page, set Pattern Dots, Shade Black and Background None, and look at the rows under Shade. Go back, open the Shading page, set Flat with the light at ↖, and look at the "Background covers" row at the bottom of the page. Go to the Tone page and set Background Light grey. Back on the Shading page, set "Background covers" to "Shade only" and look at the sample. Go back, read the Shading row, the Tone row and the line above Fill, and tap Fill. Look closely at the edge of the grey.
52. Keep Old tone on Replace. On the Shading page set "Background covers" to "Whole shape", go back, read the Shading row and the line above Fill, and tap Fill. Then set "Background covers" to "Shade only" again, set Shading None, and read the "Background covers" row. Last, open Edge tone on any lasso and look at its Tone page and its Shadow page.
53. On Shape tone's Shading page, with Shading Flat, scroll the list down with one short flick and let it stop. Then drag it slowly to its end and lift the finger. Do the same on the Tone page. Plug the cable in and run `adb logcat -d -s ReactNativeJS | grep "TFTIME list"` on the Mac.

## Expect
1. The lasso menu shows "Shape tone" and "Edge tone", each with its own picture, and no "Repeat tone".
2. The screen says "Found 1 closed area" with a size close to the outline's.
3. The inside is filled with 45° lines; no line leaves the outline; the screen closed by itself. The time is close to the screen's estimate. The bar of squares shows from the first step to the last and only moves forward.
4. Only crossed lines are in the outline: the first fill is gone.
5. The dots are round, evenly spaced and of one size.
6. 60 % is clearly darker than 30 %; 100 % is solid.
7. The Shading row opens the Shading page. Each fill gets lighter toward the side the light comes from and ends in white.
8. With a gap, the screen says the outline has a gap and Fill is off. With Close gaps the area is found and the tone does not leak.
9. Fill tones the eyes too; Skip leaves them white.
10. The straight-line outline is filled like the freehand one.
11. Both fills are on the page together.
12. The tone is on the "Tone" layer only; hiding it hides all tone.
13. The plugin list shows the plugin's icon, a hatched shape. In the lasso menu, "Shape tone" shows a circle hatched with slanted lines, and "Edge tone" a bent line with short strokes inside its bend. Both can be told apart at the menu's size.
14. All eight arrows show as arrows, with "Front" in the middle. With None only Shading can be tapped; Flat and Form add Light, Fade to, Boundary, Reach and Core; "Fades toward" can be tapped only with the light at Front. The Shading row on the main screen shows the shading as named values, for example Shading "Flat", Light "↖ Top left", Fade to "0 %", Reach "Half".
15. The lines move apart toward the bottom right corner; the dots get smaller toward the top right corner. Both end in white at that corner.
16. The middle of the outline is a round patch of paper, and around it the outer half is one even dark tone that stops at a clean ring.
17. With Edges the tone is darkest in the middle and white at the outline; with Middle it is the other way round. The lines are cut off in rings.
18. The dots get smaller toward the bottom and are still there at the bottom edge.
19. The main screen shows the "Found" line, the Sample row, all six rows and the Fill button without scrolling; there is no Cancel button. The sample is as wide as the buttons of the other rows. It shows a ball and a flat rectangle, each outlined in black and filled with the lines or dots at the size and distance the fill draws them, in the chosen shade, with the fade; it changes within a second of a tap. A small sun shows only with Flat or Form, on the side the light comes from, or in the middle for Front. The Tone and Shading rows have a "Change ›" button with their settings as named values under it, on one line. The Tone, Shading and Layer pages have ‹ and no ✕, and no Fill or Cancel button; the Tone and Shading pages have the Sample row and, under their rows, a line that starts with "This fill:". ‹ goes back to the main screen with the changes kept.
20. The outline stays after both fills. The second fill reports as removed the number of marks the first fill drew, and the log's `replace:` line shows them as tagged. If it shows 0 tagged, `userData` is not kept, and RISK-0002 records that.
21. Solid Black is an even black area with no paper showing between lines, and no gap at the outline. Solid Light grey is an even light grey.
22. The area turns white, and the outline keeps its full width.
23. White dots are cut into the grey.
24. With Solid, Angle, Density and Size are greyed out and cannot be tapped; the Pattern row shows five buttons in two rows of three, Lines, Crossed, Dots, Solid and Along, none cut off. With Along only Angle is greyed out, and the sample's rectangle shows rectangles one inside the other. The Shade row shows four squares, the white one with a border. With White the sample shows white marks on a grey ground. On the main screen the Tone row shows only Pattern and Shade; the Shading row is greyed out, does not open, and reads "A solid tone has no shading."; with White the Layer row says to keep the layer above the drawing it covers.
25. The lasso menu has two items of this plugin, "Shape tone" and "Edge tone"; "Repeat tone" is in neither the menu nor the "⋯" list.
26. After the restart the menu still has the same two items and no "Repeat tone". "Shape tone" opens the screen titled "Shape tone", and "Edge tone" the screen titled "Edge tone".
27. The line is there, once for each start of the plugin's code, and ends in "true", "false" or "failed, ..." followed by a reason. Tell back how it ends. If "Repeat tone" was still in the menu in step 25 or 26, tell that back too.
28. Only the second tone is left, and the log's `replace:` line says "rule all". Tone drawn by build 0.1.4 on the "Tone" layer is removed too. In step 20, with the tone on the outline's own layer, the line says "rule tagged".
29. The dots are large at both walls and small or absent on the middle line, round every bend.
30. The dots are large at the walls away from the top left and absent at the walls facing it.
31. The ball looks round; the thin and the wide part each fade over their own width. The Shading row shows three buttons in one row, None, Flat and Form, none cut off. With the light at an arrow the "Fades toward" row is greyed out; with the light at Front it is not. The screen stays quick when a setting changes.
32. Lines run along both walls round every bend, evenly spaced, each drawn once and not thicker than a straight tone line of the same width. The fill takes seconds, not half a minute. The log's `fill: made` and `fill: inserted` lines give the time per polygon; tell back the times.
33. Lines run only at the walls away from the top left; their ends are clean.
34. The bent lines are gone and the outline is kept. If a polygon looks wrong (doubled, thicker, closed where it should be open, smoothed), or the log says "the device refused the polygons", `BENT_LINE_AS` in `src/plan.ts` goes to `'pieces'` in the next build.
35. Each tapped choice turns black at once, before anything else on the screen changes; the sample follows a moment later. On the main screen the line above Fill reads "Working out the tone…" and Fill is greyed out, and then the line shows the count and the time and Fill is on. On the Tone and Shading pages the line under the rows reads "The size of this fill is worked out when you go back to the main screen." after a change. The log holds, each line starting "TFTIME": one "load: plugin code loaded, id &lt;id&gt;" line for each time the plugin's code is loaded; one "open: Shape tone, code id &lt;id&gt;, loaded &lt;n&gt; s ago, settings ..." line for each opening, with every setting after "settings"; "screen: &lt;step&gt; &lt;ms&gt; ms" lines for the steps worked out (area or band, band's share, marks, element count, sample); and "screen: tap to result &lt;ms&gt; ms, &lt;n&gt; taps" lines. If the code id differs between the two openings, the Supernote loaded the code again in between; tell that back. Write the times of the screen lines, the tap-to-result times, and both code ids into the Evidence.

36. The menu has two items of this plugin, "Shape tone" and "Edge tone", each with its own picture. If the first item still says "Tone fill", the Supernote keeps the name it knew for button id 100: write that down on [[RISK-0002-Device-Calls-Not-Yet-Run]], under "What the device has shown".
37. The page shows the Sample, then Shading, Light, Fades toward, Fade to, Boundary, Reach and Core, and the line under them, without "▼ More below". With None every row but Shading is greyed out and cannot be tapped. "Front" fits inside its cell of the Light pad. With Flat and Form the rows of step 14 can be tapped, and the sample shows a small sun.
38. With Soft the dots are largest at the bottom-right corner and shrink to nothing about halfway across the rectangle, along a diagonal from bottom left to top right; the top-left half is paper. With Hard the bottom-right half is one even tone that stops at a clean straight diagonal line. With Core On the tone is darkest just inside that line and half as dark behind it, toward the bottom right.
39. With Soft the ball is dark at its outline and fades to paper about halfway to its middle; the middle is paper. With Hard the outer half is one even ring of tone with a clean round inner edge.
40. On the rectangle, Form puts the tone in a band along the bottom and right walls, the walls away from the light, where Flat shaded the whole bottom-right half across. On the ball, Form with Front looks much like Flat with Front.
41. The Shading row reads Shading "Flat", Light "↖ Top left", Fade to "0 %", Reach "Half", with no Boundary and no Core, on one line.
42. With a build that holds the tablet awake (step 46), the tablet may not sleep at all; then this step checks only the two insert call lines, and the line under the bar shows only if the hold failed. While the fill runs, the line under the bar of squares reads "The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet's Settings, under Battery." The bar stands still while the tablet sleeps and does not jump forward when the touch wakes it. After the fill the screen stays open with "Drew &lt;n&gt; lines on the layer "&lt;layer&gt;". The tablet slept for &lt;time&gt; of the &lt;time&gt;.", and the second time is close to the time between the two clock readings. The TFTIME lines hold one "sleep: &lt;n&gt; s asleep during &lt;step&gt;" line for each sleep, two "fill: insert call 1 of 2" and "fill: insert call 2 of 2" lines with the time per element, and a last "fill: ..." line that ends in "asleep &lt;n&gt; ms" (before ", reload failed" or an error, if any). The time asleep on the screen matches the sum of the sleep lines, and the sleeps fall where the kernel log shows "Disabling non-boot CPUs". Write into the Evidence the two clock times, the screen's result line, every sleep line, both insert call lines and the last fill line. Compare the time per element of call 1 with call 2: if call 1's is much higher, a call costs time of its own.
43. The Tone page shows "▼ More below" until it is scrolled; Background sits under Shade, starting on None. Its squares are None (a white square with the word), White, Light grey, Dark grey and Black, none cut off. The sample shows the dots over the black. The main screen's Tone row ends with Background "Black", and the line above Fill reads like "412 marks, 96 of them the background, about 43 seconds". The first fill draws white dots on an even black area that reaches the outline with no paper showing between them, and the message says "Drew <n> marks". The second fill removes both, the black and the white dots, and draws black lines on an even light grey. The TFTIME lines hold "fill: groups <n> in pen colour 0, then <n> in pen colour 254" for the first fill and "... in pen colour 201, then ... in pen colour 0" for the second.
44. The row reads "The marks are the colour of the background, so they will not show. Change one." and Fill stays on. With Solid the Background row is greyed out and cannot be tapped, and the line above Fill gives the count without "of them the background".
45. The black covers the whole area evenly. Only the white dots fade: they are large at the walls away from the top left and absent toward it.
46. During the fill there is no line under the bar of squares. The fill ends without a touch, the screen closes by itself, and the time between the two clock readings is close to the estimate above Fill. The TFTIME lines hold "awake: asked the vibration service to hold the tablet awake for <n> s" before the first "fill:" line, again every so often if the fill took longer than <n> − 30 s, and "awake: released" just before the last "fill: ..." line. There is no "sleep:" line, and the last "fill: ..." line ends in "asleep 0 ms". The kernel log has no "Disabling non-boot CPUs" between the two clock times. The power service shows the vibration service's wake lock ("*vibrator*") taken at the start of the fill and given back at its end. If the log says "awake: asking failed", or has a "sleep:" line after "awake: asked", the hold does not work on this tablet: the line under the bar of step 42 shows from the first sleep on, in this fill and every later one until the plugin is loaded again, and the screen stays open with "The tablet slept for ...". Write into the Evidence the two clock times, every "awake:" and "sleep:" line, the last "fill:" line and the "*vibrator*" lines of the power service.
47. The Battery page has a switch "No Load Shutdown", and its text says the tablet goes into the "No load shutdown" state after 20 seconds with no activity. If the switch is elsewhere, or named otherwise, the texts in `SLEEP_NOTICE` and `SWITCH_OFF_SENTENCE` in `src/plan.ts` and the README must change: write where it is into the Evidence.
48. The fill ends without a touch, and the screen closes by itself; the line after the fill names no sleep. The TFTIME lines have no "sleep:" line, and the last "fill: ..." line ends in "asleep 0 ms". Write the two clock times and the last "fill:" line into the Evidence.
49. Edge tone's Tone page has the Background row under Shade, starting on None, with the same five squares as Shape tone's. The sample draws white dots over a dark grey band. The main screen's Tone row ends with Background "Dark grey", and the line above Fill reads like "412 marks, 96 of them the background, about 43 seconds". The first fill draws an even dark grey band along the line, as wide as the band, and white dots over it that fade toward the light, with no paper between the dots and the line's ink. Where the dots have faded out, the grey goes on to the band's edge. The second fill removes the grey and the white dots and draws black dots on light grey. The TFTIME lines hold "fill: groups <n> in pen colour 157, then <n> in pen colour 254" for the first fill and "... in pen colour 201, then ... in pen colour 0" for the second. Write both "fill: groups" lines into the Evidence.
50. With Strokes the sample draws the strokes over a black band, and the row stays on. With Solid and Strokes off the Background row is greyed out and cannot be tapped. With the light along the level line the line above Fill reads "No tone lands beside these lines with this light. Turn the light, or set it to Front." and Fill is off: no background is drawn where there is no band.
51. The Tone page ends with Background; it has no "Covers" row. The Shading page's last row, under Core, is "Background covers", with the words "Whole shape" and "Shade only", starting on Whole shape. With Background None it is greyed out, cannot be tapped, and reads "Needs a Background colour. Choose one on the Tone page." With Light grey it can be tapped and reads "Whole shape: a base colour everywhere. Shade only: just under the shaded part." With Shade only the Shading page's sample shows grey only on the shaded side of its ball. The main screen's Shading row ends with "Background covers" over "Shade only". The Tone row ends with Background "Light grey", with nothing after the colour. The fill draws light grey only on the lower right of the shape, where the dots are, and the upper left keeps the paper. The grey ends in a clean, straight edge across the shape, with no steps bigger than its lines (3 px apart). Every dot lies on the grey.
52. With Whole shape the Shading row no longer names "Background covers", the line above Fill counts more marks "of them the background" than with Shade only, and the fill replaces the half grey with grey over the whole shape. With Shading None the "Background covers" row is greyed out like the rows above it, and still reads "Whole shape: a base colour everywhere. Shade only: just under the shaded part." Edge tone's Tone page and Shadow page have no "Background covers" row.
53. Each list scrolls until its last row is wholly in view, "Background covers" on the Shading page and Background on the Tone page, with a strip of empty room under it, and "▼ More below" is gone at the end. While part of a row lies below the bottom edge of the list, "▼ More below" shows, and it never hides part of the last row once the list has stopped at its end. The log has one "TFTIME list: content …, window …, at …, more below …" line for each drag and each glide that ended, and at the end of a list the line ends in "more below no". Write the last such line of each page into the Evidence.

## Not this check
Tone in PDFs and documents is not in this version.

## Evidence (fill after running)
- Step 46, 2026-12-14, build 0.1.15, cable out, "No Load Shutdown" on, three fills read by the coordinator over USB: the vibration service's wake lock was held for each fill (117, 105 and 84 s); the kernel suspended only between the fills and 20 s after the last; the last fill drew 1,097 lines in 83.7 s, its last "fill:" line ends in "asleep 0 ms" (67.6 ms a line; the probe call of 50 lines 108.2 ms a line, the second call of 1,047 lines 65.6 ms a line). Edwin: "Btw. the fix seems to work." The two clock times and the verbatim "awake:" lines are not copied here. Step 46 is met; steps 47 and 48 and the rest of the test are not settled.
- Step 51 (the fill and its look only), 2026-12-14 at 22:28, build 0.1.17, read by the coordinator from adb logcat and a screenshot: a Shape tone fill with "covers=shade shading=flat light=upLeft background=201 pattern=dots density=30" drew 366 of 366 marks on the layer "Tone" and removed 923 old marks (Replace); inserting took 28887 ms, the whole fill 40911 ms, "asleep 0 ms". The screen before the fill read "This fill: 366 marks, 121 of them the background, about 40 seconds". The page afterwards shows grey only under the shaded parts of the shape, with white dots on it. This covers the fill and its look only. In build 0.1.18 the row moved to the Shading page and was renamed "Background covers", and its place, its texts and the main screen's summary are untried; so are steps 52 and 53.
- Step 49, 2026-12-15, build 1.0.0 (versionCode 19), Edwin: "Step 49 works correctly." Read by the coordinator from adb logcat: the first fill (Dots, Shade White, Background Dark grey, light top left, Form) wrote "TFTIME fill: groups 766 in pen colour 157, then 1163 in pen colour 254" and "fill: 1929 of 1929 marks on "Tone" (new layer), 0 old marks removed, make 4164 ms, insert 121648 ms, total 126789 ms, asleep 0 ms". It was drawn on a line spanning most of the page (1134 × 1949 px), not a quarter of it, so the band took 30 to 59 s on the screen first ([[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]). The second fill's "fill: groups" line (Shade Black on Light grey) was not in the log at 21:52; Edwin's word covers it.
- Step 50, 2026-12-15, build 1.0.0 (versionCode 19), Edwin: "Step 50 is correct". Strokes over a black band, the Background row greyed out for Solid, and the message with Fill off for a level line lit from the side, all as expected.
- Step 51, 2026-12-15, build 1.0.0 (versionCode 19), Edwin: "That is all correct but I had selected Fine earlier and it told me there were too many marks, I had to go to a coarser size." With Size Fine the dots and their background came to more than 3000 marks, so the fill was refused (`MAX_MARKS`, [[RISK-0001-A-Fill-May-Take-Too-Long]]), as designed; with a coarser size the fill at 22:03 made 1912 marks. The screens, texts, sample and the look of the fill matched.
- Step 52, 2026-12-15, build 1.0.0 (versionCode 19), Edwin: "Step 52 is correct". Whole shape, the greyed-out row with Shading None, and no "Background covers" row on Edge tone's pages, as expected.
- Step 53, 2026-12-15, build 1.0.0 (versionCode 19), Edwin: "There is no scroll on the pages anymore. So, Step 53 is also reviewed." Since "Background covers" moved to the Shading page, the Shading page (Shading Flat) and the Tone page both fit on the screen, so neither list scrolls and no "TFTIME list" line was logged; a screenshot at 22:15 shows the main screen whole with room to spare. Met as Edwin reviewed it; the scrolling code itself was not exercised on the tablet.
