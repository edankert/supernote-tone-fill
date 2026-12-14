---
type: "[[task]]"
id: TASK-0037
title: "A Covers row in Shape tone: the background under the whole shape, or under the shaded part only"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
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
- [ ] The Covers row shows, starts, greys out and reads as in steps 1 to 3, in Shape tone only.
- [ ] "Shade only" draws the background as in steps 4 to 6, with unit tests: the background stays inside the shaded part, no pattern mark lies outside it, the thinning rows do not move it, Shading None and Solid fall back to the whole shape.
- [ ] Step 7 holds, with tests for the cost line and the main screen's Tone row.
- [ ] The picture is made with the real code and looked at; what looks wrong in it is written in the Outcome.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] On the Supernote: a Shape tone fill with Shading Flat, a grey background and "Shade only" shows grey only under the shade, with a clean edge. [[TST-0002-Tone-Fill-On-Device]] has the steps.

## Outcome
