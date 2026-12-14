---
type: "[[test]]"
id: TST-0004
title: "Edge tone on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-13
updated: 2026-12-14
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
scope: feature
level: acceptance
entrypoint: "Edge tone lasso button"
command: ""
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

Steps 2 to 5 and 7 check [[TASK-0019-Edge-Tone-Band-And-Its-Fade]], step 6 checks [[TASK-0020-Strokes-Pattern]], and every step checks the screen of [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]. The steps match the screen as that task built it.

## Setup
The latest build is in `MyStyle` (`npm run install:device`) and installed under Settings → Apps → Plugins. A note is open. The Supernote is connected by USB, so the times can be read from its log. On one page draw:
- an S-shaped open line about a third of the page high;
- a cloud of six or more bumps, closed, about a third of the page wide, with three arcs inside it as in `docs/images/edge-tone-clouds.png`;
- a straight open line beside the cloud, not touching it;
- a second S-shaped line elsewhere on the page;
- a level straight line, drawn with Smart Straight Line, away from the rest.

## Steps
1. Lasso the first S-line and open the lasso menu. Tap "Edge tone". Look at the main screen, then open the Tone page and look at it. Go back. Open the Shadow page with the Shadow row and look at it. Go back.
2. On the Shadow page set the light to the right arrow (→), Shadow Form, Width Medium, and on the Tone page Pattern Lines, Angle 45°, Density 30 %, Size Medium. Fill.
3. Lasso the same S-line again. On the Shadow page set the light to Front; set Old tone Replace. Fill.
4. Lasso the same S-line again. Set the light to → and Width Narrow; Fill. Then the same with Width Wide.
5. Lasso the cloud together with the straight line beside it. Set the light to the top-left arrow (↖), Shadow Form, Width Medium, Pattern Lines, Angle 0°. Read the "Found ..." line, then Fill.
6. Lasso the cloud alone. Set Pattern Strokes, Density 30 %, Size Medium, Hand Even; look at the Tone page, then Fill. Lasso it again, set Hand Loose and Fill. Then lasso the first S-line, set the light to Front and Fill with Strokes.
7. Lasso the cloud alone each time and Fill, with Replace, in turn with: Crossed, Dots, Solid, Along, Layered (light ↖, Shadow Form, Width Medium). Read the count on the screen before each fill and time the Along fill.
8. Lasso the second S-line and tap "Repeat tone". Then lasso the cloud, tap "Tone fill" and Fill with Lines; lasso the first S-line and tap "Repeat tone" again.
9. Lasso the cloud, tap "Edge tone", set Old tone Keep and Pattern Dots, and Fill. Then set Old tone Replace and Pattern Lines, and Fill again.
10. Lasso the cloud, tap "Edge tone", pick Pattern Strokes and go back. Then tap "Tone fill" and open its Tone page.
11. Lasso the level straight line and tap "Edge tone". With Shadow Form, set the light to the right arrow (→) and read the line above Fill. Then set the light to the bottom arrow (↓). Then set the light back to →, close the screen with ✕ and tap "Repeat tone" on the same line.

## Expect
1. The lasso menu shows "Tone fill", "Repeat tone" and "Edge tone". The screen's title is "Edge tone". Under the Sample row it has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Fade or Inner shapes row. The Shadow row shows Light "↖ Top left", Shadow "Form" and Width "Medium" under its "Change ›" button. The Shadow page, titled "Shadow", has the Sample row and the rows Light, Shadow, Width, Boundary and Core: Light shows eight arrows with "Front" in the middle, and the top-left arrow is chosen; Shadow shows Form and Cast, and Form is chosen; Width shows Narrow, Medium and Wide, and Medium is chosen; Boundary is on Soft and Core on Off. The Shadow page fits the screen without scrolling. The "Found ..." line names the strokes found and their size, for example "Found 1 line, W × H px.", and shows no gap message. The Sample shows tone below its top edge, fading downward. The Tone page shows seven patterns four to a row (Lines, Crossed, Dots, Solid, then Along, Layered, Strokes) and fits the screen without scrolling; the main screen does too, with no "▼ More below". No text names another plugin or an artist.
2. Tone lies only on the right of the S-line, dark at the line and fading to paper about 60 px from it. Where the line runs left to right the band narrows to nothing. The tone reaches under the ink, with no paper between the tone and the line. At each end of the line the tone stops square across the line, with no blob of tone beyond the end. No stray specks.
3. The tone from step 2 is gone; the line has tone on both sides, about 60 px wide on each side all along it.
4. Narrow gives a band of about 30 px, Wide of about 120 px, where the line faces the light squarely.
5. The "Found ..." line reads "Found N lines and 1 closed area, W × H px.", N being the strokes the cloud and the straight line were drawn with. Inside the cloud, tone lies on the top-left side of the bottom outline and of each inner arc; there is no tone outside the cloud's outline. Where two bumps drawn as separate strokes meet, the tone runs on with no gap of paper. The straight line beside the cloud has tone on its top-left side, outside the cloud, and none beyond its two ends.
6. On the Tone page, Angle and "Toward the light" are greyed out for Strokes; Density, Size, Hand and Shade are not. Short straight strokes start at the edge of the ink of the outline and of the arcs, about 7 px apart along them, and run away from them on the top-left side. Each is turned about 25° anticlockwise from straight away from its line, so along the bottom of the cloud they lean up and to the left. They have different lengths; the longest reach about 60 px from the line, and fewer strokes reach far. No stroke is shorter than about 4 px. There is no tone outside the cloud. Where two bumps meet, no stroke crosses another and the strokes do not bunch into a fan; inside each bump they stop before they close up. With Hand Loose the strokes are a little moved, turned and shortened, and still inside the cloud. With the light at Front the S-line has strokes on both sides, none crossing the line.
7. Every pattern lies in the band inside the cloud: Crossed and Layered fade like Lines; Dots thin out away from the line; Solid fills the band evenly with no fade; Along draws lines that follow the outline and the arcs, ending where the tone runs out. Each fill replaces the one before. The time is close to the estimate. If Along's lines look doubled, thicker or filled, or the log says "the device refused the polygons", `BENT_LINE_AS` in `src/plan.ts` goes to `'pieces'` in the next build.
8. "Repeat tone" on the second S-line shows its page with the rows Tone and "Shadow" (Light ↖ Top left, Shadow Form, Width Medium) and draws Edge tone with the settings of step 7, without a gap message. After the Tone fill of the cloud, "Repeat tone" on the open S-line repeats Tone fill and shows Tone fill's gap message, because Tone fill was used last.
9. With Keep the dots are added to the lines already there. With Replace both are removed and only the new lines remain. The outline and arcs are never removed.
10. Tone fill's Tone page shows its six patterns, without Strokes, and its Pattern is the one it had before step 10. Edge tone opened again still shows Strokes.
11. With the light at → the line above Fill reads "No tone lands beside these lines with this light. Turn the light, or set it to Front." and Fill is greyed out. With the light at ↓ it shows a count and a time, and Fill is on. "Repeat tone" on the line with the light at → stops with the same message and offers "Settings"; nothing is drawn.

Tell back the counts and times of step 7.

## Not this check
Tone fill's own checks are [[TST-0002-Tone-Fill-On-Device]] and [[TST-0003-Line-Styles-On-Device]]. The edge maths on the Mac is [[TST-0001-Unit-Tests]].

## Evidence (fill after running)
