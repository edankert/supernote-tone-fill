---
type: "[[task]]"
id: TASK-0017
title: "Each enclosed area shaded as its own form"
status: doing
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
parent: "[[FEAT-0002-Line-Styles]]"
effort: "L"
due: ""
depends: ["[[TASK-0016-Style-Row]]"]
blocks: []
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0003-Line-Styles-On-Device]]"]
---

# Each enclosed area shaded as its own form

The "Inner shapes" row gets a third choice, "Each". With it, one fill shades every enclosed area inside the lasso, and every line of the drawing is a wall. Outline, Lit and Along then shade each area as its own form, with the one Direction of the Fade page as the one light for all of them. This is how a whole drawing of many areas gets shaded in one fill.

Edwin's words are in `source`; the approved answer is on [[FEAT-0002-Line-Styles]]. This task starts when [[TASK-0016-Style-Row]] is done, because all four tasks change the same files.

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts` (only if needed), the tests, the README, [[TST-0003-Line-Styles-On-Device]], [[FEAT-0001-Tone-Fill-First-Version]] (its Inner shapes row), [[RISK-0001-A-Fill-May-Take-Too-Long]].

Constraints (from [[FEAT-0002-Line-Styles]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; the Supernote's straight-line feature is "Smart Straight Line". Artist names stay out of the code, its comments, the screen texts and the README. Nothing of build 0.1.8 has run on the Supernote, and polygons are unproven there ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end; nothing here makes lines swell or taper.

## What the code does today
- `findInside` in `src/tone.ts` returns one region for everything inside the lassoed outline. The region counts its separate areas (`areas`) but keeps no walls between them.
- The "Inner shapes" row has Fill (tone everything inside) and Skip (leave closed shapes inside empty). With Fill the tone runs under inner lines, so the fades and the Along pattern see only the outer outline as walls.
- `MAX_MARKS` in `src/plan.ts` is 3000; above it the fill is refused.
- All marks go to the device in one `insertElements` call (`src/supernote.ts`), measured at about 0.064 s per mark.

## The design
- **Each.** Every enclosed area inside the lasso is filled. Every line of the drawing is a wall: the tone stops at it, and the distance to the wall and the local half-width (from [[TASK-0012-Fades-That-Follow-The-Outline]]) are measured to it.
- **Fades that follow the walls.** Outline, Lit and Along shade each area against its own walls. Lit uses the one Direction of the Fade page for every area, so the light comes from one side for the whole drawing.
- **Fades across the area.** Straight, Mirrored and Round run over each area by itself: each area's fade starts and ends inside that area.
- **Fill and Skip** stay as they are.
- **Shadow is not decided.** The plugin does not decide which areas are in shadow; the user lassoes what should be shaded. The README says so.
- **The limit of 3000 marks.** Whether `MAX_MARKS` should change is not decided here. A whole drawing can pass the limit, and the screen then refuses the fill with its usual advice. The note on [[RISK-0001-A-Fill-May-Take-Too-Long]] gives the cost: at 0.064 s a mark, 3000 marks take about 3 minutes of drawing.
- The "Found ..." line names the number of areas, as it does today.

## Assumptions
- **A loose line inside an area is a wall too** (a fold in a sleeve). Edwin's design says every line of the drawing is a wall. So with Each the tone stops on both sides of such a line, and the fades and Along treat it as a wall, though it encloses nothing. With Fill it stays as today: the tone runs under it.
- **Each fills every level.** An eye inside a face and a pupil inside the eye are each an area of their own and are each filled. Leaving some empty is what Skip is for.
- **The tone reaches one cell under every wall,** as it does under the outline today, so no paper shows between an area's tone and its lines. White tone stops at the edge of the ink, as today.

## Definition of Done
- [x] `src/tone.ts` finds each enclosed area with Each, keeps the inner lines as walls, and measures the distance to the wall and the half-width per area.
- [x] Unit tests in `__tests__/tone.test.ts`: a rectangle split in two by a line gives two areas, with no mark crossing the dividing line; Outline toward Middle gives each half its own light middle line; Lit gives each half its own dark wall on the side away from the one light; a Straight fade starts and ends inside each half; Along runs lines round each half; a loose line inside an area is a wall; Fill and Skip give today's marks.
- [x] Unit tests in `__tests__/plan.test.ts`: three Inner shapes choices, the row's text within 85 characters, the refusal above `MAX_MARKS` with Each.
- [x] Works with `BENT_LINE_AS` set to `'pieces'` (a unit test with Along and Each).
- [x] A picture made with the real code, `docs/images/each-area.png`: a small drawing of several areas (for example a figure with a head, a body, two arms and a sleeve fold), with Outline, Lit and Along under Each, beside Fill for comparison. Looked at before reporting.
- [x] The time for finding the areas and the two measures on an area of 600 × 600 px with ten inner areas, on the Mac, is in the Outcome.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes Each and says the plugin does not decide which areas are in shadow. [[TST-0003-Line-Styles-On-Device]] steps 11 to 13 match what was built. FEAT-0001's Inner shapes row lists Each with a link to this task.
- [x] [[RISK-0001-A-Fill-May-Take-Too-Long]] says a whole drawing can pass 3000 marks, that the screen then refuses, and what the picture's drawing counts.
- [x] A change note, written at close-out: [[CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each]].
- [x] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version. Build 0.1.9 (versionCode 9) was made with `npm run build:plugin` on 2026-12-13 and holds this task. The copy with `npm run install:device` failed ("adb: error: failed to get feature set: no devices/emulators found"), so 0.1.9 is not on the Supernote; Edwin is told the version, 0.1.9.

## Outcome
Built 2026-12-13; status left at doing for the close-out.

- **What was built.** The Inner shapes row has a third choice, Each. With it, `findInside` in `src/tone.ts` returns the region as before, plus one part per enclosed area (`parts`), each a region of its own on a grid cut to that area (`areaPart`). `toneLines` and `fadeShare` work on each part by itself, so the distance to the wall, the local half-width, the Lit measure, the straight, mirrored and round fades, Along's lines and Hand's unevenness are all per area. The region's own cells are all the parts' cells together, so the "Found ..." line, the bounds and Replace work as before. Fill and Skip take the old path; the fingerprint test of build 0.1.8 still passes.
- **Walls.** At a line between two areas the tone of each area reaches one cell under the line, as at the outline. At a loose line with the same area on both sides (a fold), the tone cannot reach under the line, because a toned cell there would join the two sides. So the line is left untoned: an ink cell is not toned when, going on straight through it from its nearest cell of the area, the area comes again within `reach` + 1 cells. Where the area's cells then touch only at a corner (a thin line at a slant), one of them is left out too, so a tone line walked a pixel at a time cannot slip through. Without that step the test with a 1 px line at 45° fails with 156 marks crossing it.
- **Departure from the note's third assumption.** "The tone reaches one cell under every wall" holds for the outline and for lines between two areas, not for a loose line inside one area: there the tone stops at the edge of the line, and a sliver of paper up to about 3 px wide can show beside a fold. The README says so under Limits.
- **Lit and a fold.** A fold is a wall like any other, so with Lit the side of a fold that faces away from the light gets the dark tone of a wall and the other side the light tone. In the picture the body shows a dark band above the fold and a light wedge under it. The README says so under Limits.
- **The picture,** `docs/images/each-area.png`: the figure of a head, a body, two arms, a fold in the body and a fold in the left sleeve, about 240 × 265 px; Fill on top, Each below; dots (Fine, 60 %) with Outline toward Middle, dots lit from the top left, and Along without a fade. With Fill the dots fade over the whole figure and Along's lines run from the body into the arms and through the point where the head touches the body. With Each the head, body and each arm have their own light middle line and their own dark walls, and Along's lines run round each area and round both folds. What looks wrong: some large dots next to a wall sit half over the line, at the shared walls of the body and arms as at the outline (the same as with Fill); the body's Lit shading has the dark band along the fold described above; Along's innermost loops in the small areas of the left arm are small rectangles with uneven gaps.
- **Counts.** On [[RISK-0001-A-Fill-May-Take-Too-Long]]: the figure draws 379, 300 and 29 elements with Each (433 straight pieces for Along), against 387, 297 and 16 (582) with Fill. A 600 × 600 px square cut into nine draws 3285 fine dots at 60 % with Each and is refused; with the default Lines it draws 378 lines with Each against 127 with Fill, because each line of tone stops at every wall.
- **Time, on the Mac, under Jest, median of five runs.** A square of 600 × 600 px with ten circles inside (eleven areas): `findInside` takes 81 ms with Each against 69 ms with Fill; the distance to the wall and the half-width of all eleven parts take 9 ms; the Lit dots after that take 9 ms.
- **Tests.** `__tests__/tone.test.ts`, "Inner shapes Each: every enclosed area shaded by itself" (10 tests): the split rectangle gives two parts and no mark of any pattern crosses the dividing line, while Fill's lines do; the tone reaches under the dividing line from both sides; Outline toward Middle, Lit from the left and a Straight fade each work per half; Along's lines each stay in one half; a level fold and a 1 px fold at 45° are walls, with Close gaps Off, Small and Large; one area with no inner lines draws with Each exactly what Fill draws (Along within about a pixel, because thinning a traced line can keep a neighbouring point); white tone stops at the edge of the ink. `__tests__/plan.test.ts`, "Inner shapes Each on the screen" (3 tests): Each is the third choice and the row text is at most 85 characters; nine squares in fine dots pass `MAX_MARKS` and `costLine` refuses them, Coarse does not; Along with Hand Loose and Lit drawn as straight pieces stays inside its own square.
- **Not changed.** `App.tsx` needed nothing: the Inner shapes row takes its choices from `INNER_CHOICES`, and three choices fit in one row. `src/supernote.ts` needed nothing.
- Not done here, as the note says: the change note and the build at close-out. Device steps 11 to 13 of [[TST-0003-Line-Styles-On-Device]] were adjusted to what was built.

Close-out, 2026-12-13: the status stays `doing`. The task links [[TST-0003-Line-Styles-On-Device]], an acceptance check that has not been run, and the verification gate does not allow `done` until it is settled on the Supernote.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 11 to 13. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path, permission or device call. A runtime increase: a whole drawing gives large fills, on [[RISK-0001-A-Fill-May-Take-Too-Long]]. Finding many areas adds work when the screen opens; it is measured in the Outcome.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The Inner shapes row of [[FEAT-0001-Tone-Fill-First-Version]] gains a choice; Fill and Skip keep their behaviour. The 3000-mark limit stays; changing it is Edwin's decision, not this task's.
