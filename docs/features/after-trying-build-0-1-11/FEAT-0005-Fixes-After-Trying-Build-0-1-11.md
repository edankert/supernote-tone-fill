---
type: "[[feature]]"
id: FEAT-0005
title: "After trying build 0.1.11: presets that stay chosen, a picture for each lasso item, samples that show the light, taps that answer at once, settings that are kept, a Shading page built on the light, and the name Shape tone"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, after trying build 0.1.11, on Edge tone: \"The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes.\"", "Edwin, 2026-12-14, on Edge tone: \"The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better\"", "Edwin, 2026-12-14, on Edge tone: \"it needs its own distinct icon\"", "Edwin, 2026-12-14, on Edge tone: \"it takes significant amounts of time changing an option. (probably because it needs to redraw the sample?)\"", "Edwin, 2026-12-14, on Edge tone: \"I don't think the shadow options are saved between opening of the page\"", "Edwin, 2026-12-14, on Edge tone: \"the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)\"", "Edwin, 2026-12-14, on Tone fill: \"Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?\"", "Edwin, 2026-12-14, on Tone fill: \"Why are the light options not possible when chosing a certain shape?\"", "Edwin, 2026-12-14, on Tone fill: \"The end result seems to be the same as selected, not sure if I had it wrong with the edge tone option?\"", "Edwin, 2026-12-14, on Tone fill: \"the sample is not very clear, suggest how to make this better\"", "Edwin, 2026-12-14, on Tone fill: \"quite slow\"", "Edwin, 2026-12-14, on Tone fill (his \"Shape Tone\"): \"distinct icon\"", "Edwin, 2026-12-14: \"Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.\"", "Edwin, 2026-12-14, on the suggested Shading row: \"Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest.\"", "Edwin, 2026-12-14: \"Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rebuild the Fade page around the light (a Shading row of None, Flat and Form in place of the Shape list, the light pad always available, Mirrored and Round removed): \"Yes, build it (Recommended)\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rename 'Tone fill' to 'Shape tone': \"Rename to 'Shape tone'\""]
goal: "After Edwin tried build 0.1.11 on his Supernote, the screens behave as he expected: a preset stays chosen when the pattern changes, each lasso item has its own picture and Repeat tone is gone, the samples show what Fill will draw with the light, a tap shows at once, the settings are kept between runs of the plugin if the Supernote allows it, the Fade page becomes a Shading page (None, Flat, Form) built on the one light, and the lasso item Tone fill is named Shape tone."
requirements: []
tasks: ["[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]", "[[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]", "[[TASK-0031-The-Shading-Page]]", "[[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]", "[[TASK-0050-One-Tap-Counts-Once-In-The-Device-Log]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5), clean context; round 2: one independent-reviewer session (claude-opus-5-5), clean context, its own git worktree"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "2"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# After trying build 0.1.11: presets that stay chosen, a picture for each lasso item, samples that show the light, taps that answer at once, settings that are kept, a Shading page built on the light, and the name Shape tone

## Goal
Edwin tried build 0.1.11 on his Supernote on 2026-12-14 and listed what felt wrong. This feature fixes what he settled, in eight tasks. A preset on the Tone page stays chosen when the pattern changes. "Shape tone" and "Edge tone" each get their own picture in the lasso menu, and "Repeat tone" is removed. The samples show a small scene shaded by the real code with the light, so they look like what Fill draws. A tap on a choice shows at once, and the slow work runs after it. The settings are kept between runs of the plugin's code, if the Supernote offers a way to store them.

Three more tasks answer his questions about the Fade page and his name for the first lasso item. The Fade page becomes a Shading page: None, Flat or Form, shaded from the one light, with Reach, Boundary and Core for Flat and Form alike. The lasso item "Tone fill" is named "Shape tone". See "Decided: the Shading page and the name Shape tone".

## What Edwin said
> [!quote] As reported: Edwin, 2026-12-14, after trying build 0.1.11 on the Supernote
> I think we have some issues
> Edge Tone
> - The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes.
> - The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better
> - it needs its own distinct icon
> - it takes significant amounts of time changing an option. (probably because it needs to redraw the sample?)
> - I don't think the shadow options are saved between opening of the page
> - the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)
> Shape Tone
> - Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?
> - Why are the light options not possible when chosing a certain shape?
> - The end result seems to be the same as selected, not sure if I had it wrong with the edge tone option?
> - the sample is not very clear, suggest how to make this better
> - quite slow
> - distinct icon
> Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.

"Shape Tone" is his word for the lasso item "Tone fill".

## What the device log showed
The coordinator read the Supernote's log over USB on 2026-12-14. It held one fill, made at 09:25 with build 0.1.11:

| Step | Time |
| --- | --- |
| Reading the page's elements (`getElements`) | 7,254 ms |
| Removing 181 old marks (`deleteElements`) | 2,918 ms |
| Making 316 straight lines | 1,791 ms (5.7 ms each) |
| Inserting 316 straight lines | 22,978 ms (72.7 ms each) |
| Reloading the note (`reloadFile`) | 987 ms |
| The whole fill | 36,182 ms |

The Replace line said: rule all, the page has 5,931 elements, 841 tagged tone-fill, 181 removed. So the device calls work, and the `tone-fill` tag in `userData` is kept in the note. Inserting took 23 of the 36 seconds. The screen's own timings (the log lines starting "TFTIME screen:") were no longer in the log, so the log does not show what made a tap slow. The figures are on [[RISK-0001-A-Fill-May-Take-Too-Long]] and [[RISK-0002-Device-Calls-Not-Yet-Run]].

## What the code shows
- **Fill draws what was chosen.** In `App.tsx` the marks Fill draws come from `edgeLines` on the band that `findEdgeBand` found with the light, Shadow, Width, Boundary and Core, and `drawTone` gets those marks. What differs is the sample: `edgeSampleBand` in `src/plan.ts` always shows tone under a level line, whatever the light. So Edge tone's sample cannot show what the light does, and Fill's result looks different from it.
- **The settings live in the module's memory only** (`rememberedSettings` and `rememberedEdge` in `src/plan.ts`). Every Shadow choice goes through `rememberSettings` or `rememberEdgeSettings`, so within one run of the plugin's code they are kept. If Edwin saw them reset, the Supernote loaded the plugin's code again between openings. Which happened is not known.
- **All three lasso items have the same picture.** `index.js` registers them with `assets/icon.png`.
- **A preset shows as chosen only while Pattern, Hand and "Toward the light" all equal its values** (`STYLE_CHOICES` and `styleOf` in `src/plan.ts`). So changing Pattern clears it, except for Plain, which matches any pattern.
- **Every tap works out everything again.** The `useMemo` blocks in `App.tsx` that find the area or band and make all its marks run in the same render as the tap, on every page, before the screen can show the tapped choice.

## Terms used in this feature
- **Preset**: one of Plain, Clean lines, Etching and Loose pen. One tap sets Pattern, Hand and "Toward the light". Today's Style row.
- **Sample scene**: the small drawing in the sample box: outlines the sample draws itself, with tone made by the real code.
- **Sun mark**: a small sun drawn at the sample box's edge, on the side the light comes from.
- **The plugin's code is loaded**: the Supernote starts the plugin's JavaScript. Everything kept in memory starts again from the defaults then.

## Scope
Eight tasks, built one after another in this order. Each changes `src/tone.ts`, `src/plan.ts` or `App.tsx`, so each starts when the one before is done. All eight tasks are built and done. What still waits is part of the device run, listed in each criterion marked [~] under Acceptance.

1. [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]: the Style row becomes the Preset row. A preset stays chosen when the pattern changes, and is cleared by a change of Hand or "Toward the light".
2. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]: a picture of its own for "Tone fill" and for "Edge tone"; "Repeat tone" and the code only it uses are removed.
3. [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]: Edge tone's sample shows a ball and a bent line shaded with the light; Shape tone's shows a ball and a flat rectangle. One function in `src/plan.ts` gives the marks Fill draws, and a unit test shows that every shadow choice changes them.
4. [[TASK-0028-A-Tap-Answers-At-Once]]: a tap shows at once; the sub-pages work out only the sample; the whole fill's marks are worked out on the main screen; every step writes a timing line to the device log; the fill time estimate takes the measured figures.
5. [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]: find a way to keep a small text between runs of the plugin's code, and if a documented one exists, save every setting with it.
6. [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]: the straight fade and the round fade in `src/tone.ts` take Reach, Boundary and Core, as the Lit fade does. A picture, `docs/images/flat-shading.png`, sets Flat beside Form.
7. [[TASK-0031-The-Shading-Page]]: the Fade page becomes the Shading page, with the rows Shading (None, Flat, Form), Light, "Fades toward", "Fade to", Boundary, Reach and Core. The Direction pad and Mirrored leave the screen.
8. [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]: the lasso item, its screen title, the README and the screen texts say "Shape tone"; the plugin stays "Tone Fill".

Not in this feature:
- Removing the mirrored fade's maths from `src/tone.ts`. It leaves the screen only.
- Faster inserting of marks. Inserting is the device's own call and takes 73 ms a mark; nothing here changes it.
- A new device test note. Each task writes its device steps into the device tests that exist: [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].

## Decided: the Shading page and the name Shape tone
Edwin asked two questions about Tone fill's Fade page: "Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?" and "Why are the light options not possible when chosing a certain shape?"

The coordinator suggested a Shading row with three choices, None, Flat and Form, in place of the Shape list, with the one light pad always available. Edwin then asked two more questions:
- "Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest."
- "Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?"

On cockpit card 776d9fb72571 he answered "Yes, build it (Recommended)" to rebuilding the Fade page around the light. He answered "Rename to 'Shape tone'" to renaming the lasso item. Both answers are in [[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Decision record".

The card's wording came before his two later questions. The coordinator told Edwin that a yes now means the widened suggestion, and Edwin confirmed that reading on 2026-12-14, after the planning had started: "go for it make it so with the new flat lid from the front option as well." What is built:
- **Flat** treats the area as one flat surface. With a side light it is the straight fade, lightest on the light's side. With the light at Front it shades in rings around the middle, as today's Round fade.
- **Form** lets the shadow follow the outline: today's Lit fade with a side light, and Lit with Front.
- Light, "Fade to", Boundary, Reach and Core act on Flat and Form alike. "Fades toward" applies whenever the light is at Front.
- Only Mirrored leaves the screen. Round stays, as Flat with Front.
- The lasso item, its screen title and the README say "Shape tone". The plugin itself stays "Tone Fill".

## Acceptance
- [x] The Tone page's first row is named "Preset" on both screens, and its text says it is a preset and what one tap sets. Evidence: unit test 'names the row Preset on both screens, and its text says it is a preset and what one tap sets'.
- [x] After a tap on a preset, changing Pattern leaves it shown as chosen; changing Hand or "Toward the light" clears it. Evidence: unit tests 'keeps each preset chosen through every pattern change of Shape tone', 'clears the chosen preset when Hand is changed by hand' and 'clears the chosen preset when "Toward the light" is changed by hand'.
- [x] The lasso menu shows two items of this plugin, "Shape tone" and "Edge tone", each with a picture of its own; "Repeat tone" is gone. Evidence: unit test 'registers two lasso items in index.js, each with a picture of its own, and unregisters 101 when the code loads' (`__tests__/plan.test.ts`, line 491). On the tablet [[TST-0006-Install-Published-Release-On-Device]] Evidence of 2026-12-15 22:52 records the two names and no "Repeat tone", but not the two pictures. Reworded 2026-12-17 after the review: the pictures themselves were not recorded as seen. On 2026-12-17 [[TST-0002-Tone-Fill-On-Device]] steps 13 and 26 passed on the tablet, read from screenshots: "Shape tone" shows a circle hatched with slanted lines and "Edge tone" a bent line with short strokes inside its bend, before and after a restart, and there is no "Repeat tone".
- [x] Edge tone's sample shows a ball and a bent line, with tone on the side away from the light, and a sun mark on the side the light comes from; turning the light turns the shading. Evidence: unit tests 'puts Edge tone's Form tone inside the ball on the side away from the light, for ↖, → and ↓' (`__tests__/plan.test.ts`, line 2437), 'turns the tone with the light: each light gives other marks' (line 2480) and 'puts the sun at the corner or side the light comes from, or in the middle for Front, wholly inside the box' (line 2497). Reworded 2026-12-17 after the review: the earlier citation of [[TST-0002-Tone-Fill-On-Device]] steps 49 and 50 was wrong, because those steps now check the Background rows, not the sample. On 2026-12-17 a screenshot of Edge tone's screen on the tablet, taken in [[TST-0002-Tone-Fill-On-Device]] step 26 with the light at ↖ and Shadow Form, shows the sun in the top left corner of the sample, the ball toned on its lower right, and strokes inside the bent line. Turning the light was not tried on the tablet; the unit test above covers it.
- [x] Shape tone's sample shows a ball and a flat rectangle with the tone and its shading; the sun mark shows for Flat and Form only ([[TASK-0031-The-Shading-Page]]). Evidence: unit tests 'puts Shape tone's tone on both the ball and the rectangle, for every pattern and every choice of Shading' (`__tests__/plan.test.ts`, line 2532) and 'shows the sun in Shape tone only with Flat and Form (since TASK-0031)' (line 2525). Reworded 2026-12-17 after the review: the earlier citation of [[TST-0002-Tone-Fill-On-Device]] step 51 was wrong, because that step checks the Background rows. On 2026-12-17 [[TST-0002-Tone-Fill-On-Device]] step 19 passed on the tablet (Edwin: "all refresh within a decent amount of time and the sun is visible correctly"), and the screenshot of step 26 shows the sample with Shading None: the ball and the rectangle hatched, no sun.
- [x] A unit test shows that changing each of the light, Shadow, Width, Boundary and Core changes the marks Fill draws. Evidence: unit tests 'fillMarks: in Edge tone, each of the light, Shadow, Width, Boundary and Core changes the marks Fill draws' and 'fillMarks: in Shape tone with Form, each of the light, Boundary, Reach and Core changes the marks Fill draws'.
- [~] A tap on any choice shows as chosen at once, on the main screen and on the Tone, Shading and Shadow pages. Evidence: the unit tests in the describe block 'A tap answers at once (TASK-0028)' (`__tests__/plan.test.ts`, from line 2639). Whether a tap shows at once on the tablet can be read only on the tablet. Reworded 2026-12-17 after the review: no device reading of a tap was recorded. On 2026-12-17 [[TST-0002-Tone-Fill-On-Device]] step 35 ran on the tablet and failed in part. On the Tone page 30 taps took 192 to 417 ms to their result, and on the Shading page 38 taps a median of 315 ms. On Shape tone's main screen, Close gaps and Inner shapes turn black only after the closed area is found again, 1.6 to 2.7 s. Cut from this feature to 1.0.1: [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]] for Shape tone, and [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] for Edge tone on a long line, where the band blocks taps the same way.
- [x] The device log shows a timing line for each step of the screen, one when the plugin's code is loaded and one at each opening. Evidence: unit test 'writes the load, open and tap lines for the device log' (`__tests__/plan.test.ts`, line 2954). Reworded 2026-12-17 after the review: the earlier note said the load, open and screen lines were read from the tablet's log in [[TST-0002-Tone-Fill-On-Device]] steps 46 and 49. Those steps read the fill's own lines, and no document records a reading of the load, open or screen lines. On 2026-12-17 the tablet's log held all three kinds: "TFTIME load: plugin code loaded, id 1797518435538" at 14:40:36, after the restart of [[TST-0002-Tone-Fill-On-Device]] step 26; "TFTIME open: Shape tone, code id 1797518435538, loaded 128 s ago, settings ..." at 14:42:43 and "TFTIME open: Edge tone, ... loaded 164 s ago" at 14:43:19; and the "screen:" lines of step 35 (TST-0002 Evidence).
- [x] The settings of both screens are kept between runs of the plugin's code, or [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]'s Outcome says why they cannot be. Evidence: [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] Outcome: no documented call keeps a small text, so nothing is stored. The README says so under "Limits": "The light is one setting for all notes. The plugin forgets it, with every other setting, when the Supernote restarts the plugin." (corrected 2026-12-17: the note called this a "limit line" about settings, and a reviewer could not find one by that name; it is that bullet). Unit test 'remembers the shading and the fade with the other choices' covers the memory within a run.
- [x] Reach, Boundary and Core change the straight and the round fade as they change Lit; without them every mark is as before ([[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]). Evidence: the describe block 'Reach, Boundary and Core on the straight and the round fade (TASK-0030)' in __tests__/tone.test.ts (11 tests, including 'with PLAIN_PROFILE the straight and round fades draw mark for mark what they draw without a profile'). The straight and round fades are now Flat on the Shading page.
- [x] The main screen's second row and its page are named "Shading". The page's rows are Shading (None, Flat, Form), Light, "Fades toward", "Fade to", Boundary, Reach and Core; there is no Direction pad and no Mirrored. Evidence: unit test 'The Shading page (TASK-0031)'. Reworded 2026-12-17 after the review: the row list lacked "Background covers", which [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]] later put last on the page, under Core, and the earlier citation of [[TST-0002-Tone-Fill-On-Device]] step 51 was wrong, because that step checks the Background rows. The page's rows are now Shading, Light, "Fades toward", "Fade to", Boundary, Reach, Core and "Background covers".
- [x] Under None every row of the Shading page but Shading is greyed. Under Flat and Form, Light, "Fade to", Boundary, Reach and Core apply, and "Fades toward" applies with the light at Front. Evidence: unit test 'fadeRowApplies: Shading always; under None nothing else; under Flat and Form all but "Fades toward", which needs Front'; on the tablet [[TST-0002-Tone-Fill-On-Device]] step 52 (Edwin: "Step 52 is correct"), which checks one of those rows, "Background covers", greyed out with Shading None; that the other rows grey out rests on the unit test (checked again 2026-12-17 before round 2). Step 51's fill logged "shading=flat light=upLeft", so criterion 13's tablet sight of Flat with ↖ is a real fill.
- [x] Flat with a side light shades straight across the area, lightest on the light's side; Flat with Front shades in rings around the middle; Form shades as Lit did, with the light and with Front. Evidence: unit tests 'draws Flat with ↖ as the straight fade toward ↖, and Flat with Front as the round fade, with the same profile' and 'draws Form with Reach All, Soft and no Core mark for mark as the old Lit and Outline fades'; Flat with ↖ was seen on the tablet in [[TST-0002-Tone-Fill-On-Device]] step 51.
- [x] The Shading page fits the screen without "▼ More below". Evidence: [[TST-0002-Tone-Fill-On-Device]] step 53 (Edwin, 2026-12-15: "There is no scroll on the pages anymore"); unit test 'The Shading page (TASK-0031)'.
- [x] The lasso menu shows "Shape tone" and "Edge tone"; the screen's title says "Shape tone"; the plugin is still listed as "Tone Fill"; Replace still removes tone drawn by earlier builds. Evidence: [[TST-0006-Install-Published-Release-On-Device]] Evidence of 2026-12-15 (the plugin page showed Tone Fill 1.0.0; the menu showed "Shape tone" and "Edge tone"); unit test 'keeps the tag on drawn marks, so Replace still finds tone drawn by earlier builds'.

## Verification
- [[TST-0001-Unit-Tests]]: the screen's rules, run with `npm test`. Each task adds its tests to `__tests__/plan.test.ts` (and `__tests__/tone.test.ts` where it changes `src/tone.ts`).
- [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]: the device steps, on Edwin's Supernote. The task that changes a behaviour writes its steps there.
- `docs/images/samples-after-device-run.png`: both samples at several lights and settings, beside build 0.1.11's, made with the real code by [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]].
- `docs/images/flat-shading.png`: Flat beside Form on a rectangle, a ball and an L-shaped pipe, with a side light and with Front, Soft, Hard and Core, made with the real code by [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]].

The tasks stay `doing` after they are built until their device steps have run, as in [[FEAT-0004-Shadows-And-The-Light]].

Full run before review round 2, 2026-12-17, after [[TASK-0050-One-Tap-Counts-Once-In-The-Device-Log]]: `npm test`, 5 suites, 558 tests passed; `npx tsc --noEmit` clean.

## Assumptions
Each is the reading Edwin's words most directly support. He can dispute any of them.
- **"Do not get cleared when the pattern changes"** means a preset stays chosen while the pattern changes, and a change of Hand or "Toward the light" by hand clears it (coordinator). How it is kept is the planner's choice: see [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]], "Why the preset is remembered".
- **"Repeat tone" is removed** (coordinator). It repeats whichever screen was used last, and nothing on the menu says which. Edwin wrote "probably needs to be removed".
- **The new samples answer Edwin's "Review and suggest how to make this better"** (coordinator). They are built, not only suggested. Edwin judges them in the picture and on the device.
- **The fill time estimate follows the one fill of 2026-12-14** (coordinator), including the part that does not grow with the marks (planner; see [[TASK-0028-A-Tap-Answers-At-Once]]).
- **Edwin's "Yes, build it" means the widened suggestion** (coordinator): Boundary, Reach and Core act on Flat and Form, and Flat with Front shades in rings from the middle, so only Mirrored leaves the screen. The coordinator told Edwin so after he answered the card.
- **The main row "Fade" and its page are named "Shading"** (coordinator).
- **Reach is one value for Flat and Form, and starts on Half** (coordinator). So a fresh Flat fill with Soft shades the half of the area away from the light, until Reach is set to All.
- **The setting is named `shading`, with the values 'none', 'flat' and 'form'**, and `fadeDirection` goes (planner; [[TASK-0031-The-Shading-Page]]).
- **The rename comes last** (planner), so it runs over the texts [[TASK-0031-The-Shading-Page]] rewrites.

## Review
**Independent review, round 1 (2026-12-17):** two reviewers, each an independent-reviewer session on claude-opus-5-5 with a clean context, on the same packet. Combined verdict: changes-requested, because claims were refuted.

Claims, combined:
- **Refuted, wrong device evidence (both reviewers).** Criteria 4 (Edge tone's sample), 5 (Shape tone's sample) and 11 (the Shading page's rows) cited [[TST-0002-Tone-Fill-On-Device]] steps 49 to 51 as the device sight of the samples and the page. Since [[TASK-0046-Device-Checks-Cut-To-What-Only-The-Tablet-Shows]] those steps check the Background rows, not the samples.
- **Refuted, no reading anywhere (both reviewers).** Criterion 8 said the load, open and screen TFTIME lines were read from the tablet's log in steps 46 and 49. A search of `docs/` finds no recorded reading of those lines.
- **Not checked on the device.** Criterion 3 (the menu pictures): [[TST-0006-Install-Published-Release-On-Device]] Evidence records the two names, not the pictures. Criterion 7 (a tap answers at once): nothing records a tap read on the tablet.
- **Holds.** Criteria 1, 2, 6, 10 and 12 to 15 held for the reviewers by their unit tests and notes. The review did not test criteria 12 and 13 against the device, and they cite [[TST-0002-Tone-Fill-On-Device]] steps 52 and 51 in the same way as the refuted ones; step 52 now checks the "Background covers" row. Check them before round 2.
- **Other observations.** Criterion 9 said the README keeps a "limit line" about settings; reviewer A could not find it. It is the bullet under "Limits" that says the plugin forgets every setting when the Supernote restarts it. Criterion 11's row list lacked "Background covers". The Scope sentence "tasks 6 to 8 are planned" was stale.
- **Finding to fix before round 2.** In `App.tsx` around lines 937 to 940, a tap on a preset in Edge tone makes two state updates: `pickPreset(v)`, then `changeEdge(...)`. Each one logs a tap, so one tap counts twice in the "tap to result" line of the device log. That is code this feature changed, so it is fixed here, not filed (QUALITY.md, "A finding is fixed in the feature that caused it"). Not fixed in this close-out, which changes no code.

What was independent: a fresh context and a separate session for each reviewer. What was not: both ran on the same model as the author's work.

What I changed in this note on 2026-12-17: criteria 3, 4, 5, 7, 8 and 11 now cite the unit tests that hold them and, for 3, 4, 5, 7 and 8, are marked [~] with the device step that waits. [[TST-0002-Tone-Fill-On-Device]] steps 19 and 35 are back in its `hand_steps`, and [[TASK-0046-Device-Checks-Cut-To-What-Only-The-Tablet-Shows]] says so in its Outcome. Criterion 9 and the Scope sentence are corrected. The feature stays `doing`; round 2 checks the fix to the double tap count and the rewritten criteria.

**Fixed before round 2 (2026-12-17):**
- The double tap count: one tap on Edge tone's Style or Pattern row now counts once in the "tap to result" line ([[TASK-0050-One-Tap-Counts-Once-In-The-Device-Log]]; `oneTap`, `noteTap` and `tapsWaitingCount` in `src/plan.ts`, with a test that fails when one tap is counted twice).
- Criteria 3, 4, 5 and 8 now cite the tablet run of 2026-12-17 ([[TST-0002-Tone-Fill-On-Device]] steps 13, 19, 26 and 35, and the log read after the restart, which holds the load and open lines). Criterion 7 ran on the tablet in step 35 and failed in part: Shape tone's Close gaps and Inner shapes answer late. It is marked [~], cut to 1.0.1 as [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]] and [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]].
- Criterion 12's tablet evidence says that step 52 checks one of the rows, and criterion 13's tablet fill was checked in the log ("shading=flat light=upLeft").

**Independent review, round 2 (2026-12-17):** one independent-reviewer session (claude-opus-5-5), clean context, its own worktree, on the round-two packet (round one's Review and the source diff since 3a6cb48). Verdict: approved. The double tap count is fixed: with `noteTap` made to ignore the tap's time, the new test failed (expected 1 tap, received 2), and it passed again when restored. Criteria 4, 5, 8 and 11 no longer cite the wrong device steps, criterion 3 is evidenced from screenshots, and criteria 12 and 13 hold. Criterion 7 stays [~], cut to 1.0.1 ([[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]], [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]); the reviewer called it recorded honestly and the author's call. It noted that step 26's Evidence did not describe Edge tone's sample, which criterion 4 cites; that description is now in [[TST-0002-Tone-Fill-On-Device]] Evidence.

## Open questions for Edwin (none blocks the work)
1. Is it right to remove "Repeat tone"? It is built as removed.
2. Did you restart the Supernote, or close the note, between the openings where the shadow options seemed lost? The log lines of [[TASK-0028-A-Tap-Answers-At-Once]] will show it on the next run either way.
3. Reach starts on Half for Flat as for Form, so a fresh Flat fill shades only the half of the area away from the light. Would you rather Flat start on All? It is built as Half.
4. If the Supernote keeps showing "Tone fill" for the renamed item, may a later build unregister the old item first ([[TASK-0032-Tone-Fill-Renamed-Shape-Tone]], step 8)?

## Constraints every task carries
- Only the coordinator builds, with `npm run build:plugin`, never `./buildPlugin.sh` alone; copies with `npm run install:device`; and tells Edwin the version.
- Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts.
- The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool".
- No temporary scripts in the repo. Pictures and measurements are made by a script outside the repo that imports the real code.
- Every row text is within `ROW_DESCRIPTION_MAX` (85 characters).

## Impact analysis
2026-12-14. There are no `REQ-*` or `ADR-*` notes in this project, so no requirement can conflict. Checked against [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0002-Line-Styles]], [[FEAT-0003-Edge-Tone]] and [[FEAT-0004-Shadows-And-The-Light]], which own the same files:
- **Repeat tone** is part of FEAT-0001 ("Repeat tone", and an Acceptance line), FEAT-0003 (it repeats Edge tone too) and FEAT-0004 (it reads the light). Removing it contradicts all three. Edwin's "probably needs to be removed" and the coordinator's decision resolve it; [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] rewrites those notes to what is true now. The finished [[TASK-0010-Repeat-Tone-Menu-Item]] keeps its history.
- **The Style row** of FEAT-0002 ([[TASK-0016-Style-Row]]) shows a style only while all three rows match. [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]] changes that, as Edwin asked, and rewrites FEAT-0002's text and the README.
- **Edge tone's sample** ignores the light by FEAT-0004's design ([[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]], step 20, an assumption there). Edwin's report overrules that assumption; [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]] replaces it.
- **"Settings are lost when the plugin restarts"** is a known limit of FEAT-0004 and the README. [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] rewrites it if it builds a store.

Checked again on 2026-12-14 for [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]] to [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]:
- **Mirrored** was Edwin's own request of 2026-12-12 ("Can we also have mirrored fade ...", [[TASK-0005-More-Fades-On-A-Fade-Page]]). Removing it from the screen contradicts [[FEAT-0001-Tone-Fill-First-Version]]'s Fade table and an acceptance line. The card he answered on 2026-12-14 named Mirrored's removal, and he said yes. [[TASK-0031-The-Shading-Page]] rewrites FEAT-0001 to what is true now.
- **Boundary, Reach and Core for Lit only** is the design of [[FEAT-0004-Shadows-And-The-Light]] and [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]. Edwin's question about Flat overrules it. TASK-0030 widens the maths; TASK-0031 adds one pointer sentence to FEAT-0004.
- **The name "Tone fill"** is in the README, the device tests and every feature note's acceptance lines. [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]] rewrites the live ones; finished notes and change notes keep their history. The `userData` tag 'tone-fill' is not renamed, so Replace still finds old tone.

No conflict needs Edwin's decision beyond the assumptions above.

## Risks
Risk scan, 2026-12-14:
- [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] may add a new storage surface: a file or store the plugin writes outside the note. That task says what it is, and opens a `RISK-*` note if it builds one.
- [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removes a registered lasso button (id 101). A Supernote that keeps buttons by id might still show it; the task checks for an unregister call.
- [[TASK-0028-A-Tap-Answers-At-Once]] changes the fill time estimate. It is covered by [[RISK-0001-A-Fill-May-Take-Too-Long]].
- No new dependency, permission or environment variable is planned. A store that needs one is out of scope for TASK-0029.
- [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]] gives button id 100 a new name. The plugin API does not say whether a Supernote takes a new name for an id it knows. The task's device step finds out; the answer goes on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]] and [[TASK-0031-The-Shading-Page]] add no dependency, configuration, path or long-running step. A Flat fill at Reach Half draws fewer marks than a full fade, so no fill gets slower ([[RISK-0001-A-Fill-May-Take-Too-Long]]).

## Links
- Plan: `docs/features/after-trying-build-0-1-11/plan/PLAN.md`
- The device run: [[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Next Actions (handoff)", the paragraph "Build 0.1.11 tried on the Supernote (2026-12-14)"
