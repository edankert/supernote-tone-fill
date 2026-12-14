---
type: "[[test]]"
id: TST-0005
title: "Shadows and the light on a Supernote"
status: draft
owner: user:edwin
created: 2026-12-13
updated: 2026-12-14
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
scope: feature
level: acceptance
entrypoint: "Tone fill and Edge tone lasso buttons"
command: ""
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
1. Lasso the ball and tap "Tone fill". Open the Fade page and look at the Shape row and the pad row. Tap Straight, then Lit, and look at the pad row each time.
2. With Lit, set the light to the top-left arrow (↖), Reach All, Boundary Soft, Core Off, "Fade to" 0 %. On the Tone page set Dots, Size Fine, Density 60 %. Fill.
3. Lasso the ball again; with Old tone Replace, Fill with Reach A third, then Half, then Most.
4. Lasso the ball again. Set Reach Half and Boundary Hard, then open the Tone page and look at "Toward the light". Set Pattern Lines, Angle 45°, and Fill.
5. Lasso the ball again. Set Boundary Soft and Core On, Pattern Layered, Density 60 %, and Fill. Then set Boundary Hard and Fill again.
6. Lasso the pipe. On the Fade page set Boundary Soft, Core Off, Reach All, Pattern Dots, and tap Front on the pad. Look at "Fades toward", then Fill. Set "Fades toward" to Edges and Fill. Then set Reach Half and Fill.
7. On the Fade page of the pipe, tap Straight and look at the pad, then Lit again. Close the screen with ✕.
8. Lasso the cloud and tap "Edge tone". Look at the main screen and its Shadow row, then open the Shadow page and look at it.
9. On the Shadow page set the light ↖, Shadow Form, Width Medium, Boundary Soft, Core Off; Pattern Lines, Angle 0°. Fill. Then set Core On and Fill again.
10. Lasso the ball and tap "Edge tone". Set Shadow Cast, Pattern Lines, Angle 45°, Boundary Soft. Fill. Then Boundary Hard and Fill again. Do the same with the box.
11. Lasso the S-line and Fill with Cast, Soft. Then lasso the sleeve with its fold and Fill with Cast, Soft.
12. Lasso the ball and Fill with Shadow Form, Old tone Keep. Then Fill again with Shadow Cast, Old tone Keep.
13. Lasso the box. Set the light to Front with Shadow Cast and read the line above Fill. Close the screen with ✕ and tap "Repeat tone" on the box.
14. Lasso the level line, tap "Edge tone", set Shadow Form and the light to the left arrow (←), and read the line above Fill.
15. Lasso the S-line and tap "Repeat tone". Then lasso the ball, tap "Tone fill" and Fill with Lit; lasso the pipe and tap "Repeat tone".
16. Open, in turn, Tone fill's Fade page, Edge tone's Shadow page and Edge tone's main screen, and look at the bottom of each.

## Expect
1. The Shape row shows None, Straight, Mirrored, Round and Lit, and no Outline. With Straight the pad row is named Direction, its middle is empty, and its text speaks of fading toward a side. With Lit it is named Light, it shows "Front" in the middle, and ↖ is chosen (the light starts on top left). Boundary, Reach and Core are greyed for Straight and not for Lit; Reach shows Half. No text names another plugin or an artist.
2. The dots are largest at the bottom-right wall and get smaller toward the top left, as with build 0.1.10's Lit to the top left.
3. With A third, a third of the ball, at the bottom right, is in shadow and the rest is paper; Half and Most cover half and most of it. Each fades out toward its edge.
4. "Toward the light" is greyed. The lines fill half the ball at one even tone and stop at a clean edge.
5. With Soft and Core, a band of dense crossing lines lies just inside the edge of the shadow, about half way across the ball, and behind it, toward the bottom-right wall, the tone is about half as dense. With Hard the same, with a clean edge and no fade beyond it.
6. Tapping Front sets "Fades toward" to Middle, and Light and Reach stay on. The pipe is dark at both walls and light along its middle, as Outline toward Middle drew. With Edges it is dark along its middle. With Reach Half the dark middle is about half the pipe's width.
7. With Straight the pad is named Direction and shows the direction it had before (↓ on a fresh start), with no Front. With Lit again it shows Front chosen.
8. The main screen has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Side or Width row. The Shadow row's summary shows the light as "Front" (set in step 6 in Tone fill), Form and Medium. The Shadow page has Sample, Light (eight arrows and Front, with Front chosen), Shadow (Form, Cast), Width, Boundary and Core, and fits without scrolling. Its Light row's text says Tone fill's Lit uses the light too.
9. The tone lies inside the cloud on the top-left side of the bottom outline and of each arc, as with the light ↖ in [[TST-0004-Edge-Tone-On-Device]], step 5. With Core it is about half as dense next to the line and densest in the outer third of the band.
10. With Cast the tone lies outside the ball, below and to the right of it, up to about 60 px from the outline, fading with Soft and flat with Hard; none inside the ball. The box casts the same way, with straight edges along the light at its corners. Core is greyed for Cast.
11. The S-line's tone lies on the side of each curve away from the light. In the sleeve, the fold has tone on its bottom-right side, inside the sleeve; the sleeve's outline throws no tone into the sleeve and its shadow lies outside at its bottom right.
12. The ball shows its Form tone inside at the bottom right and its Cast tone outside at the bottom right, both at once.
13. The line above Fill reads "With the light at Front nothing casts a shadow. Turn the light to a side." and Fill is greyed. "Repeat tone" stops with the same message and offers "Settings"; nothing is drawn.
14. The line above Fill reads "No tone lands beside these lines with this light. Turn the light, or set it to Front." and Fill is greyed.
15. "Repeat tone" on the S-line shows the rows Tone and Shadow and draws Edge tone with the settings last used there. After the Tone fill, "Repeat tone" on the pipe draws Tone fill with Lit and the same light, and its page shows the Fade row with Lit and the light.
16. None of the three shows "▼ More below"; each fits the screen.

Tell back the counts and times on the screen before the fills of steps 5 and 10.

## Not this check
Tone fill's and Edge tone's own checks are [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]]. The maths on the Mac, and every pattern with `BENT_LINE_AS` set to `'pieces'`, is [[TST-0001-Unit-Tests]]. That the light is lost when the plugin restarts is known and not checked here.

## Evidence (fill after running)
