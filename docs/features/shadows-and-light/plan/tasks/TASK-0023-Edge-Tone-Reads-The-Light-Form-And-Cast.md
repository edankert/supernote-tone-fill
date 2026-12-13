---
type: "[[task]]"
id: TASK-0023
title: "Edge tone reads the light: Front, the Form shadow and the new Cast shadow in the tone maths"
status: backlog
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
parent: "[[FEAT-0004-Shadows-And-The-Light]]"
effort: "L"
due: ""
depends: ["[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]"]
blocks: ["[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# Edge tone reads the light: Front, the Form shadow and the new Cast shadow in the tone maths

Edge tone's band stops taking a Side and takes the light instead: one of the eight directions or Front. With the Form shadow it draws what it draws today, the light's arrow in place of the Side arrow and Front in place of Both. The new Cast shadow puts tone behind each lassoed line, away from the light, as far as the Width. Nothing on the screen changes in this task; unit tests and a picture show the result.

Edwin's words are in `source`; the accepted design is on [[FEAT-0004-Shadows-And-The-Light]], "Edge tone". This task starts when [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]] is done.

Files: `src/tone.ts`, `__tests__/tone.test.ts`, `src/plan.ts` (only so that it still compiles; see step 3), `__tests__/plan.test.ts` (only the same), `docs/images/cast-shadow.png` (new), [[RISK-0001-A-Fill-May-Take-Too-Long]] (only as said under "Mark counts and time").

Constraints (from [[FEAT-0004-Shadows-And-The-Light]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins and artists are named only in notes under `docs/`: not in the code, its comments, the screen texts or the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. No temporary scripts in the repo: a picture is drawn by a script outside the repo that imports the real code.

## What the code does today
All in `src/tone.ts` unless said otherwise.
- `type EdgeSide = FadeDirection | 'both'`. `EdgeOptions` is `{side, width, closeGaps, underInk?}`, plus `boundary` and `core` after [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]].
- `findEdgeBand(strokes, page, opts)` keeps the straight pieces of the lines (`sx`, `sy`, `svx`, `svy`, `lineOf`), finds the enclosed areas with `findInside`, and for each spot the nearest point q on the lines. `ruleShare` gives the share: 0 at a free end, 0 outside every enclosed area beside a line that borders one, else from d and f, with f = 1 when the side is `'both'` and `axis = FADE_AXIS[side]` otherwise.
- `EdgeBand` is a `Region` plus `side`, `widthPx`, `lines`, `toLine`, `share(x, y)` and `distance(x, y)`. `edgeLines`, `edgeMarks` and the Strokes pattern draw in it.
- `src/plan.ts` builds the options in `edgeOptionsOf` from the remembered Side; `edgeSampleBand` finds a band for the sample. [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] changes the screen; this task changes only what it must for `npx tsc --noEmit` to pass.

## The behaviour
Terms: the **light** is where the light comes from, as on [[FEAT-0004-Shadows-And-The-Light]]. `FADE_AXIS[light]` points from the drawing toward the light; for the top-left light it points up and to the left.

### The light replaces Side
1. New exported types: `type Light = FadeDirection | 'front'` and `type Shadow = 'form' | 'cast'`. [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] uses `Light` for the screen's light as well.
2. `EdgeOptions` becomes `{light: Light; shadow: Shadow; width: EdgeWidth; closeGaps: CloseGaps; underInk?: boolean; boundary?: Boundary; core?: boolean}`. `side` and `EdgeSide` go. `EdgeBand` keeps `light` and `shadow` in place of `side`.
3. In `src/plan.ts`, `edgeOptionsOf` and `edgeSampleBand` pass the remembered Side through as the light (`'both'` becomes `'front'`) with `shadow: 'form'`, so the screen draws as before until [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]. Say in the Outcome what changed there.

### The Form shadow
4. Form is today's rule with a = `FADE_AXIS[light]`: a spot gets tone when it lies on the light's side of its nearest line. With Front, f = 1 on both sides of a line, as with Both today. Closed outlines get tone only inside, the free-end rule stays, and Boundary and Core act as in [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]].
5. Form with a light, Soft and Core off draws mark for mark what Side with the same arrow drew; Front draws what Both drew. The existing Edge tone tests change only in their options (`side: 'both'` becomes `light: 'front', shadow: 'form'`, an arrow becomes the same arrow as `light`); their expectations stay as they are.

### The Cast shadow
6. For a spot p, follow the ray from p toward the light, along `FADE_AXIS[light]`. Let c be the distance from p to the first point where the ray crosses the centre of a lassoed line: any piece of any stroke that `findEdgeBand` uses. If the ray crosses no line within W, the spot gets no cast tone. Else s = c / W, and share = `profileShare(s, {reach: 1, boundary, core: false})`: Soft gives 1 − c / W, Hard gives 1 for c < W. Core never applies to Cast.
7. Worked example. A vertical line at x = 100 from y = 0 to y = 200; the light from the left (←), W = 60, Soft. The spot (130, 100): its ray runs left and crosses the line at x = 100, so c = 30 and the share is 0.5. The spot (170, 100): c = 70 > 60, no tone. The spot (70, 100): its ray runs left and crosses nothing, no tone. The spot (130, 230): the ray passes below the line's end, no tone, so the shadow ends square along the light. With the light ↖ the ray runs at 45°, so the spot (130, 100) has c = 30 × √2 ≈ 42.4 and share ≈ 0.29.
8. A line that runs along the light throws no shadow: a level line with the light ← or → gives an empty band.
9. **No shadow from an outline into its own inside.** A spot that lies inside an enclosed area gets no cast tone when the line its ray crosses first is a wall at the crossing point. A line is a wall at a point when a cell that lies outside every enclosed area, and not under the ink, is within half the line's width, plus the Close gaps widening, plus one cell, of that point. The enclosed areas are found as Form finds them (`findInside` with Close gaps and inner shapes counted as inside). So a closed ball throws its shadow outside only. A free line inside an enclosed area, such as a fold, has enclosed cells on both sides and is not a wall, so it casts tone inside. An inner closed shape, such as an eye in a face, also has enclosed cells on both sides with inner shapes counted as inside, so it casts tone inside the face too.
10. A spot outside every enclosed area gets cast tone from any line, a wall included: that is the shadow a closed outline throws.
11. **Front gives no cast shadow.** With the light at Front, Cast returns `{ok: true}` with a band of no cells (`areaPx` 0). [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] shows the message.
12. **The band** is the cells whose centre has a share > 0, plus, unless `underInk` is false, the cells under the ink next to one of those, which take the largest share of their neighbours, as for Form. There is no free-end rule for Cast: the shadow of a line's end is cut along the light by the rule itself.
13. The crossing is found exactly on the pieces, not on the 2 px grid, so the edge of the shadow does not step from cell to cell. A ray through the joint of two pieces counts as one crossing; a ray that runs along a piece does not cross it. How the pieces near a ray are found is the implementer's choice (a walk over the grid cells the ray passes, with the pieces each cell keeps, is one way).
14. `band.distance(x, y)` stays the distance to the nearest line, so Along and Strokes work in a cast band as in a form band: Along's lines lie at whole gaps from the line and end where the share runs out, and strokes start at the line on its shadow side and end where the share falls under their threshold.

### Form and Cast together
15. Form and Cast drawn together are two fills. Nothing in the maths joins them.

### Mark counts and time
16. Give in the Outcome the time to find a Cast band for the cloud of `docs/images/edge-tone-band.png` and for an area of 600 × 600 px on the Mac, against Form's time for the same (17 to 56 ms in [[TASK-0019-Edge-Tone-Band-And-Its-Fade]]). If Cast takes more than about three times as long, say so; the screen finds the band again on each tap.
17. Give the mark counts of the picture's Cast fills. Add one line to [[RISK-0001-A-Fill-May-Take-Too-Long]] only if a Cast fill draws more than twice the marks of Form with the same light and width.

## Assumptions
- **c is measured to the line's centre**, as d is for Form.
- **"The wall of an enclosed area" means a line with a cell outside every enclosed area beside it** at the crossing point. An inner arc or fold inside an area is not a wall, so it casts inside.
- **No free-end rule for Cast.**

## Definition of Done
- [ ] `Light` and `Shadow` are exported; `EdgeOptions` and `EdgeBand` take the light and the shadow kind; `EdgeSide` is gone.
- [ ] Form with each light and with Front draws what Side and Both drew: every existing Edge tone test passes with only its options changed, and a test compares the marks of Form ↖ and Front with the marks recorded from Side ↖ and Both before the change.
- [ ] Unit tests for Cast: the worked values of step 7; a level line with the light ← gives an empty band; a closed circle with the light ↖ gets tone only outside, below and to the right of it, and none inside; a fold line inside a closed outline casts tone inside it; an open S-line gets tone on the side away from the light only; Hard is flat (share 1) to W; Core is ignored with Cast; Front gives an empty band with `ok: true`; the share along a straight line at the same distance varies by at most 0.05; every mark lies in the band; the same input gives the same marks twice.
- [ ] Every pattern draws in a cast band: Lines, Crossed, Dots, Solid, Along, Layered and Strokes; Along and Strokes as in step 14.
- [ ] Works with `BENT_LINE_AS` set to `'pieces'`: Along in a cast band through `drawnElements` both ways.
- [ ] The screen draws as before: `src/plan.ts` passes the old Side through (step 3), and every test in `__tests__/plan.test.ts` passes.
- [ ] A picture made with the real code, `docs/images/cast-shadow.png`, looked at before reporting, and what looks wrong said in the Outcome. Four drawings: a ball (a closed circle), a box (a closed square of four straight strokes, as Smart Straight Line draws them), an open S-shaped line, and a closed outline with a fold line inside it. Light to the top left, Width Medium. Three rows: Cast Soft, Cast Hard, and Form (Soft) with Cast (Soft) drawn together. Two columns per drawing: Lines 45° and Dots.
- [ ] The times of step 16 and the counts of step 17 are in the Outcome.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.

## Outcome
Not started.
