---
type: "[[task]]"
id: TASK-0037
title: "A Covers row in Shape tone: the background under the whole shape, or under the shaded part only"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, after trying build 0.1.15: \"The background fills the whole shape is this correct, it probably is for the shape fill (although it might be a nice option, shade only)\"", "Edwin, 2026-12-14, cockpit card c1ac91cdd45f, on the question whether Shape tone should get a choice to put the Background under the shaded part only, with a hard edge where the shade ends: \"Accept — option 1: Yes, add it (Recommended)\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0031-The-Shading-Page]]"]
blocks: []
related: ["[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]", "[[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A Covers row in Shape tone: the background under the whole shape, or under the shaded part only

Shape tone's Tone page gets a row "Covers" under Background, with two choices: "Whole shape" and "Shade only". With "Shade only" the background's colour is drawn only where the Shading page puts the shade, and it ends in a hard edge where the shade ends. The lit part of the shape keeps the paper. Until now the background always covered the whole lassoed shape ([[TASK-0034-A-Background-Colour-Under-The-Marks]]).

Edwin's words and his answer on the cockpit card are in `source`. The use: a shadow drawn as one cut piece of grey with marks on it, beside the existing use of a grey base under the whole shape.

## The behaviour
1. **The row.** "Covers", directly under Background on Shape tone's Tone page, with two choices in words: "Whole shape" and "Shade only". It starts on "Whole shape", so nothing changes for a fill until the row is changed. It is remembered with the other settings. A preset neither sets nor clears it. Edge tone does not show it: there the background already covers only the band.
2. **When it applies.** When a background is drawn (Background is not None and Pattern is not Solid) and Shading is Flat or Form. Otherwise the row is greyed out and the background covers the whole shape, as before.
3. **The row's texts**, each within 85 characters. Usual: "Whole shape: a base colour everywhere. Shade only: just under the shaded part." When Shading is None and a background is drawn: "Shade only needs Shading set to Flat or Form on the Shading page."
4. **What "Shade only" draws.** The background's solid colour wherever the chosen Shading gives any shade at all, up to the line where the shade reaches nothing. That line follows Shading, the light, "Fades toward", "Fade to" and Reach. The rows that only thin the marks out do not move it: Density, Size, Hand, Angle, "Toward the light", Boundary and Core. So with Boundary Soft the marks thin out before the background's edge, and no mark of the pattern lies outside the background.
5. **The edge.** The background ends in a hard edge. Its lines end where the shade reaches nothing, worked out for each line, so the edge follows the fade's line as closely as the background's lines allow (they are 3 px apart). An edge stepped in blocks of a cell, as Edge tone's background shows in `docs/images/edge-background.png`, is not good enough here; if the existing Solid pattern gives such steps, the Outcome says so and what was done.
6. **Each enclosed area.** With Form and "Inner shapes: Each", each area is shaded as its own form, and the background follows each area's shade.
7. **Everything else as with a background today:** the order of drawing (background first, both insert calls), the pen colours, the tag, Replace, the cost line counting the background's marks apart, the sample on the Tone page, the Layer row's White text, the rule for the outline's ink. The main screen's Tone row adds "shade only" after the background's colour when that is what will be drawn.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx` for the row, `src/tone.ts` and its tests only if the area cannot be made with what exists, the README's lines on Background, [[TST-0002-Tone-Fill-On-Device]] (new steps), FEAT-0001's row table, and a picture `docs/images/background-shade-only.png` made with the real code: a ball and a rectangle at true page size; Shading Flat with a side light, Flat with Front, Form with a side light and Form with Front; Dots and Lines; black marks on light grey and white marks on dark grey; each with Covers "Whole shape" and "Shade only" side by side; and one row with Boundary Hard and one with Soft.

Constraints: only the coordinator builds and commits. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice. The tag `tone-fill` does not change. With Covers on "Whole shape" every fill draws exactly what it drew before; the fingerprint tests pass untouched. Edge tone does not change.

## Risk scan for this task
No new dependency, permission, setting or path. The Tone page gets one more row and scrolls further (it already scrolls). "Shade only" draws fewer background marks than "Whole shape", so a fill gets no slower ([[RISK-0001-A-Fill-May-Take-Too-Long]]).

## Definition of Done
- [x] The Covers row shows, starts, greys out and reads as in steps 1 to 3, in Shape tone only. Evidence: the first two tests of "A Covers row" in `__tests__/plan.test.ts`; `App.tsx` adds the row only where `tonePageRows('fill')` lists it, read twice.
- [x] "Shade only" draws the background as in steps 4 to 6, with unit tests: the background stays inside the shaded part, no pattern mark lies outside it, the thinning rows do not move it, Shading None and Solid fall back to the whole shape. Evidence: tests three to seven of "A Covers row"; the limits are in the Outcome.
- [x] Step 7 holds, with tests for the cost line and the main screen's Tone row. Evidence: the last three tests of "A Covers row"; the fingerprint tests pass untouched.
- [x] The picture is made with the real code and looked at; what looks wrong in it is written in the Outcome.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence: `npx jest --runInBand` 538 passed, 0 failed, exit 0; tsc exit 0; eslint exit 0 (2026-12-14).
- [x] On the Supernote: a Shape tone fill with Shading Flat, a grey background and "Shade only" shows grey only under the shade, with a clean edge. [[TST-0002-Tone-Fill-On-Device]] has the steps. Met on 2026-12-15 on 1.0.0: [[TST-0002-Tone-Fill-On-Device]] step 51 (Edwin: "That is all correct ...", with the size Fine refused as designed); an earlier fill of 2026-12-14 is in the same Evidence.

## Outcome

The Covers row is built, and the background under the shade only is drawn by `shadeBackgroundLines` in `src/plan.ts`. `src/tone.ts` is unchanged. The device check is still open.

**What Shape tone's Solid draws today.** Solid ignores Shading. Under Flat and under Form it covers the whole area evenly, with level lines 4 px wide and 3 px apart. So the background with Whole shape is the same Solid tone as before, and Shade only cuts those same lines short.

**Whether Boundary and Core move the shade's end.** `profileShare` in `src/tone.ts` decides. Soft fades to nothing exactly at the Reach, and Hard stops at the Reach, so Boundary does not move the end. Core with Hard does not move it either. Core with Soft does: it carries a tail of shade past the Reach, to 1.25 times the Reach (`CORE_SOFT_END`). Edge tone squeezes that tail back into its band; Shape tone does not. The background follows the real shade, so with Soft and Core on it reaches 1.25 times the Reach. This departs from step 4, which lists Core among the rows that do not move the edge.

**How the shaded part is found.** The background lays the Solid tone's level lines, at the same heights. It walks each line in 1 px steps and keeps the stretches where `fadeShare` gives a share above 0, at the point or 1 px left, right, above or below it. A lit gap of 4 px or less along a line is bridged. Each end of a stretch is then found between its last shaded pixel and the first lit one by eight halvings, to 1/256 px. The ends are pulled in by 2 px for the pen's round end, as Solid does. With every point shaded this gives exactly the Solid tone's lines. With Inner shapes Each it is done for each area with that area's own shade. With "Fade to" above 0, or with no shade, it draws the whole shape.

**Step 5, steps in the edge.** The ends are found for each line to well under a pixel, so the edge steps only by the 3 px between lines. Solid's own edge against the outline still follows the region's 2 px cells, as before. The Form fade with a side light (the "lit" fade) is itself worked out per 2 px cell in `src/tone.ts`, so its shade has a lumpy outline. Where its share sits near 0 over an area it also switches between shade and none from pixel to pixel. The 1 px look-around and the 4 px bridging are there for that. Fixing the lit fade would change the fingerprint tests, so it is not done here.

**Marks for one shape.** A ball 130 px across, Dots, Density 30 %, Light grey: Whole shape draws 19 dots and 43 background lines, 4,315 px of line. Shade only draws 36 lines (2,097 px) with Flat ↖, 23 (1,164 px) with Flat Front, 45 (2,378 px) with Form ↖ and 23 (1,265 px) with Form Front. Form ↖ gives more marks than Whole shape because some lines are cut in two, but less ink.

**The picture**, `docs/images/background-shade-only.png`. Rows: Flat ↖, Flat Front, Form ↖ and Form Front, each with Boundary Soft and Hard. Columns: Dots and Lines, black on light grey and white on dark grey, each Whole shape then Shade only. Each panel holds a ball and a rectangle at true page size, with Inner shapes Each. What looks wrong in it, looked at three times enlarged:
1. With Boundary Hard, full-size dots sit right at the edge and stick out past the grey by up to their radius. White dots on dark grey then look bitten off where they cross onto the paper. With Soft the dots have shrunk to nothing there, so it does not show. The test checks the middle of each dot only.
2. Form with a side light gives a lumpy edge with flat shelves, for example at the lower left of the ball. On the rectangle there is a gap at the lower right corner where two shaded parts meet. That is the shape of the lit fade itself; the dots follow it too. In that corner the ends of pattern lines reach up to 2.5 px past the grey; elsewhere they stay within 1.2 px.
3. Enlarged, the edge shows the small scallops of the lines' round ends, 3 px apart. At true size they do not show.
4. At the top of the ball the background's first line runs on the outline's ink, as Whole shape's does.

**Readings chosen.** Covers is not one of the `RowKey` rows: it has its own name and texts, and `tonePageRows` now returns `TonePageRow`. The Tone row adds ", shade only" after the colour only when Shade only will be drawn. The background's line ends may lie up to 1 px into the lit part, because of the look-around.

**Tests.** `npx jest --runInBand`: 538 passed, 0 failed (ten new tests in "A Covers row"). Three earlier tests changed because the settings gained `covers`: the defaults, the count of remembered settings (24) and the Tone page's rows for Shape tone. The README's Background lines, FEAT-0001's row table and [[TST-0002-Tone-Fill-On-Device]] steps 51 and 52 are updated.

2026-12-15: the row moved to the last row of the Shading page, under the name "Background covers", in [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]. The main screen's Shading row now names "Shade only", and the Tone row no longer adds ", shade only".
