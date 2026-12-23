---
type: "[[test]]"
id: TST-0005
title: "Shadows and the light on a Supernote"
status: active
owner: user:edwin
created: 2026-12-13
updated: 2026-12-23
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons"
command: "npm test"
hand_steps: [16]
last_verified: ""
covers: ["[[FEAT-0004-Shadows-And-The-Light]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
issues: []
tasks: ["[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]", "[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
area: "Shadows and the light"
after: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# Shadows and the light on a Supernote

## Purpose
The light, Reach, Boundary, Core and the Cast shadow of [[FEAT-0004-Shadows-And-The-Light]] draw on Edwin's Supernote as in the pictures made on the Mac (`docs/images/shadow-profile-*.png`, `docs/images/cast-shadow.png`), and the light set on one screen holds on the other.

Steps 2 to 6 check [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]], steps 9 to 13 check [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]], and every step checks the screen of [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]. The steps match the screen as [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] built it.

## Setup
The latest build is in `MyStyle` (`npm run install:device`) and installed under Settings → Apps → Plugins. The plugin was started fresh, so every setting is at its default. A note is open. The Supernote is connected by USB, so the times can be read from its log. On one page draw:
- a ball: a closed circle about 250 px across;
- a bent pipe: a closed outline about 80 px wide;
- a box: a closed square about 200 px wide, drawn with Smart Straight Line;
- a cloud of six or more bumps, closed, with three arcs inside it, as in `docs/images/edge-tone-clouds.png`;
- a sleeve: a closed outline about 150 × 300 px, with one fold line inside it that touches neither side;
- an open S-shaped line about a third of the page high;
- a level straight line, drawn with Smart Straight Line, away from the rest.

## Steps
1. Lasso the ball and tap "Shape tone". Open the Shading page and look at the Shading row and the Light row. Tap Flat, then Form, and look at the Light row and the greyed rows each time.
   > Covered by the unit tests 'The Shading page (TASK-0031)' and 'shows the Light pad, named Light, on every choice of Shading'.
2. With Form, set the light to the top-left arrow (↖), Reach All, Boundary Soft, Core Off, "Fade to" 0 %. On the Tone page set Dots, Size Fine, Density 60 %. Fill.
   > Covered by the unit tests 'Lit: dots near the dark wall are larger than dots at the light end' and 'draws Form with Reach All, Soft and no Core mark for mark as the old Lit and Outline fades'.
3. Lasso the ball again; with Old tone Replace, Fill with Reach A third, then Half, then Most.
   > Covered by the unit tests 'Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it' and 'profileShare gives the four cases, with the worked values of step 4 (r = 0.5)'.
4. Lasso the ball again. Set Reach Half and Boundary Hard, then open the Tone page and look at "Toward the light". Set Pattern Lines, Angle 45°, and Fill.
   > Covered by the unit tests 'greys "Toward the light" with a Hard boundary, for Flat and Form in Shape tone and in Edge tone' and 'Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it'.
5. Lasso the ball again. Set Boundary Soft and Core On, Pattern Layered, Density 60 %, and Fill. Then set Boundary Hard and Fill again.
   > Covered by the unit tests 'Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core' and 'profileShare gives the four cases, with the worked values of step 4 (r = 0.5)'.
6. Lasso the pipe. On the Shading page set Boundary Soft, Core Off, Reach All, Pattern Dots, and tap Front on the pad. Look at "Fades toward", then Fill. Set "Fades toward" to Edges and Fill. Then set Reach Half and Fill.
   > Covered by the unit tests 'sets "Fades toward" to Middle when Front is picked on the Shading page, and not on the Shadow page', 'Outline toward Middle, Reach Half, Soft: the tone lies in the outer half of each half-width' and 'Outline toward Edges, Reach Half, Soft: the tone lies in the middle half of the width, darkest on the middle line'.
7. On the Shading page of the pipe, tap Flat and look at the Light row and the sample, drag the sample along the pipe, then tap Form again and look at the sample. Close the screen with "Cancel".
   > Covered by the unit tests 'draws Flat with ↖ as the straight fade toward ↖, and Flat with Front as the round fade, with the same profile' and 'shows the Light pad, named Light, on every choice of Shading'.
8. Lasso the cloud and tap "Edge tone". Look at the main screen and its Shadow row, then open the Shadow page and look at it.
   > Covered by the unit tests 'has a Shadow page with Light, Shadow, Width, Boundary and Core', 'shows the light, Shadow and Width on the Shadow row, and Boundary and Core only when Hard and On and where they apply' and 'has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Shading or Inner shapes row'.
9. On the Shadow page set the light ↖, Shadow Form, Width Medium, Boundary Soft, Core Off; Pattern Lines, Angle 0°. Fill. Then set Core On and Fill again.
   > Same as step 5 of TST-0004, and covered by the unit test 'Edge tone, Soft with Core: half tone at the line, darkest in the outer part, and the tone ends at the Width (coordinator, 2026-12-13)'.
10. Lasso the ball and tap "Edge tone". Set Shadow Cast, Pattern Lines, Angle 45°, Boundary Soft. Fill. Then Boundary Hard and Fill again. Do the same with the box.
   > Covered by the unit tests 'puts the cast tone of a closed circle lit from ↖ only outside it, below and to the right, and none inside', 'is flat with Hard: share 1 up to W, 0 beyond, as wide as Soft; Core is ignored with Cast' and 'greys Core for Cast, and Boundary and Core for Solid, on the Shadow page'.
11. Lasso the S-line and Fill with Cast, Soft. Then lasso the sleeve with its fold and Fill with Cast, Soft.
   > Covered by the unit tests 'puts the cast tone of an open S-line only behind it, on the side away from the light' and 'lets a fold line and an inner shape inside an outline cast tone inside it, but not the outline itself'.
12. Lasso the ball and Fill with Shadow Form, Old tone Keep. Then Fill again with Shadow Cast, Old tone Keep.
   > Same as step 9 of TST-0004, and covered by the unit test 'Keep: a second fill of the same outline leaves the first fill's marks and adds the new ones'.
13. Lasso the box. Set the light to Front with Shadow Cast and read the band under the title bar.
   > Covered by the unit test 'says why the band is empty, for Cast at Front, Cast and Form, and keeps Fill off'.
14. Lasso the level line, tap "Edge tone", set Shadow Form and the light to the left arrow (←), and read the band under the title bar.
   > Same as step 11 of TST-0004.
15. Lasso the S-line and tap "Edge tone". Then lasso the ball, tap "Shape tone" and Fill with Form. Then lasso the pipe and tap "Shape tone".
   > Covered by the unit tests 'remembers Shadow, Width and Strokes for Edge tone alone' and 'starts the shared light on top left, Boundary on Soft, Reach on Half and Core off, and remembers them'.
16. Open, in turn, Shape tone's Shading page, Edge tone's Shadow page and Edge tone's main screen, and look at the bottom of each.

## Expect
1. The Shading row shows None, Flat and Form; there is no Straight, Mirrored, Round, Lit or Outline button. The Light row shows eight arrows with "Front" in the middle on every choice of Shading, and ↖ is chosen (the light starts on top left). Under None every row but Shading is greyed; under Flat and Form, Boundary, Reach and Core can be tapped, and Reach shows Half. No text names another plugin or an artist.
2. The dots are largest at the bottom-right wall and get smaller toward the top left, as with build 0.1.10's Lit to the top left.
3. With A third, a third of the ball, at the bottom right, is in shadow and the rest is paper; Half and Most cover half and most of it. Each fades out toward its edge.
4. "Toward the light" is greyed. The lines fill half the ball at one even tone and stop at a clean edge.
5. With Soft and Core, a band of dense crossing lines lies just inside the edge of the shadow, about half way across the ball, and behind it, toward the bottom-right wall, the tone is about half as dense. With Hard the same, with a clean edge and no fade beyond it.
6. Tapping Front sets "Fades toward" to Middle, and Light and Reach stay on. The pipe is dark at both walls and light along its middle, as Outline toward Middle drew. With Edges it is dark along its middle. With Reach Half the dark middle is about half the pipe's width.
7. With Flat the Light row still shows Front chosen, and the sample shows the piece of your pipe with tone that changes with the distance from the middle of the whole pipe, in place of along its walls; dragging the sample along the pipe changes the tone with it. With Form again Front is still chosen and the tone follows the pipe's walls.
8. The main screen has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Side or Width row. The Shadow row's summary shows the light as "Front" (set in step 6 in Shape tone), Form and Medium. The Shadow page has Sample, Light (eight arrows and Front, with Front chosen), Shadow (Form, Cast), Width, Boundary and Core. Its rows may need scrolling under the Sample row. Its Light row's text says Shape tone shades by the light too.
9. The tone lies inside the cloud on the top-left side of the bottom outline and of each arc, as with the light ↖ in [[TST-0004-Edge-Tone-On-Device]], step 5. With Core it is about half as dense next to the line and densest in the outer third of the band.
10. With Cast the tone lies outside the ball, below and to the right of it, up to about 60 px from the outline, fading with Soft and flat with Hard; none inside the ball. The box casts the same way, with straight edges along the light at its corners. Core is greyed for Cast.
11. The S-line's tone lies on the side of each curve away from the light. In the sleeve, the fold has tone on its bottom-right side, inside the sleeve; the sleeve's outline throws no tone into the sleeve and its shadow lies outside at its bottom right.
12. The ball shows its Form tone inside at the bottom right and its Cast tone outside at the bottom right, both at once.
13. The band under the title bar reads "With the light at Front nothing casts a shadow. Turn the light to a side." and Fill is greyed. Both boxes show your lines without tone.
14. The band under the title bar reads "No tone lands beside these lines with this light. Turn the light, or set it to Front." and Fill is greyed. Both boxes show your lines without tone.
15. "Edge tone" on the S-line opens with the settings last used there, and its Shadow row shows the light of step 14. After the Shape tone of the ball, "Shape tone" on the pipe opens with Form and the same light on its Shading row.
16. On each of the three the Sample row stays at the top, every row below it can be reached, and "▼ More below" shows while part of a row is hidden.

Tell back the counts and times on the screen before the fills of steps 5 and 10.

## Not this check
Shape tone's and Edge tone's own checks are [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]]. The maths on the Mac, and every pattern with `BENT_LINE_AS` set to `'pieces'`, is [[TST-0001-Unit-Tests]]. That the light is lost when the plugin restarts is known and not checked here.

## Evidence (fill after running)

2026-12-17, step 16: passed. Edwin held each page open on Edwin's Supernote A5 X2 (1920 × 2560 px, 300 dpi, so 1024 × 1365 dp), and each was read from a screenshot taken over USB (`adb exec-out screencap`). The cockpit cannot record the verdict, because this test has a `command:` (ADR-0038), so it is written here and on [[FEAT-0003-Edge-Tone]] and [[FEAT-0004-Shadows-And-The-Light]]. On the cloud (6 lines, 1 closed area, 627 × 417 px), Pattern Along:
- Shape tone's Shading page: the rows Sample, Shading, Light, Fades toward, Fade to, Boundary, Reach, Core and Background covers, then "This fill: 75 lines, about 17 seconds". No "▼ More below".
- Edge tone's Shadow page: Sample, Light, Shadow, Width, Boundary and Core, then "This fill: 79 lines, about 17 seconds". No "▼ More below".
- Edge tone's main screen: "Found 6 lines and 1 closed area, 627 × 417 px.", Sample, Tone, Shadow, Close gaps, Old tone and Layer, then "79 lines, about 17 seconds" and Fill. No "▼ More below".
- This shows the pages fit on the A5 X2 only. A Nomad (A6 X2, 1404 × 1872 px, about 749 × 998 dp at the same density) has about 27 % less height. Measured from these screenshots, Edge tone's Tone page runs to about 1,235 dp and Shape tone's Shading page to about 1,105 dp, so on a Nomad both would most likely scroll and show "▼ More below". Not run on a Nomad. Edwin, 2026-12-17: "I cannot test with a Nomad ... I don't mind if it scrolls on a nomad." So scrolling with "▼ More below" is accepted on smaller screens. Supernote's plugin documentation (docs.supernote.com, read 2026-12-17) gives no UI guidelines and no rule on screen sizes. It names the page sizes (1404 × 1872 for A5X, 1920 × 2560 for Manta), offers `getDeviceType`, and advises against `getPageDisplaySize` after sn-plugin-lib 0.1.65. The plugin reads each page's size with `getPageSize`, never uses `getPageDisplaySize`, and lays the screen out in React Native's density-independent units. The full record, for all of Edwin's plugins, is supernote-plugins-common REF-0009 "Screen sizes and the Supernote models".
- Also read, though step 16 does not ask: Edge tone's Tone page (ten rows, Strokes among the patterns) and Shape tone's Tone page (nine rows, Along the walls). Both fit, with no "▼ More below".
