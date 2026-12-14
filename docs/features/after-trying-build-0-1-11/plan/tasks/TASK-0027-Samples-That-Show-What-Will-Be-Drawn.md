---
type: "[[task]]"
id: TASK-0027
title: "Samples that show what will be drawn: a ball and a bent line shaded with the light, and one function for the marks Fill draws"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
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
- [ ] Unit tests in `__tests__/plan.test.ts`, in a describe block named for this task: the scene's outlines lie inside the box; Edge tone's sample has tone on the side away from the light for ↖, → and ↓ (for example, more marks in the half of the box away from the light); Cast with Front gives no marks; the sun's place for each of the nine lights, and none for Tone fill without Lit; Tone fill's sample has marks on both the ball and the rectangle; the tests of step 12.
- [ ] Existing tests of `edgeSampleBand` and of the sample ("the drawn sample" describe block) are rewritten to the new samples, and each is named in the Outcome.
- [ ] `App.tsx` draws both samples as steps 1 to 9 say, and takes Fill's marks from the function of step 11.
- [ ] The counts and times of step 10 are in the Outcome.
- [ ] `docs/images/samples-after-device-run.png` exists as step 13 says, and the Outcome says what it shows.
- [ ] The README, FEAT-0001 and the device tests' sample sentences describe the new samples; [[TST-0004-Edge-Tone-On-Device]] gets a step that turns the light through ↖, →, ↓ and Front and expects the sample's shading and sun to turn with it.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [ ] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
