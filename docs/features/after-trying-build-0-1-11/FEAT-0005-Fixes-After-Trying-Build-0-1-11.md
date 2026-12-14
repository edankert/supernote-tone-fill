---
type: "[[feature]]"
id: FEAT-0005
title: "After trying build 0.1.11: presets that stay chosen, a picture for each lasso item, samples that show the light, taps that answer at once, and settings that are kept"
status: doing
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.11, on Edge tone: \"The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes.\"", "Edwin, 2026-12-14, on Edge tone: \"The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better\"", "Edwin, 2026-12-14, on Edge tone: \"it needs its own distinct icon\"", "Edwin, 2026-12-14, on Edge tone: \"it takes significant amounts of time changing an option. (probably because it needs to redraw the sample?)\"", "Edwin, 2026-12-14, on Edge tone: \"I don't think the shadow options are saved between opening of the page\"", "Edwin, 2026-12-14, on Edge tone: \"the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)\"", "Edwin, 2026-12-14, on Tone fill: \"Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?\"", "Edwin, 2026-12-14, on Tone fill: \"Why are the light options not possible when chosing a certain shape?\"", "Edwin, 2026-12-14, on Tone fill: \"The end result seems to be the same as selected, not sure if I had it wrong with the edge tone option?\"", "Edwin, 2026-12-14, on Tone fill: \"the sample is not very clear, suggest how to make this better\"", "Edwin, 2026-12-14, on Tone fill: \"quite slow\"", "Edwin, 2026-12-14, on Tone fill (his \"Shape Tone\"): \"distinct icon\"", "Edwin, 2026-12-14: \"Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.\""]
goal: "After Edwin tried build 0.1.11 on his Supernote, the screens behave as he expected: a preset stays chosen when the pattern changes, each lasso item has its own picture and Repeat tone is gone, the samples show what Fill will draw with the light, a tap shows at once, and the settings are kept between runs of the plugin if the Supernote allows it."
requirements: []
tasks: ["[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# After trying build 0.1.11: presets that stay chosen, a picture for each lasso item, samples that show the light, taps that answer at once, and settings that are kept

## Goal
Edwin tried build 0.1.11 on his Supernote on 2026-12-14 and listed what felt wrong. This feature fixes the five things that are settled. A preset on the Tone page stays chosen when the pattern changes. "Tone fill" and "Edge tone" each get their own picture in the lasso menu, and "Repeat tone" is removed. The samples show a small scene shaded by the real code with the light, so they look like what Fill draws. A tap on a choice shows at once, and the slow work runs after it. The settings are kept between runs of the plugin's code, if the Supernote offers a way to store them.

His Fade page questions are not planned. A suggestion for them waits for his answer (see "Waiting for Edwin: the Fade page").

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
Five tasks, built one after another in this order. Each changes `src/plan.ts` or `App.tsx`, so each starts when the one before is done.

1. [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]: the Style row becomes the Preset row. A preset stays chosen when the pattern changes, and is cleared by a change of Hand or "Toward the light".
2. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]: a picture of its own for "Tone fill" and for "Edge tone"; "Repeat tone" and the code only it uses are removed.
3. [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]: Edge tone's sample shows a ball and a bent line shaded with the light; Tone fill's shows a ball and a flat rectangle. One function in `src/plan.ts` gives the marks Fill draws, and a unit test shows that every shadow choice changes them.
4. [[TASK-0028-A-Tap-Answers-At-Once]]: a tap shows at once; the sub-pages work out only the sample; the whole fill's marks are worked out on the main screen; every step writes a timing line to the device log; the fill time estimate takes the measured figures.
5. [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]: find a way to keep a small text between runs of the plugin's code, and if a documented one exists, save every setting with it.

Not in this feature:
- Any change to the Fade page's rows (see "Waiting for Edwin: the Fade page").
- Faster inserting of marks. Inserting is the device's own call and takes 73 ms a mark; nothing here changes it.
- A new device test note. Each task writes its device steps into the device tests that exist: [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].

## Waiting for Edwin: the Fade page
Edwin asked two questions about Tone fill's Fade page: "Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?" and "Why are the light options not possible when chosing a certain shape?"

The coordinator suggests an answer, and Edwin has not replied to it. The Shape list (None, Straight, Mirrored, Round, Lit) would be replaced by a Shading row with three choices: None, Flat and Form. The one light pad would always be available. Mirrored and Round would go, because Form, shading by the area's own outline, covers them. No task is planned for it until Edwin answers.

## Acceptance
- [ ] The Tone page's first row is named "Preset" on both screens, and its text says it is a preset and what one tap sets.
- [ ] After a tap on a preset, changing Pattern leaves it shown as chosen; changing Hand or "Toward the light" clears it.
- [ ] The lasso menu shows two items of this plugin, "Tone fill" and "Edge tone", each with a picture of its own; "Repeat tone" is gone.
- [ ] Edge tone's sample shows a ball and a bent line, with tone on the side away from the light, and a sun mark on the side the light comes from; turning the light turns the shading.
- [ ] Tone fill's sample shows a ball and a flat rectangle with the tone and its fade; the sun mark shows for the Lit fade only.
- [ ] A unit test shows that changing each of the light, Shadow, Width, Boundary and Core changes the marks Fill draws.
- [ ] A tap on any choice shows as chosen at once, on the main screen and on the Tone, Fade and Shadow pages.
- [ ] The device log shows a timing line for each step of the screen, one when the plugin's code is loaded and one at each opening.
- [ ] The settings of both screens are kept between runs of the plugin's code, or [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]'s Outcome says why they cannot be.

## Verification
- [[TST-0001-Unit-Tests]]: the screen's rules, run with `npm test`. Each task adds its tests to `__tests__/plan.test.ts` (and `__tests__/tone.test.ts` where it changes `src/tone.ts`).
- [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]: the device steps, on Edwin's Supernote. The task that changes a behaviour writes its steps there.
- `docs/images/samples-after-device-run.png`: both samples at several lights and settings, beside build 0.1.11's, made with the real code by [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]].

The tasks stay `doing` after they are built until their device steps have run, as in [[FEAT-0004-Shadows-And-The-Light]].

## Assumptions
Each is the reading Edwin's words most directly support. He can dispute any of them.
- **"Do not get cleared when the pattern changes"** means a preset stays chosen while the pattern changes, and a change of Hand or "Toward the light" by hand clears it (coordinator). How it is kept is the planner's choice: see [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]], "Why the preset is remembered".
- **"Repeat tone" is removed** (coordinator). It repeats whichever screen was used last, and nothing on the menu says which. Edwin wrote "probably needs to be removed".
- **The new samples answer Edwin's "Review and suggest how to make this better"** (coordinator). They are built, not only suggested. Edwin judges them in the picture and on the device.
- **The fill time estimate follows the one fill of 2026-12-14** (coordinator), including the part that does not grow with the marks (planner; see [[TASK-0028-A-Tap-Answers-At-Once]]).

## Open questions for Edwin (none blocks the work)
1. The Fade page suggestion above: a Shading row (None, Flat, Form) with the light always available.
2. Is it right to remove "Repeat tone"? It is built as removed.
3. Did you restart the Supernote, or close the note, between the openings where the shadow options seemed lost? The log lines of [[TASK-0028-A-Tap-Answers-At-Once]] will show it on the next run either way.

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

No conflict needs Edwin's decision beyond the assumptions above.

## Risks
Risk scan, 2026-12-14:
- [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] may add a new storage surface: a file or store the plugin writes outside the note. That task says what it is, and opens a `RISK-*` note if it builds one.
- [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removes a registered lasso button (id 101). A Supernote that keeps buttons by id might still show it; the task checks for an unregister call.
- [[TASK-0028-A-Tap-Answers-At-Once]] changes the fill time estimate. It is covered by [[RISK-0001-A-Fill-May-Take-Too-Long]].
- No new dependency, permission or environment variable is planned. A store that needs one is out of scope for TASK-0029.

## Links
- Plan: `docs/features/after-trying-build-0-1-11/plan/PLAN.md`
- The device run: [[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Next Actions (handoff)", the paragraph "Build 0.1.11 tried on the Supernote (2026-12-14)"
