---
type: "[[test]]"
id: TST-0003
title: "Line styles on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-13
updated: 2026-12-17
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
scope: feature
level: acceptance
entrypoint: "Shape tone lasso button"
command: "npm test"
last_verified: ""
covers: ["[[FEAT-0002-Line-Styles]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
issues: []
tasks: ["[[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]", "[[TASK-0015-Layered-Pattern]]", "[[TASK-0016-Style-Row]]", "[[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]", "[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
area: "Shape tone"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Line styles on a Supernote

## Purpose
The line styles of [[FEAT-0002-Line-Styles]] draw on Edwin's Supernote as they do in the pictures made on the Mac: uneven lines that stay inside the outline, lines that break up toward the light, layered hatching, the Style row, and one fill of many areas.

Each task adjusts its own steps to what it built: steps 1 to 5 belong to [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]], 6 to 8 to [[TASK-0015-Layered-Pattern]], 9 and 10 to [[TASK-0016-Style-Row]], 11 to 13 to [[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]].

## Setup
The latest build is in `MyStyle` (`npm run install:device`) and installed under Settings → Apps → Plugins. A note is open. The Supernote is connected by USB, so the times can be read from its log. Draw a bent pipe and a ball, each about a third of the page wide.

## Steps
1. Lasso the pipe, tap "Shape tone", open the Tone page. Set Pattern Lines, Hand Even, and Fill.
   > Same as step 3 of TST-0002, and covered by the unit tests 'draws mark for mark what build 0.1.8 drew with Hand and "Toward the light" %s' and 'shows the settings of the Tone page as named values, Hand and "Toward the light" left out at their defaults'.
2. Lasso the pipe again. Set Hand Steady and Fill; then Hand Loose and Fill. Time the Loose fill.
   > Covered by the unit tests 'Steady moves and turns each line by an amount you can see; Loose draws a long line as more strokes than Steady, all straight' and 'counts Loose's strokes as the fill draws them, as polygons or as straight pieces'.
3. Lasso the pipe again and Fill with the same Loose settings once more.
   > Same as step 20 of TST-0002, and covered by the unit test 'gives the same marks for the same area and settings twice, also for an outline found again'.
4. Fill the ball with Lines at Angle 135°, Shading Form, the light to the top left, Reach All, "Toward the light" on Stops. Then again with Breaks up, and read the count on the screen before the fill.
   > Covered by the unit test '%s, Breaks up: the full lines of Stops, then dashes and dots toward the light'.
5. Fill the ball with Dots and Hand Loose. Fill the pipe with Along and Hand Loose. Then choose Solid and look at the Tone page; then Lines with Shading None.
   > Covered by the unit tests 'Steady and Loose move and size the dots a little', 'Loose splits the lines of Along into strokes; Steady keeps them whole', 'Solid ignores Hand and "Toward the light"', 'Breaks up changes nothing for dots', 'greys out Hand with Solid only' and 'greys out "Toward the light" without a fade, with Dots and with Solid'.
6. On the Tone page choose Pattern Layered, Angle 45°, Size Medium, no fade. Look at the sample at Density 30 %, 60 % and 90 %. Fill the pipe at each of the three, lassoing it again each time.
   > Covered by the unit tests 'is the sixth choice of the Pattern row, whose drop-down lists six patterns', 'names its angles and thresholds: the chosen angle, across it, then the two diagonals' and 'without a fade: the sets together cover about the density, each with the same distance between its lines'.
7. Fill the ball with Layered at 90 %, Shading Form, the light to the top left, Reach All, "Toward the light" on Stops.
   > Covered by the unit tests 'with a Straight fade: more directions at the dark end than at the light end, and each set keeps its spacing', 'with an Outline fade: the middle of a ball, light, has fewer directions than its walls' and 'Steady and Loose end the lines of a set each at its own tone, so the border of a set is ragged; Even ends them all at one place'.
8. Lasso the ball again. Set Hand Loose and "Toward the light" Breaks up, keep the rest of step 7, read the count on the screen, and Fill. Time the fill.
   > Covered by the unit tests 'Hand changes Layered as it changes Lines: Steady moves and turns the lines, Loose splits them into straight strokes', '"Toward the light" changes Layered as it changes Lines: Breaks up keeps the lines of Stops and adds dashes and dots' and 'no mark leaves the area, with any fade, hand and "Toward the light"'.
9. Lasso the pipe, tap "Shape tone" and open the Shading page: Shading Form, the light to the top left, Reach All. On the Tone page set Density 60 %, Size Coarse and Shade Dark grey. Then pick each preset in turn from its list (Plain, Clean lines, Etching, Loose pen) and watch the other rows and the sample. After Etching, change Pattern to Lines, then to Dots. Then set Hand to Loose by hand, then to Even.
   > Covered by the unit tests 'offers Plain, Clean lines, Etching and Loose pen, at the top of the Tone page', 'sets exactly Pattern, Hand, "Toward the light" and the chosen preset, and leaves every other setting as it was', 'keeps each preset chosen through every pattern change of Shape tone', 'clears the chosen preset when Hand is changed by hand' and 'names no artist in the code, its comments, the screen texts or the README'.
10. Tap Loose pen, go back to the main screen and Fill the pipe. Then lasso the ball, tap "Shape tone" and Fill without changing anything.
   > Covered by the unit test 'is remembered through the rows it set, so the next opening fills with them'.
11. Draw a figure of several closed areas: a head, a body, two arms, and a fold line inside the body. Lasso all of it and look at the Inner shapes row. Set Inner shapes to Each, Pattern Dots, Size Fine, Density 60 %, Shading Form with the light at Front, Fades toward Middle, Reach All, and Fill.
   > Covered by the unit tests 'is the third choice of the Inner shapes row, and the row says what it does', 'finds the two areas as two parts, and fills every level', 'draws no mark across the dividing line, where Fill does', 'lets the tone reach under the dividing line from both sides' and 'Outline toward Middle: each half has its own light middle line'.
12. Fill the same figure again with Shading Form, the light to the top left, Reach All; then with Pattern Along and Shading None. Then once more with Inner shapes Fill and Along, to compare.
   > Same as step 11, and covered by the unit tests 'Lit: each half is darkest at its own wall away from the one light' and 'Along runs its lines round each half by itself'.
13. Lasso a large drawing with many areas, set Each, Pattern Dots, Size Fine, Density 60 %, and read the cost line. Then set Size Coarse and read it again.
   > Covered by the unit test 'refuses a fill above MAX_MARKS with Each, as with Fill'.

## Expect
1. The fill looks exactly like a fill with build 0.1.8. The Tone page shows Hand and "Toward the light" between Size and Shade and fits the screen without scrolling; the Tone row on the main screen does not show them while they are Even and Stops.
2. Steady can be told from Even at a glance: the gaps between lines vary, the lines are not quite parallel, and some stop short of the wall; Steady has as many lines as Even. Loose lines are more uneven still, and broken into straight strokes about 50 to 120 px long with small gaps or overlaps. No stroke crosses the outline. The screen's count matches the log's `fill: made` count, and the time is close to the estimate. The sample on the Tone page showed the same unevenness before the fill. The Tone row on the main screen shows "Hand Loose".
3. Replace removes the first Loose fill, and the second draws the same marks as the first.
4. With Stops the lines end cleanly toward the top left. With Breaks up the same lines are there where the ball is dark, and toward the top left they turn into dashes, then dots, before they end. The count is larger than with Stops (on the Mac, about four to five times for a ball).
5. The dots are shifted a little off their grid and vary a little in size, and none leaves the ball. Along's lines are split into strokes with small gaps and stay inside the pipe. With Solid, Hand and "Toward the light" are greyed out; with Dots, and with Lines and no fade, only "Toward the light" is.
6. The Pattern row shows one box, and its list holds six choices, and the page still fits the screen without scrolling. 30 % has one direction of lines (45°), 60 % two (45° and 135°), 90 % four (also 0° and 90°). The sample shows the same directions as the fill. Within one direction the lines lie the same distance apart all over the pipe.
7. Toward the top left the ball loses whole directions of lines: four sets at the dark side, then three, two, one, and bare paper at the lightest edge. The lines of a set that remains do not move further apart toward the light. With Hand Even each set ends along a clean edge.
8. The layered lines are uneven and drawn as straight strokes, and every set turns into dashes and then dots where it ends. The lines of one set end at different places, so no set has a straight or smoothly curved border, yet the zones of one, two, three and four directions can still be told apart. No stroke crosses the outline. The count is about four to five times that of step 7 (on the Mac, 1064 against 225 for a ball 260 px across), and the time is close to the estimate.
9. Preset is the first row of the Tone page, under the Sample, as one box with the chosen preset and ▾; its list holds the four presets, a round tick on the chosen one. Its text says it is a preset and that one pick sets Pattern, Hand and Toward the light. Each preset sets Pattern, Hand and "Toward the light": Plain keeps the pattern and sets Even and Stops; Clean lines sets Lines, Steady, Breaks up; Etching Layered, Steady, Stops; Loose pen Along, Loose, Breaks up. Density stays 60 %, Size Coarse, Shade Dark grey and Shading Form with the light to the top left. The picked preset shows in the box, with a tick in the list, and the sample changes with each pick. After Etching, Etching stays in the box while Pattern changes to Lines and to Dots. After Hand Loose the box shows no preset and the list no tick, and after Hand Even it does not either: only a pick chooses a preset. The page fits the screen without scrolling, and "▼ More below" does not show. No button or text names an artist.
10. The pipe gets lines that follow its walls in loose strokes, breaking into dashes and dots toward the top left. The Tone row on the main screen shows Pattern Along, Hand Loose and "Toward the light" Breaks up. "Shape tone" on the ball opens with the same settings, and the ball is filled with them.
11. The Inner shapes row has three choices, Fill, Skip and Each, in one row, and its text names all three. The "Found ..." line says how many areas it found (four for the head, body and arms). Every area is filled, and each area is light along its own middle line. No tone crosses a line of the drawing. The fold line is a wall: the dots stop on both sides of it and are dark next to it, and a sliver of paper may show along it. Where two areas meet, the tone reaches under the line from both sides.
12. With Form every area is darkest at its walls away from the top left, the side of the fold away from the light too. With Along the lines run round each area by itself and round the fold, as in `docs/images/each-area.png`; with Fill they run from the body into the arms and the head. Each fill takes about as long as the estimate.
13. Above 3000 marks the screen refuses the fill and advises a coarser Size or a lower Density; with Coarse the count falls under the limit and Fill is on. Tell back both counts.

If anything bent looks wrong (doubled, thicker, closed where it should be open), or the log says "the device refused the polygons", `BENT_LINE_AS` in `src/plan.ts` goes to `'pieces'` in the next build, and the steps are run again.

## Not this check
The first version's checks (patterns, fades, Replace, the lasso menu, layers) are [[TST-0002-Tone-Fill-On-Device]]. The tone maths on the Mac is [[TST-0001-Unit-Tests]].

## Evidence (fill after running)
- 2026-12-17: no step of this note has been run by hand on the tablet, and since [[TASK-0046-Device-Checks-Cut-To-What-Only-The-Tablet-Shows]] each step is covered by a unit test instead. The independent review of [[FEAT-0002-Line-Styles]] (round 1, 2026-12-17) looked for Edwin's own words on Hand, Presets, Layered and Each and found these only, in his report after trying build 0.1.11 (2026-12-14, quoted in [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "What Edwin said", under Edge tone): "The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes." They show he tapped the presets and changed the pattern on the tablet, and that Plain worked as he expected. They say nothing about Hand, Layered, Each or lines that look uneven, so steps 2 to 8 and 11 to 13 have no sight of the tablet on record.
