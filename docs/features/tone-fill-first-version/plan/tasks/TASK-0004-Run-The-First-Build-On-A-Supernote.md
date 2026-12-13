---
type: "[[task]]"
id: TASK-0004
title: "Run the first build on a Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-12"
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
blocks: []
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Run the first build on a Supernote

Edwin installs the first build and tries it on his own drawings. The run answers what cannot be known from the Mac.

## What the run must answer
- Does the "Tone fill" item show in the lasso menu for a freehand outline, and does the screen say an area was found? This answers Edwin's "I am not sure how to actually select a free hand outline ... will need to test?"
- How long does a fill take per mark, split into making and inserting? The figure replaces the guess of 0.15 s in `src/plan.ts`.
- Does a dot come out round and at the expected size? Do 2 px and 4 px lines come out at those widths?
- Where does the new "Tone" layer land, and can it be moved under the drawing?
- Does Replace remove the first fill and nothing else?
- Which of the sizes, densities and fades are worth keeping, and what is missing?

## Definition of Done
- [ ] Each build is made with `npm run build:plugin` and installed with `npm run install:device`; Edwin is told the new version.
- [ ] [[TST-0002-Tone-Fill-On-Device]] is run with Edwin and each step's outcome is in its Evidence.
- [ ] The measured time per mark is recorded on [[RISK-0001-A-Fill-May-Take-Too-Long]], and what the device calls did on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- [ ] Anything that fails, and anything Edwin wants changed, gets its own task.

## Next Actions (handoff)

**Tone along an edge (2026-12-13): accepted and planned, not built.** Edwin asked: "I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?" and then "Also, review and suggest if this makes sense and what it should look like." The reading used: tone that sits beside a drawn line and fades away from it, with no closed area. The answer given: it makes sense, because the plugin refuses open lines today and the Outline fade still needs a closed area. The suggestion is a third item in the lasso menu of this plugin, "Edge tone", with the same Tone page, a Side row (one side picked with the arrow pad, or both), a Width row, and one new pattern of short strokes that start at the line. A sketch is at `docs/images/edge-tone-sketch.png`; a quick script drew it, not the plugin's code. Set aside: an option on the current screen (it would have to be switched each time, and Close gaps and Inner shapes mean nothing for an edge), a separate plugin (it would copy the patterns, the Tone layer and Replace), and letting "Tone fill" switch by itself when the lines do not close (an outline with a small gap would get edge tone without warning). Not settled: what Side means for a closed outline (outside or inside), and what "Repeat tone" repeats. The SDK gives the lasso's rectangle (`getLassoRect`) and not its path, so the lasso cannot pick the side. Edwin then asked: "There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)" Six examples on one cloud are at `docs/images/edge-tone-clouds.png`, again drawn by a quick script and not by the plugin's code: lines at 45 degrees, level lines, lines along the edge, the same broken up, short strokes off the edge, and dots. The rule the script used: a spot gets tone when its nearest line lies away from the light; the band is widest where the line faces fully away and ends where the line runs along the light; with a closed outline only the inside gets tone. That rule answers the closed-outline question for a form such as a cloud. Seen in the picture: lines along the edge and dots suit the cloud; lines at 45 degrees look stiff; the short strokes cross in fans where two bumps meet, so that pattern needs a rule that thins strokes in an inward corner; straight lines leave a few stray specks. Still not settled: for a form the arrow points to the light, for a fold the tone lies away from the light, so the row needs one meaning ("the tone goes to the side the arrow points to" covers both). A cloud drawn with an open bottom has no line where its shadow belongs, so tone along edges cannot shade it there. Edwin accepted the suggestion on 2026-12-13 ("Go for it, make it so."), and it is now planned as [[FEAT-0003-Edge-Tone]] with [[TASK-0019-Edge-Tone-Band-And-Its-Fade]], [[TASK-0020-Strokes-Pattern]] and [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]], checked on the device by [[TST-0004-Edge-Tone-On-Device]]; nothing of it is built yet.

**Line styles (2026-12-13): build 0.1.9 is copied to the Supernote and waits to be tried.** Edwin asked on 2026-12-12: "Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?" He answered the proposal on 2026-12-13 with "Go for it, make it so." [[FEAT-0002-Line-Styles]] with [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]] to [[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]], and the fix [[TASK-0018-Round-Zones-For-The-Outline-Fade]], are built as build 0.1.9 (change notes [[CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each]] and [[CHG-20261213-Outline-Fade-Spots-Beside-Slanted-Walls]]). Build 0.1.9 was copied to `MyStyle` on the Supernote on 2026-12-13, after Edwin connected it; the md5 is a28894c6ef9e3ebb19a3aba180622913 on both sides. It replaces the copy of build 0.1.8 there, and it still has to be installed on the Supernote from `MyStyle`. Next is the device run: steps 29 to 34 of [[TST-0002-Tone-Fill-On-Device]] for the fades and Along, then [[TST-0003-Line-Styles-On-Device]]. The first thing to learn is still whether polygons draw cleanly and how fast (Along, and Along with Hand Loose). The Tone page is estimated at 1,286 of 1,365 layout units, so check that it does not scroll. Set aside: lines that swell and taper (geometry lines have one width), a smoother Lit fade (thought of, not built), and changing the 3000-mark limit (open; a drawing of many areas can pass it and the screen then refuses).

**Shading a pipe along its direction (2026-12-12): build 0.1.8 waits to be tried.** Edwin asked: "When I would draw some pipes, I would like to shade the pipes into the direction the pipe goes, how can we do this, is this a common option for other tools?" Six ways were drawn on the Mac: `docs/images/pipe-shading-options.png`. Edwin chose on card 2ffc2c1c0eed: "Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards." He then asked: "Are there other shapes we should enable similarly?" and "I like the lines along the pipe option as well, is this part of the current solution?" Both parts are built. Build 0.1.7 has the Fade shapes "Outline" and "Lit" ([[TASK-0012-Fades-That-Follow-The-Outline]], picture `docs/images/outline-fades.png`). Build 0.1.8 adds the pattern "Along" ([[TASK-0013-Lines-That-Run-Along-The-Walls]], picture `docs/images/along-lines.png`). Build 0.1.8 was copied to `MyStyle` on the Supernote on 2026-12-12, after Edwin connected it; the md5 is 52c9c1596f7db1fb8565c93f2258adbd on both sides. It still has to be installed on the Supernote from `MyStyle`. Build 0.1.7 was never copied. Next: steps 29 to 34 of [[TST-0002-Tone-Fill-On-Device]]. The first thing to learn is the probe Edwin asked for: Along draws each bent line as one polygon, which the plugin has never done on the device. Look whether the lines are clean (not doubled, thicker or filled) and read the times in the log lines starting TFTIME. If polygons look wrong, set `BENT_LINE_AS` in `src/plan.ts` to `'pieces'` and build again. Known rough spots of Lit, seen on the Mac: a hole in the area casts a dark patch with a straight edge, and a wide base away from the light gets a band with a level edge. A smoother Lit was thought of and not built: spread each wall's tone (dark when it faces away from the light) evenly through the area instead of measuring straight away from the light. Other tools that shade along a tube: Adobe Illustrator (a gradient across a stroke), Clip Studio Paint ("contour line paint" between two lines), Ink/Stitch ("contour fill", "guided fill"), Inkscape (hatching by hand along a guide path); no Supernote plugin was found that does it.

Build 0.1.6 followed 0.1.5 on 2026-12-12 ([[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]); install 0.1.6 where the steps below say 0.1.5. It changes one thing: with the outline on another layer than the tone, "Old tone: Replace" removes every straight line on the tone layer inside the area again, tagged or not. The log line now reads "replace: rule all, page has ..." or "replace: rule tagged, page has ...". Step 28 of [[TST-0002-Tone-Fill-On-Device]] checks the separate tone layer; step 20 still checks the outline's own layer. Edwin, 2026-12-12: "Can we make sure that we use the old functionality when the outline is drawn on a different layer than the layer where the tone is stored ... also remove anything inside the selection without the tag?"
Written 2026-12-12 at the end of the session that closed [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]], [[TASK-0009-Solid-Pattern-And-White-Shade]] and [[TASK-0010-Repeat-Tone-Menu-Item]]. It replaces the handoff written after the tidied main screen.

**What was done.**
- Edwin tried builds 0.1.1 to 0.1.4 on his Supernote. His reports are in the decisions below; they led to [[TASK-0005-More-Fades-On-A-Fade-Page]], [[TASK-0006-Tone-Page-And-Named-Values]] and [[TASK-0007-Tidy-The-Main-Screen]], all done. No step of [[TST-0002-Tone-Fill-On-Device]] has an outcome written down yet.
- After a fill with 0.1.4 on the Main Layer, the device log (2026-12-12 18:49) said "5 old marks removed": Replace had deleted his outline. [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]] fixed it: every mark carries the tag `tone-fill` in `userData` and Replace removes only tagged marks.
- Edwin asked for a solid fill, a white shade and a menu item that repeats the last tone. [[TASK-0009-Solid-Pattern-And-White-Shade]] added Solid and White; [[TASK-0010-Repeat-Tone-Menu-Item]] added "Repeat tone" (button id 101). All three are done in code and unit tests, with the device behaviour left to this task.
- Build 0.1.5 (versionCode 5) was made with `npm run build:plugin` and copied with `npm run install:device`. It is in `MyStyle` as `ToneFill.snplg` (md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides). It is not installed until Edwin picks it under Settings → Apps → Plugins → Select Plugin Package.
- 236 unit tests pass. The change notes are [[CHG-20261212-Replace-Removes-Only-Tagged-Tone]], [[CHG-20261212-Solid-Pattern-And-White-Shade]] and [[CHG-20261212-Repeat-Tone-Menu-Item]].
- One fill was timed on the Supernote on 2026-12-12: 800 marks, 55.8 s in all. `SECONDS_PER_MARK` in `src/plan.ts` rests on that one fill ([[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured").

**What has not run.** Nothing of build 0.1.5 has run on the Supernote. Unknown until Edwin tries it: whether `userData` survives in the note (if not, Replace removes nothing); whether pen colour 254 draws opaque white; whether four Pattern buttons and four Shade squares fit; whether Repeat tone starts its fill exactly once and closes by itself; and, from 0.1.4, whether the named values fit under their buttons, whether the sample is quick, whether the clock moves the bar during drawing, and whether the device font shows all eight fade arrows.

**Do next, in this order.**
1. Edwin installs 0.1.5 and runs step 20 of [[TST-0002-Tone-Fill-On-Device]] first. Draw an outline with Smart Straight Line on the Main Layer, lasso it, set Layer to "Main Layer" and Old tone to Replace, and Fill; then lasso it again and Fill with other settings. The outline must stay. Read the device log over USB (`adb logcat -d -s ReactNativeJS | grep replace:`) for the line "replace: page has N elements, M tagged tone-fill, K removed". M above 0 and K equal to the first fill's marks mean the tag survives. M of 0 means `userData` is not kept: record it on [[RISK-0002-Device-Calls-Not-Yet-Run]] and file a task for another way to tell tone from outline.
2. Solid and White, steps 21 to 24: Solid Black and Light grey; solid white over a black area on a layer above (the outline keeps its full width); white dots over dark grey; the Tone page with Solid and with White. Note whether white is opaque.
3. Repeat tone, steps 25 to 27: after a fill, tap "Repeat tone" on another outline; after restarting the Supernote, tap it again (expect the settings screen with "No tone was picked yet. ..."); then try it on an open outline (expect the gap message and the "Settings" button).
4. Then the older steps: 19 and 3 (layout, progress bar, estimate), 14 to 18 (the Fade page and its arrows), and steps 1 to 13. Write each outcome into the Evidence of TST-0002 and tick the boxes above.
5. More timed fills are wanted for `SECONDS_PER_MARK`, and a solid fill is a good one (about 93 marks per 312 x 280 px). `adb logcat -d -s ReactNativeJS | grep TFTIME` reads them. Add each to [[RISK-0001-A-Fill-May-Take-Too-Long]].
6. The README still says the plugin has not been tried on a Supernote. Correct it once the outcomes are written down.

**Edwin's decisions, in his words.**
- "Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)"
- "Make sure to create a project icon"
- "Do not reference the other plugins anywhere in the project apart from in the docs. (there is never a need to disclose did you didn't use something)"
- On the fades, 2026-12-12: "build the corners with the arrow pad, Fade to and round fade (I assume round fade uses light on the sides and dark in the middle (should probably be able to specify the other way around as well, dark on the sides light in the middle?)"
- "Can we also have mirrored fade ..."
- "We probably need multiple pages for this or a different layout of the tone fill settings page?" The fade got a page of its own; the main screen kept its ten rows until build 0.1.3 moved five of them to a Tone page.
- On the Tone page, 2026-12-12: "Suggest first"
- 2026-12-12: "I like the idea of a drawn sample, this sounds more user friendly can you implement this first for me to evaluate? Also, we probably need an apply/cancel button or something like this on the fade and tone pages but would be good to understand what is customary, maybe this is not needed?"
- 2026-12-12, after build 0.1.3: "Can you move the "found ..." to the top of the screen, remove the last fill info, Can we have a button name for the Tone and Fade button, it is now just an arrow, can we have a line above the tone option, can we have a description underneath the Tone and Fade (above the summary) ... I think the summary should move to the right under the Tone and Fade buttons, if we ensure its size to fit the current max button width. Can we remove the Cancel option (x is enough) and can we make sure we use the square dots to show the full progress of all the status messages. Can we have the sample at real size at the top right (same size as the button section for the other rows), Text and title (Sample) to the left?"
- 2026-12-12: "The estimate for the rendering is totally wrong for the sample :)"
- 2026-12-12: "Do the same for the Sample on the Tone and Shade dialogs."
- 2026-12-12, after a fill with build 0.1.4: "I noticed when filling on the main layer that the selected lines are replaced with the tone"
- 2026-12-12: "add a solid fill and a white shade (how does this manifest itself?) Also add a menu option which uses the last picked tone and does not bring up the dialog if this is possible? If that is what is meant by one tap? How useful would it be to enable this in pdfs? (I assume selecting the layer where the selected shape is will simply update the current layer?)"

**Set aside, and why.**
- A fade that follows the outline of any shape. "Round" was read as an ellipse about the middle of the area; the outline-following fade is on `ROADMAP.md` under Later.
- Conical, spiral, diamond and repeating fades. Other drawing tools have them for colour work; they have no use in tone.
- A free fade angle or a dragged fade line. A plugin is not told where the user taps on the page.
- Solid grey as one long back-and-forth line (Solid is now drawn as overlapping lines), tone in PDFs and documents, and a cheaper dot: as before, none is filed.
- Apply and Cancel buttons on the Tone and Fade pages. Settings pages on the Supernote apply each change at once; to be added if Edwin misses a way to undo a page's changes.
- Drawing the marks in several smaller calls so that the progress bar is true during drawing. It changes how the device is called and may be slower; for now a clock moves the bar.

**Not done.** Nothing is pushed and there is no GitHub repo; both wait for Edwin's word. The feature has had no independent review; that is due when it reaches done.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> FEAT-0001, Fade row ("None, Left, Right, Up, Down"): what shall I build for the fade?
> → Accept — option 3: Corners, "Fade to" and round fade: All three now. The round fade (lighter toward the middle or toward the edge) is tried on the Mac first, because lines cut off along a circle may look ragged.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> Which pipe shading should Tone Fill get? The picture pipes.png (open on the Mac) shows each as a numbered panel.
> → Accept — option 3: Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards.
