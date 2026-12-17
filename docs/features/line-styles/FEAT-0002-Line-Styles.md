---
type: "[[feature]]"
id: FEAT-0002
title: "Line styles: tone that looks drawn by hand, and a whole drawing shaded in one fill"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
goal: "Edwin can fill areas of a drawing with tone that looks drawn by hand in a chosen line style (Clean lines, Etching, Loose pen), and shade a drawing of many enclosed areas in one fill, each area as its own form under one light."
requirements: []
tasks: ["[[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]", "[[TASK-0015-Layered-Pattern]]", "[[TASK-0016-Style-Row]]", "[[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5), clean context"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "1"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Line styles: tone that looks drawn by hand, and a whole drawing shaded in one fill

## Goal
Tone Fill learns to draw tone that looks drawn by hand, in a line style Edwin picks with one tap: Clean lines, Etching or Loose pen. It also learns to shade a drawing of many enclosed areas in one fill, each area shaded as its own form, with one light for all of them.

Edwin asked on 2026-12-12 whether the plugin could "fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...)". His words are in `source`.

The answer he approved, in the coordinator's words, not his: a line style is a recipe of four things. They are which marks are drawn, how the tone gets darker, which way the lines run, and how irregular the hand is. The plugin can copy that recipe. It cannot decide where shade belongs in a drawing, and it cannot draw lines that swell and taper. The proposal was three steps: a "hand" setting with lines that break up toward the light, layered crossed hatching, and filling several areas of a page in one go with one light direction. Styles are named on the screen by what they do, not by artists. On 2026-12-13 Edwin answered "Go for it, make it so."

## Why a new feature
This is a new capability, so it is a feature of its own and not more tasks under [[FEAT-0001-Tone-Fill-First-Version]]. FEAT-0001 is waiting only for its device run, [[TASK-0004-Run-The-First-Build-On-A-Supernote]]. Its tasks and checks stay as they are.

## Edwin's decision to start before the device run
The coordinator had said he would wait for the result of build 0.1.8 on the Supernote before starting. Edwin's "Go for it, make it so" (2026-12-13) overrides that wait; it is his decision. So nothing of builds 0.1.7 and 0.1.8 has run on the Supernote when this work starts, and each task here adds to a build that is not proven. Polygons (`GEO_polygon` elements with many points, how bent lines are drawn) are unproven there ([[RISK-0002-Device-Calls-Not-Yet-Run]]). Every task therefore has to work with `BENT_LINE_AS` in `src/plan.ts` set to `'pieces'` (straight pieces) as well as `'polygon'`.

## Scope
Four tasks, in this order. Each depends on the one before, because all four change the same files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts` and the tests.

1. [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]: a "Hand" row (Even, Steady, Loose) that makes lines and dots slightly uneven, and a "Toward the light" row (Stops, Breaks up) that turns a line into dashes and then dots before it ends in a fade.
2. [[TASK-0015-Layered-Pattern]]: a sixth pattern, "Layered". Crossed hatching built in layers: the lightest tone has one set of lines, darker tone adds a second, third and fourth set at other angles.
3. [[TASK-0016-Style-Row]]: a "Style" row (Plain, Clean lines, Etching, Loose pen), named "Preset" since [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]. A tap sets Pattern, Hand and "Toward the light" at once. The tapped preset stays shown as chosen when Pattern changes, and is cleared when Hand or "Toward the light" is changed by hand.
4. [[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]: a third choice for Inner shapes, "Each". Every enclosed area inside the lasso is filled, every line of the drawing is a wall, and the fades that follow the walls shade each area as its own form.

Not in this feature:
- Lines that swell and taper. A geometry line on the Supernote has one width from end to end, so no task promises them.
- Deciding which areas of a drawing are in shadow. The user still chooses what to lasso and fill; the README says so.
- Raising or lowering the limit of 3000 marks a fill (`MAX_MARKS` in `src/plan.ts`). [[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]] records that a whole drawing can pass it, and puts the cost on [[RISK-0001-A-Fill-May-Take-Too-Long]].

## What the styles are modelled on
Artist names appear only here, in notes under `docs/`. They never appear in the code, its comments, the screen texts or the README (an assumption, below).

| Style on the screen | What it does | Modelled on |
| --- | --- | --- |
| Plain | Today's exact lines, ending where the tone gets too light. | Printed screentone. |
| Clean lines | Lines at one angle, slightly uneven, breaking into dashes and dots toward the light. | Moebius (Jean Giraud): even, open hatching that thins into broken lines and dots. |
| Etching | Layered crossed hatching, slightly uneven: darker tone has more directions. | Rembrandt's etchings: tone built up by laying set after set of crossing lines. |
| Loose pen | Lines that follow the walls, drawn loosely with lifted pen, breaking up toward the light. | Heinrich Kley: quick pen lines that follow the form. |

## Acceptance
- [x] The Tone page has a Hand row with Even, Steady and Loose. With Even the fill is exactly what build 0.1.8 draws. With Steady and Loose the lines are visibly uneven, and no mark lies outside the outline. Evidence: unit tests 'draws mark for mark what build 0.1.8 drew with Hand and "Toward the light" %s', 'Steady moves and turns each line by an amount you can see; Loose draws a long line as more strokes than Steady, all straight' and 'Steady and Loose: no mark in the %s has a point outside the area'. "Visibly uneven" rests on the second test, which measures how far each line moves and turns. No word of Edwin's says he looked at Steady or Loose lines on the tablet, so the look of the unevenness was seen only in the pictures made on the Mac (see the Review).
- [x] Two fills of the same outline with the same settings draw the same marks, and the count on the screen matches the elements drawn. Evidence: unit tests 'gives the same marks for the same area and settings twice, also for an outline found again' and 'counts Loose's strokes as the fill draws them, as polygons or as straight pieces'.
- [x] With a fade and "Toward the light" on Breaks up, lines turn into dashes and then dots before they end. Evidence: unit test '%s, Breaks up: the full lines of Stops, then dashes and dots toward the light'.
- [x] Pattern Layered gets darker by adding directions of lines: the light end of a fade has one set of lines, the dark end up to four. Evidence: unit tests 'without a fade: the sets together cover about the density, each with the same distance between its lines' and 'with a Straight fade: more directions at the dark end than at the light end, and each set keeps its spacing'.
- [x] The Preset row (the Style row before [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]) sets Pattern, Hand and Toward the light at once and leaves Density, Size, Shade and the Fade alone. The tapped preset stays chosen when Pattern changes; a change of Hand or Toward the light by hand clears it. Evidence: unit tests 'sets exactly Pattern, Hand, "Toward the light" and the chosen preset, and leaves every other setting as it was', 'keeps each preset chosen through every pattern change of Shape tone' and 'clears the chosen preset when Hand is changed by hand'. On the tablet Edwin used the Style row and changed the pattern under it (2026-12-14, after trying build 0.1.11, quoted in [[TST-0003-Line-Styles-On-Device]], Evidence); that report is what led to [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]].
- [x] With Inner shapes on Each, a lassoed drawing of several enclosed areas is filled in one fill, and Outline, Lit and Along shade each area against its own walls, with the light from the one Direction. Evidence: unit tests 'finds the two areas as two parts, and fills every level', 'Lit: each half is darkest at its own wall away from the one light' and 'Along runs its lines round each half by itself'.
- [x] Every one of the above also works with `BENT_LINE_AS` set to `'pieces'`. Evidence: `BENT_LINE_AS` only chooses how a bent Along line is sent, as polygons or as straight pieces; every other pattern is straight lines whatever it says. Unit tests: "draws Layered with Hand Loose as straight lines only, so BENT_LINE_AS 'pieces' draws the same elements as 'polygon'", "draws Along with Each as straight pieces too (BENT_LINE_AS 'pieces'), every piece inside its own square" and "draws the same elements with BENT_LINE_AS 'polygon' and 'pieces': every stroke is one straight line". No tablet step sets it to 'pieces'; the shipped value is 'polygon'. The tests above hold Layered with Loose and Along with Each. No test shows that Lines, Crossed or Dots with Loose draw no bent lines; that rests on the statement above that only Along draws bent lines, which no reviewer contradicted (see the Review).
- [x] No artist name appears in the code, its comments, the screen texts or the README. Evidence: unit test 'names no artist in the code, its comments, the screen texts or the README'.

## Verification
- [[TST-0001-Unit-Tests]]: the tone maths and the screen's rules, run with `npm test`. This feature adds its tests to the same suites, so it uses the same note (assumption below).
- [[TST-0003-Line-Styles-On-Device]]: the steps for the four tasks. Since [[TASK-0046-Device-Checks-Cut-To-What-Only-The-Tablet-Shows]] every one of them is covered by a unit test, and the note lists no step to do by hand. It records no device evidence of its own beyond the one report of Edwin quoted in its Evidence section.
- Pictures made by the real code under `docs/images/`, one per task, looked at before each task is reported.

## Assumptions
Recorded where Edwin's words leave a choice open. Each is the reading his words most directly support; he can dispute any of them.
- **Artist names only under docs/.** Edwin did not object to the proposal that styles are named by what they do ("Clean lines", "Etching", "Loose pen"). So names such as Moebius appear only in notes under `docs/`: in his quoted words and in the table above.
- **"Fill in a whole drawing" means one fill of many enclosed areas.** The plugin fills what the user lassoes, area by area as its own form. It does not decide where shade belongs.
- **A new acceptance check, TST-0003.** The project's rule is one acceptance check per feature (`tools/skills/feature-scaffold/SKILL.md`, step 9), and a manual one lives under `docs/tests/acceptance/` (`tools/instructions/LIFECYCLE.md`, "Test storage"). So this feature's device steps go to [[TST-0003-Line-Styles-On-Device]], not to [[TST-0002-Tone-Fill-On-Device]], which covers FEAT-0001.
- **The unit tests stay in TST-0001.** One command, `npm test`, runs every suite. A second note with the same command would record the same run twice, so [[TST-0001-Unit-Tests]] covers this feature too.
- **Even stays the default and draws today's marks.** A fill with Hand Even and Toward the light Stops is mark for mark what build 0.1.8 draws, so existing fills and tests do not change.
- **The new rows are remembered like the others**, until the Supernote restarts the plugin. "Repeat tone" used them too, until [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed it.
- **The build is made at close-out.** No task needs a build of its own. The coordinator makes one with `npm run build:plugin` when closing a task, copies it with `npm run install:device`, and tells Edwin the version.

## Constraints every task carries
- Build only with `npm run build:plugin`, never `./buildPlugin.sh` alone; copy with `npm run install:device`; tell Edwin the version.
- Other plugins are named only in notes under `docs/`. The Supernote's feature for straight lines is "Smart Straight Line".
- Every task works with `BENT_LINE_AS` set to `'pieces'` as well as `'polygon'`.
- Geometry lines have one width from end to end; no task promises lines that swell and taper.
- The Tone page must still fit the Supernote's screen without scrolling. It has five rows today; this feature adds up to three. Each task that adds a row measures the page's height in layout units, as [[TASK-0006-Tone-Page-And-Named-Values]] did, against the 1,365 units of the screen.

## Impact analysis
2026-12-13. There are no `REQ-*` or `ADR-*` notes in this project, so no requirement can conflict. Checked against [[FEAT-0001-Tone-Fill-First-Version]], which owns the same screen and files:
- **The same screen.** The Tone page gains rows (Hand, Toward the light, perhaps Style) and the Pattern row a sixth choice. FEAT-0001's "Agreed design" tables describe that page, and the Inner shapes row on the main screen. Each task updates those tables to what it built, with a link to itself. Screen height is the one shared limit (see Constraints).
- **Time per fill.** Loose draws one line as several strokes, Layered adds sets of lines, and Each can fill a whole drawing. All three add elements, at about 0.064 s each. That cost goes on [[RISK-0001-A-Fill-May-Take-Too-Long]].
- **Old tone: Replace.** The strokes of Loose are straight for Lines, Crossed and Layered; only Along draws bent lines, as polygons. Replace already removes tagged polygons inside the area ([[TASK-0013-Lines-That-Run-Along-The-Walls]]), so it needs no new rule.
- **Unproven polygons.** Hand Loose adds more polygons to a build whose polygons have not run on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]). The fallback to straight pieces covers it.

No conflict needs Edwin's decision.

## Risks
Risk scan, 2026-12-13: no new dependency, setting, environment variable, path or permission. One trigger applies: a runtime increase, because Loose, Layered and Each draw more elements. It is on [[RISK-0001-A-Fill-May-Take-Too-Long]]. More polygons go on [[RISK-0002-Device-Calls-Not-Yet-Run]].

## Review
**Independent review, round 1 (2026-12-17):** two reviewers, each an independent-reviewer session on claude-opus-5-5 with a clean context, on the same packet. Neither refuted a criterion, so the combined verdict is approved. As a check that the tests bite, reviewer A broke the preset clearing, the Breaks up code and the Each guards, and 4, 7 and 8 tests failed; reviewer B broke the preset clearing, the Hand outline code and the Each guards, and 4, 7 and 12 tests failed. All the breaks were undone.

Claims, combined: each of the eight acceptance criteria holds by the unit tests it cites. Four observations, all acted on in this note on the same day:
- **Criterion 1** cited a test about Layered alone for "no mark outside the outline". It now cites 'Steady and Loose: no mark in the %s has a point outside the area', which runs over every baseline shape.
- **Criterion 7** cited `__tests__/tone.test.ts` line 2902, a test of Edge tone's Strokes pattern, which does not belong to this feature. It is not cited any more. The note now says that Crossed, Dots and Lines with Loose are not shown by a test to draw no bent lines.
- **TST-0003** was described here as device steps run on Edwin's Supernote. That was not true: since TASK-0046 its steps are covered by unit tests, it lists no hand step, and it holds no device evidence. The Verification section says so.
- **Edwin's own words on the tablet.** I searched `docs/features/after-trying-build-0-1-11` and `docs/features/line-styles` for his words. He wrote nothing about Hand, Layered, Each or lines that look uneven. The one thing he said that bears on this feature is that he used the Style row and changed the pattern under it (2026-12-14, after trying build 0.1.11). It is quoted in the Evidence section of TST-0003 and cited under the Preset criterion. "Visibly uneven", the Layered look and the Each fill have no recorded sight of the tablet, only the Mac pictures under `docs/images/` and the tests.

What was independent: a fresh context and a separate session for each reviewer. What was not: both ran on the same model as the author's work.

## Links
- Plan: `docs/features/line-styles/plan/PLAN.md`
- The first version: [[FEAT-0001-Tone-Fill-First-Version]]
