---
type: "[[test]]"
id: TST-0004
title: "Edge tone on a Supernote"
status: active
owner: user:edwin
created: 2026-12-13
updated: 2026-12-23
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
scope: feature
level: acceptance
entrypoint: "Edge tone lasso button"
command: "npm test"
hand_steps: [7]
last_verified: ""
covers: ["[[FEAT-0003-Edge-Tone]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
issues: []
tasks: ["[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]", "[[TASK-0020-Strokes-Pattern]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
area: "Edge tone"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Edge tone on a Supernote

## Purpose
Edge tone of [[FEAT-0003-Edge-Tone]] draws on Edwin's Supernote as it does in the pictures made on the Mac: tone beside lassoed lines on the side the arrow points to, fading to paper within the chosen width, and inside a closed outline only.

Steps 2 to 5 and 7 check [[TASK-0019-Edge-Tone-Band-And-Its-Fade]], step 6 checks [[TASK-0020-Strokes-Pattern]], step 12 checks the sample of [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]], step 13 checks the quick taps and the timing lines of [[TASK-0028-A-Tap-Answers-At-Once]], and every step checks the screen of [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]. The steps match the screen as that task built it.

## Setup
The latest build is in `MyStyle` (`npm run install:device`) and installed under Settings → Apps → Plugins. A note is open. The Supernote is connected by USB, so the times can be read from its log. On one page draw:
- an S-shaped open line about a third of the page high;
- a cloud of six or more bumps, closed, about a third of the page wide, with three arcs inside it as in `docs/images/edge-tone-clouds.png`;
- a straight open line beside the cloud, not touching it;
- a second S-shaped line elsewhere on the page;
- a level straight line, drawn with Smart Straight Line, away from the rest.

## Steps
1. Lasso the first S-line and open the lasso menu. Tap "Edge tone". Look at the main screen, then open the Tone page and look at it. Go back. Open the Shadow page with the Shadow row and look at it. Go back.
   > Covered by the unit tests 'has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Shading or Inner shapes row', 'offers the Light pad, eight arrows with Front in the middle, and starts on top left', 'lists its seven patterns in its drop-down, with Strokes last, and Shape tone lists the first six' and 'registers two lasso items in index.js, each with a picture of its own, and unregisters 101 when the code loads'.
2. On the Shadow page set the light to the right arrow (→), Shadow Form, Width Medium, and on the Tone page Pattern Lines, Angle 45°, Density 30 %, Size Medium. Fill.
   > Covered by the unit tests 'puts tone only on the right of a vertical line with the arrow right: 0.5 at 30 px, none from 60 px' and 'gives no tone round a free end of a line, so the band ends square there'.
3. Lasso the same S-line again. On the Shadow page set the light to Front; set Old tone Replace. Fill.
   > Covered by the unit tests 'puts tone on both sides with Both, as wide on each' and 'Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew'.
4. Lasso the same S-line again. Set the light to → and Width Narrow; Fill. Then the same with Width Wide.
   > Covered by the unit test 'offers Narrow, Medium and Wide (30, 60 and 120 px), and starts on Medium'.
5. Lasso the cloud together with the straight line beside it. Set the light to the top-left arrow (↖), Shadow Form, Width Medium, Pattern Lines, Angle 0°. Read the "Found ..." line, then Fill.
   > Covered by the unit tests 'gives a closed circle tone only inside, and an open line beside it tone outside the circle', 'counts an end as joined when another line comes within FREE_END_PX, so strokes that meet end to end leave no gap' and 'says what it found: the lines, the closed areas and their size; open lines are never an error'.
6. Lasso the cloud alone. Set Pattern Strokes, Density 30 %, Size Medium, Hand Even; look at the Tone page, then Fill. Lasso it again, set Hand Loose and Fill. Then lasso the first S-line, set the light to Front and Fill with Strokes.
   > Covered by the unit tests 'Edge tone: Strokes, short strokes off the line (TASK-0020)' and 'greys out Angle and "Toward the light" for Strokes; Density, Size, Hand and Shade apply'.
7. Lasso the cloud alone each time and Fill, with Replace, in turn with: Crossed, Dots, Solid, Along, Layered (light ↖, Shadow Form, Width Medium). Read the count on the screen before each fill and time the Along fill.
8. Lasso the second S-line, tap "Edge tone", look at the Shadow row and Fill. Then lasso the cloud, tap "Shape tone" and Fill with Lines. Then lasso the first S-line and tap "Edge tone" again.
   > Covered by the unit tests 'remembers Shadow, Width and Strokes for Edge tone alone' and 'says what it found: the lines, the closed areas and their size; open lines are never an error'.
9. Lasso the cloud, tap "Edge tone", set Old tone Keep and Pattern Dots, and Fill. Then set Old tone Replace and Pattern Lines, and Fill again.
   > Same as step 11 of TST-0002, and covered by the unit test 'removes old tone near the band with Replace, with the same slack and rule as Shape tone'.
10. Lasso the cloud, tap "Edge tone", pick Pattern Strokes and go back. Then tap "Shape tone" and open its Tone page.
   > Covered by the unit tests 'keeps Strokes apart from the shared Pattern' and 'offers Strokes in the Edge tone list after the six of Shape tone, and not in PATTERN_CHOICES'.
11. Lasso the level straight line and tap "Edge tone". With Shadow Form, set the light to the right arrow (→) and read the band under the title bar. Then set the light to the bottom arrow (↓).
   > Same as step 50 of TST-0002, and covered by the unit test 'says so and keeps Fill off when no tone lands beside the lines with this light'.
12. Lasso the first S-line, tap "Edge tone" and open the Shadow page, with Shadow Form, Width Medium, Boundary Soft and Core Off. Set the light in turn to ↖, →, ↓ and Front, and look at the sample after each tap. Then set Shadow Cast and do the same.
   > Covered by the unit tests 'puts the sun at the corner or side the light comes from, or in the middle for Front, wholly inside the box', 'puts Edge tone's Form tone inside the ball on the side away from the light, for ↖, → and ↓', 'puts Edge tone's Cast tone behind the ball and behind the bent line, away from the light, for ↖, → and ↓' and 'gives no marks for Cast with the light at Front, and tone all round for Form at Front'.
13. Lasso the cloud. Tap "Edge tone". On the Tone page tap through every choice of every row, one at a time; do the same on the Shadow page, Boundary and Core included. Go back to the main screen after each page and watch the band under the title bar. Close the screen with "Cancel", open it again with "Edge tone", then run `adb logcat -d -s ReactNativeJS | grep TFTIME` on the Mac.
   > Same as step 35 of TST-0002.

## Expect
1. The lasso menu shows "Shape tone" and "Edge tone", each with its own picture, and no "Repeat tone". The screen's title is "Edge Tone". Under the Sample row it has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Fade or Inner shapes row. The Shadow row shows Light "↖ Top left", Shadow "Form" and Width "Medium" under its "Change ›" button. The Shadow page, titled "Shadow", has the Sample row and the rows Light, Shadow, Width, Boundary and Core: Light shows eight arrows with "Front" in the middle, and the top-left arrow is chosen; Shadow shows Form and Cast, and Form is chosen; Width shows Narrow, Medium and Wide, and Medium is chosen; Boundary is on Soft and Core on Off. The Shadow page's rows may need scrolling under the Sample row, with "▼ More below". The "Found ..." line names the strokes found and their size, for example "Found 1 line, W × H px.", and shows no gap message. Until your line is drawn the two boxes are empty, and no ball or bent line shows at any time. The Sample shows a piece of your S-line at actual size, halfway along it, in black, and a small sun in its top-left corner. The tone lies on the top-left side of your line. Left of the sample, a square picture of the same size shows all your lines, with a frame round the part the sample shows. The Sample row's text says the left box is your whole line and the right one the framed part at actual size, and that you can drag in either. No ball or bent line shows. The Tone page shows the Pattern row as one box; its list holds seven patterns (Lines, Crossed, Dots, Solid, Along, Layered, Strokes, with Strokes last). That page and the main screen may need scrolling under the Sample row, with "▼ More below". No text names another plugin or an artist.
2. Tone lies only on the right of the S-line, dark at the line and fading to paper about 60 px from it. Where the line runs left to right the band narrows to nothing. The tone reaches under the ink, with no paper between the tone and the line. At each end of the line the tone stops square across the line, with no blob of tone beyond the end. No stray specks.
3. The tone from step 2 is gone; the line has tone on both sides, about 60 px wide on each side all along it.
4. Narrow gives a band of about 30 px, Wide of about 120 px, where the line faces the light squarely.
5. The "Found ..." line reads "Found N lines and 1 closed area, W × H px.", N being the strokes the cloud and the straight line were drawn with. Inside the cloud, tone lies on the top-left side of the bottom outline and of each inner arc; there is no tone outside the cloud's outline. Where two bumps drawn as separate strokes meet, the tone runs on with no gap of paper. The straight line beside the cloud has tone on its top-left side, outside the cloud, and none beyond its two ends.
6. On the Tone page, Angle and "Toward the light" are greyed out for Strokes; Density, Size, Hand and Shade are not. Short straight strokes start at the edge of the ink of the outline and of the arcs, about 7 px apart along them, and run away from them on the top-left side. Each is turned about 25° anticlockwise from straight away from its line, so along the bottom of the cloud they lean up and to the left. They have different lengths; the longest reach about 60 px from the line, and fewer strokes reach far. No stroke is shorter than about 4 px. There is no tone outside the cloud. Where two bumps meet, no stroke crosses another and the strokes do not bunch into a fan; inside each bump they stop before they close up. With Hand Loose the strokes are a little moved, turned and shortened, and still inside the cloud. With the light at Front the S-line has strokes on both sides, none crossing the line.
7. Every pattern lies in the band inside the cloud: Crossed and Layered fade like Lines; Dots thin out away from the line; Solid fills the band evenly with no fade; Along draws lines that follow the outline and the arcs, ending where the tone runs out. Each fill replaces the one before. The time is close to the estimate. If Along's lines look doubled, thicker or filled, or the log says "the device refused the polygons", `BENT_LINE_AS` in `src/plan.ts` goes to `'pieces'` in the next build.
8. "Edge tone" on the second S-line opens with the settings of step 7: the Shadow row shows Light "↖ Top left", Shadow "Form" and Width "Medium". It draws Edge tone with them, without a gap message. After the Shape tone of the cloud, "Edge tone" on the open S-line opens its own screen again, with Pattern Lines from Shape tone and the Shadow settings of step 7, and shows no gap message.
9. With Keep the dots are added to the lines already there. With Replace both are removed and only the new lines remain. The outline and arcs are never removed.
10. Shape tone's Tone page shows its six patterns, without Strokes, and its Pattern is the one it had before step 10. Edge tone opened again still shows Strokes.
11. With the light at → the band under the title bar reads "No tone lands beside these lines with this light. Turn the light, or set it to Front." and Fill is greyed out. With the light at ↓ it shows a count and a time, and Fill is on. With → both boxes show your line without tone.
12. The sample turns with the light. The sun sits in the top-left corner for ↖, in the middle of the right side for →, in the middle of the bottom for ↓, and in the middle of the sample for Front. With Form your S-line has tone on the side that faces the light, and on both sides for Front. With Cast the tone lies behind your line, away from the light; with Front no tone lands, so both boxes show your line without tone, and the band under the title bar says why. After each tap the sample keeps the previous tone until the new one is worked out, then shows the new one, within a few seconds on a long line (the band takes about 2 seconds, [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]); it is not empty in between.
13. Each tapped choice turns black at once, before anything else on the screen changes; the sample follows a moment later. On the main screen the band under the title bar reads "Working out the tone…" and Fill is greyed out, and then the line shows the count and the time and Fill is on. On the Shadow page the band under the title bar reads "Working out the tone…" while the work runs after a change, and then shows "This fill:" with the count and the time, as the main screen's band does. The log holds, each line starting "TFTIME": one "load: plugin code loaded, id &lt;id&gt;" line for each time the plugin's code is loaded; one "open: Edge tone, code id &lt;id&gt;, loaded &lt;n&gt; s ago, settings ..." line for each opening, with every setting after "settings"; "screen: &lt;step&gt; &lt;ms&gt; ms" lines for the steps worked out (area or band, band's share, marks, element count, sample); and "screen: tap to result &lt;ms&gt; ms, &lt;n&gt; taps" lines. If the code id differs between the two openings, the Supernote loaded the code again in between; tell that back. Write the times of the screen lines, the tap-to-result times, and both code ids into the Evidence.
Tell back the counts and times of step 7.

## Not this check
Shape tone's own checks are [[TST-0002-Tone-Fill-On-Device]] and [[TST-0003-Line-Styles-On-Device]]. The edge maths on the Mac is [[TST-0001-Unit-Tests]].

## Evidence (fill after running)

2026-12-17, step 7: passed (Edwin, 2026-12-17: "done, I will mark the run as passed"). The cockpit cannot record the verdict, because this test has a `command:` (ADR-0038), so it is written here and on [[FEAT-0003-Edge-Tone]]. Run by Edwin on his Supernote; times from the tablet's log (`TFTIME` lines), read with adb. The log kept only the last two fills; Crossed, Dots and Solid had rotated out of the tablet's log before it was read.
- Layered, cloud alone, Replace: 220 of 220 straight lines, 79 old marks removed. Total 25.9 s against an estimate of 28.2 s (11 s + 220 × 78.4 ms); making 1.5 s, inserting 18.5 s in two calls (84 ms a line), asleep 0 ms.
- Along, cloud alone, Replace: 79 of 79 marks, drawn as bent lines (79 polygons, 821 points), 220 old marks removed. Total 14.4 s against an estimate of 17.2 s (11 s + 79 × 78.4 ms); making 1.1 s, inserting 7.1 s (90 ms a polygon), asleep 0 ms. The device took the polygons: no "refused the polygons" line, so `BENT_LINE_AS` stays `'polygons'`.
- Both openings ran code id 1797490245311, loaded about 4 h 45 min earlier, so the tablet did not load the code again between them.
- Screen, cloud of 6 lines and 1,924 points: the band took 6.4 s each time, the marks 0.45 s (Layered) and 1.05 s (Along). This is the slow band of ISS-0001.
