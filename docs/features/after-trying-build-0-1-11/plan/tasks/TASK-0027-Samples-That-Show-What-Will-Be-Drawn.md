---
type: "[[task]]"
id: TASK-0027
title: "Samples that show what will be drawn: a ball and a bent line shaded with the light, and one function for the marks Fill draws"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, on Edge tone: \"The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better\"", "Edwin, 2026-12-14, on Edge tone: \"the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)\"", "Edwin, 2026-12-14, on Tone fill: \"the sample is not very clear, suggest how to make this better\"", "Edwin, 2026-12-14, on Tone fill: \"The end result seems to be the same as selected, not sure if I had it wrong with the edge tone option?\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "L"
due: ""
depends: ["[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]"]
blocks: ["[[TASK-0028-A-Tap-Answers-At-Once]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# Samples that show what will be drawn: a ball and a bent line shaded with the light, and one function for the marks Fill draws

Both screens get a sample that looks like what Fill draws. Edge tone's sample shows the outline of a ball and a bent line, shaded by the real code with the light and every shadow choice, and a small sun on the side the light comes from. Tone fill's sample shows a ball and a flat rectangle with the tone and its fade. One function in `src/plan.ts` gives the marks Fill draws, and a unit test shows that each shadow choice changes them.

Edwin's words are in `source`. He found Edge tone's sample unrepresentative: turning the light did not turn it. The code confirms it: `edgeSampleBand` always shows tone under a level line, "whatever the light" (an assumption of [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]], step 20, which this task replaces). He also asked to recheck that the drawing uses the chosen options. It does: `App.tsx` draws the marks `edgeLines` made on the band `findEdgeBand` found with the light, Shadow, Width, Boundary and Core. The unit test of step 12 makes that recheck permanent. The sample design is the coordinator's answer to his "Review and suggest how to make this better" (assumption: built, not only suggested). This task starts when [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] is done.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx`, the README (the Sample paragraphs, lines 57 and 69 today), [[FEAT-0001-Tone-Fill-First-Version]] (its description of the Sample row), the device tests' steps and Expects that describe the sample ([[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]] Expect 1, [[TST-0005-Shadows-And-The-Light-On-Device]]; search them for "Sample"), and `docs/images/samples-after-device-run.png`.

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies it with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
- `sampleRegion(width, height)` in `src/plan.ts` makes a filled rectangle of `SAMPLE_HEIGHT_PX` (140) page pixels high. `App.tsx` makes `SAMPLE_REGION` from it, as wide as the control column (`CONTROL_WIDTH` less the frame, in page pixels).
- Tone fill's sample: `toneMarks(SAMPLE_REGION, toneOptionsOf(...))`, the tone and its fade on the whole rectangle.
- Edge tone's sample: `edgeSampleBand(SAMPLE_REGION, width, shadow, boundary, core)` finds the band beside a level line along the top, lit from below for Form and from above for Cast; `edgeMarks` makes its marks. The sample's frame draws the line (`EDGE_SAMPLE_LINE_PX`).
- `ToneSample` in `App.tsx` draws each mark as one `View` (`sampleBar` gives its box).
- The marks Fill draws are made in three `useMemo` blocks of `App.tsx`: `inside` (`findInside`), `edgeRead` (`findEdgeBand` with `edgeOptionsOf`) and `marks` (`toneLines` with `toneOptionsOf`, or `edgeLines` with `edgeToneOptionsOf`).

## The behaviour

### Edge tone's sample
1. The sample box shows a small scene at true size (one page pixel is one page pixel, as today): the outline of a ball left of the middle, and an open, gently bent line to its right. The ball is a closed round outline, about 100 px across in the 140 px high box; the bent line is a shallow arc about as long as the ball is wide. The exact sizes are the implementer's; both lie wholly inside the box with room for tone around them.
2. The scene's two outlines go to the real code as lassoed strokes would: `findEdgeBand` with the light, Shadow, Width, Boundary, Core and the shade of the screen (through `edgeOptionsOf`), with the box as the page, then `edgeMarks` with the Tone page's settings (`edgeToneOptionsOf`). The tone is cut off at the box's edge.
3. The sample draws the two outlines itself, in black, as wide as `EDGE_SAMPLE_LINE_PX`. A `View` with a round border is enough for the ball; the bent line can be a few straight bars.
4. A small sun mark sits at the box's edge on the side the light comes from: at the corner for a corner light, at the middle of the side for a side light, and in the middle of the box for Front. It is drawn over the tone, small enough to hide little of it.
5. With Cast and the light at Front there is no cast shadow, so the sample shows the outlines and the sun and no tone.
6. `edgeSampleBand` is replaced by a function that takes the box and the settings and gives the scene's outlines and band; `EDGE_SAMPLE_LINE_PX` stays for the outlines' width.

### Tone fill's sample
7. The sample box shows a ball (a round area, about 100 px across) on the left and a flat rectangle on the right, each with the tone and its fade, each as its own area. So the pattern shows at full size on the rectangle and the shading shows on the ball.
8. The ball's area and the rectangle's area are made in `src/plan.ts`, as `sampleRegion` makes the rectangle today, and their marks come from `toneMarks` with `toneOptionsOf`. Their outlines are drawn thin in black, as in Edge tone (planner's assumption: it shows where each area ends).
9. The sun mark of step 4 shows only when the fade is Lit, in the middle for Front.

### Both samples are cheap
10. Work out, with a script outside the repo, the number of marks (each one `View`) each sample draws, and the time on the Mac to work it out: at the default settings, and at the most marks the Tone page allows (Density 100 %, Size Fine; planner's reading of the brief's "Density's finest"). Give the same for build 0.1.11's samples at those settings. Put the numbers in the Outcome. No limit is set; if the new sample draws far more than the old one, say so.

### The marks Fill draws
11. One function in `src/plan.ts` gives the marks Fill draws, for each screen, from the lassoed strokes, the page size and the settings (`ToneSettings`, and `EdgeSettings` for Edge tone). For Tone fill it is `findInside` then `toneLines`; for Edge tone `findEdgeBand` then `edgeLines`. It also gives what was found (the area or the band), because the screen shows it. `App.tsx` uses this function instead of building the options itself; the marks stay the same, mark for mark.
12. A unit test on a fixed drawing (the sample scene of step 1 at page size will do) shows:
    - Edge tone: changing each of the light, Shadow, Width, Boundary and Core changes the marks the function gives. Core is changed with Shadow Form, because Core does not apply to Cast.
    - Tone fill with the Lit fade: changing each of the light, Boundary, Reach and Core changes the marks.
    - For one set of settings on each screen, the function's marks equal those of `findEdgeBand` then `edgeLines` (and `findInside` then `toneLines`) called directly.

### The picture
13. `docs/images/samples-after-device-run.png`, drawn by a script outside the repo that imports the real code: Edge tone's new sample with the light at ↖, →, ↓ and Front, with Form and with Cast, and with Hard and with Core; Tone fill's new sample with no fade, Straight ↓, and Lit at ↖ and at Front. Beside each, build 0.1.11's sample for the same settings, made from that build's code (commit `2053f8d`, unpacked outside the repo, for example with `git archive`). The marks are drawn as `ToneSample` draws them (`sampleBar`). Look at the picture before reporting.

## Definition of Done
- [x] Unit tests in `__tests__/plan.test.ts`, in a describe block named for this task: the scene's outlines lie inside the box; Edge tone's sample has tone on the side away from the light for ↖, → and ↓ (for example, more marks in the half of the box away from the light); Cast with Front gives no marks; the sun's place for each of the nine lights, and none for Tone fill without Lit; Tone fill's sample has marks on both the ball and the rectangle; the tests of step 12. Evidence: the block "Samples that show what will be drawn (TASK-0027)", 12 tests, all passing; see the Outcome.
- [x] Existing tests of `edgeSampleBand` and of the sample ("the drawn sample" describe block) are rewritten to the new samples, and each is named in the Outcome. Evidence: five tests, named in the Outcome under "Tests".
- [x] `App.tsx` draws both samples as steps 1 to 9 say, and takes Fill's marks from the function of step 11. Evidence: `ToneSample` draws the tone, the rings, the frame, the bent line and the sun; the screen calls the two steps of `fillMarks` (see "Departures"). Only the type checker and lint have looked at it; the device has not.
- [x] The counts and times of step 10 are in the Outcome.
- [x] `docs/images/samples-after-device-run.png` exists as step 13 says, and the Outcome says what it shows.
- [x] The README, FEAT-0001 and the device tests' sample sentences describe the new samples; [[TST-0004-Edge-Tone-On-Device]] gets a step that turns the light through ↖, →, ↓ and Front and expects the sample's shading and sun to turn with it. Evidence: README (Edge tone's Sample sentence, "The settings", Along); FEAT-0001 item 3; [[TST-0002-Tone-Fill-On-Device]] Expects 19 and 24; [[TST-0004-Edge-Tone-On-Device]] Expect 1 and the new step and Expect 12. [[TST-0005-Shadows-And-The-Light-On-Device]] only names the Sample row, so it is unchanged.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 460 passed, 0 failed (448 before); tsc and eslint exit 0.
- [x] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome

Built on 2026-12-14. Both samples now show a small scene shaded by the same code a fill runs, and Edge tone's sample turns with the light.

**What each sample shows.** The sample box is unchanged: 140 page pixels high and as wide as the buttons (780 px on the Supernote), drawn at one page pixel per screen pixel.
- Edge tone: the outline of a ball 100 px across, its centre at 36 % of the width, and an open, gently bent line about 110 px long at 64 % of the width, rising from lower left to upper right. Both outlines are 4 px wide (`EDGE_SAMPLE_LINE_PX`) and go to `findEdgeBand` as lassoed strokes would, with the light, Shadow, Width, Boundary, Core and shade, the box being the page. The tone is cut off at the box's edge. A sun mark (a dot with eight short rays, 30 px across) sits in the corner or at the middle of the side the light comes from, or in the middle for Front. Cast with Front shows the two outlines and the sun and no tone.
- Tone fill: a ball 100 px across at 21 % of the width and a flat rectangle from 42 % of the width to 20 px from the right edge, 100 px high. Each is an area of its own, as Inner shapes Each makes them, so each gets the tone and its fade by itself. Their outlines are drawn 2 px wide in black. The sun shows only with the Lit fade.
- Code in `src/plan.ts`: `edgeSampleScene`, `edgeSample` (replaces `edgeSampleBand`), `toneSampleScene`, `sunPlace`, `sunMarks`, `toneSampleLight`, `sampleBox`, `ringBox`, `frameBox` and `straightPieces`. `ToneSample` in `App.tsx` draws the tone marks, then one view per ring, one per rectangle, one per piece of the bent line and one per sun mark.

**The marks Fill draws.** `fillMarks(kind, strokes, page, settings, edge)` in `src/plan.ts` gives what was found (the area or the band) and the marks. Tone fill is `insideOf` then `toneFillLines`; Edge tone is `edgeBandOf` then `edgeToneLines`. Three tests in the block of this task check it on the sample scenes moved onto a 1404 × 1872 page. In Edge tone each of the light, Shadow, Width, Boundary and Core changes the marks, with Core changed under Form. In Tone fill with Lit each of the light, Boundary, Reach and Core changes them. For one set of settings on each screen the marks equal those of `findEdgeBand` then `edgeLines` and of `findInside` then `toneLines` called directly, with White shade too.

**Views each sample draws, and the Mac time.** One view per mark, plus the outlines and the sun: 16 for Edge tone (1 ring, 6 pieces, 9 sun marks), 2 for Tone fill without Lit (1 ring, 1 frame), 11 with Lit. The time is the median of 9 runs on the Mac for the whole sample, worked out from nothing (for the new Edge tone sample: band and marks).

| Sample | Settings | Build 0.1.11: views, ms | Now: views, ms |
| --- | --- | --- | --- |
| Edge tone (Form, ↖, Medium) | defaults (Lines 45°, 30 %, Medium) | 73, 7.4 | 26, 8.2 |
| Edge tone (Form, ↖, Medium) | Lines, Density 100 %, Size Fine | 498, 11.7 | 116, 9.1 |
| Tone fill, no fade | defaults | 97, 0.5 | 73, 1.0 |
| Tone fill, no fade | Lines, Density 100 %, Size Fine | 647, 2.6 | 475, 1.8 |
| Tone fill, Lit ↖ | defaults | 88, 3.6 | 68, 2.5 |
| Tone fill, Lit ↖ | Lines, Density 100 %, Size Fine | 598, 9.0 | 392, 4.8 |

The new samples draw fewer views than the old ones, because the scene has less area to fill than a whole box. The most found was Layered at 100 %, Fine: 1,679 views for Tone fill (2,214 before) and 631 for Edge tone (1,947 before). Along is the exception: at 100 %, Fine Tone fill's scene draws 1,366 views (408 before) and Edge tone's 467 (28 before), because the ball fills with many short pieces of circle. Split up on the Mac: Edge tone's band takes 7 to 10 ms and changes only with the light, Shadow, Width, Boundary, Core or shade; its marks take 0.4 ms at the defaults and 1.8 ms at 100 %, Fine. Tone fill's scene is made once when the plugin's code loads (0.8 ms); its marks take 0.35 ms at the defaults and 1.1 ms at 100 %, Fine.

**Tests.** Before: 448 passed. After: 460 passed, 0 failed, 4 suites (`npm test`). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. The fingerprint tests pass untouched. New: the 12 tests of "Samples that show what will be drawn (TASK-0027)". Rewritten:
- "the drawn sample" › "fills a rectangle of the width asked for and 140 page pixels high, every cell of it" became "is a box of the width asked for and 140 page pixels high, in whole cells; sampleRegion fills such a box".
- "the drawn sample" › "takes the tone maths: the sample holds marks of every pattern, all inside the rectangle" became "… all inside the box", on Tone fill's scene.
- "the drawn sample" › "stays light enough to draw: at most 2500 marks with the settings that give the most" now counts Tone fill's scene: 71 marks at the defaults, 466 with fine dots, 1,502 at the most.
- "Edge tone, the third lasso item (TASK-0021)" › "draws the sample beside a level line along its top, below it, at the chosen width cut to the sample" became "draws the sample scene's band at the chosen width, inside the sample box, with tone of every width (TASK-0027)".
- "The light and the shadow rows on the screen (TASK-0024)" › "draws the sample below the line for Form and for Cast, with the chosen Boundary and Core" became "draws the sample with the chosen light, Shadow, Boundary and Core (rewritten by TASK-0027)".

**The picture.** `docs/images/samples-after-device-run.png` (3,220 × 9,595 px) has one row for each setting: build 0.1.11's sample on the left and the new one on the right at true size, with the view counts beside them, and under them the same two enlarged twice. The rows are Edge tone Form and Cast at ↖, →, ↓ and Front; Form ↖ with Boundary Hard and Core On; Cast ↖ with Boundary Hard; Form ↖ Narrow and Wide; Tone fill with no fade, Straight ↓, Lit ↖ at Reach Half, Lit Front at Reach Half, and Lit ↖ Hard with Core. The marks are drawn as `ToneSample` draws them (`sampleBar`), and the old samples come from commit `2053f8d` unpacked with `git archive` outside the repo. The script that made it ran the real code and was a local working file and was not kept.

**What looks wrong in the picture.**
- At Edge tone's defaults (Lines, 30 %, Medium) the scene gets only 10 to 27 marks, so at true size the shading is a few short lines and reads faintly.
- With Form, the bent line's tone lies on the side that faces the light, while the ball's lies on the side away from it. That is the real rule (README: "Each line gets tone on the side that faces the light"), but in the sample it can look as if the line is lit from the wrong side.
- In Tone fill with Lit at Front the sun sits on the rectangle and hides a few marks.
- With Lit and an arrow the flat rectangle gets tone only along its two far edges, so it looks mostly empty; the pattern shows at full size there only without a fade or with Straight.
- The sun is 30 px across, about 2.5 mm on the screen. It may be too small to see at a glance.

**Departures from the note, and readings chosen.**
- Step 11: the screen calls the two steps of `fillMarks` in two `useMemo` blocks, not `fillMarks` itself, so a tap on Pattern does not search the area again. A unit test shows the two steps give the same marks as `fillMarks` and as the direct calls.
- `insideOf` takes `underInk` (`underInkFor(shade)`), not the shade, so the screen still finds the area again only when the shade changes to or from White.
- Step 8: the ball's and the rectangle's areas are made directly as cells, as `sampleRegion` makes a rectangle, not by `findInside` on drawn outlines.
- Step 4: the sun is nine straight marks (a dot and eight rays) drawn with `sampleBar`, not one view.
- Edge tone's sample now also takes the shade, as step 2 asks, so with White its tone stops at the ink. When no band is found it shows no tone; before, it fell back to Tone fill's sample.
- The picture's Lit Front row uses "Fades toward" Middle, because picking Front on the Fade page sets it (`pickLight`). It also has a Cast ↖ Hard row and Narrow and Wide rows, which the coordinator asked for.
- `sampleRegion` stays in `src/plan.ts`: the unit tests use it as a plain area, but the screen no longer does. The Sample row's text is unchanged.
- The sample's height is unchanged, so the pages fit in 1,365 layout units as before.

**What only the device can show.** That a view with a round border draws the ball as a circle at this size and lines up with the tone; that the sun is visible; how long the views take to draw; and that the sample turns within a second of a tap on the light (Expect 12 of [[TST-0004-Edge-Tone-On-Device]]).

**Risk scan.** None of the triggers applies: no new dependency, setting, path or long-running step.
