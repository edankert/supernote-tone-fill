---
type: "[[task]]"
id: TASK-0023
title: "Edge tone reads the light: Front, the Form shadow and the new Cast shadow in the tone maths"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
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
- [x] `Light` and `Shadow` are exported; `EdgeOptions` and `EdgeBand` take the light and the shadow kind; `EdgeSide` is gone. Evidence: `src/tone.ts`; `npx tsc --noEmit` exits 0; test "keeps the light and the shadow kind on the band …". `EdgeSide` now lives in `src/plan.ts` only, for the Side row (see the Outcome).
- [x] Form with each light and with Front draws what Side and Both drew: every existing Edge tone test passes with only its options changed, and a test compares the marks of Form ↖ and Front with the marks recorded from Side ↖ and Both before the change. Evidence: the 420 tests of before pass, with `side` changed to `light` plus `shadow: 'form'` and `'both'` to `'front'`; test "Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew" (42 fingerprints recorded before the change: 7 patterns, Soft, Hard with Core and Soft with Core).
- [x] Unit tests for Cast: the worked values of step 7; a level line with the light ← gives an empty band; a closed circle with the light ↖ gets tone only outside, below and to the right of it, and none inside; a fold line inside a closed outline casts tone inside it; an open S-line gets tone on the side away from the light only; Hard is flat (share 1) to W; Core is ignored with Cast; Front gives an empty band with `ok: true`; the share along a straight line at the same distance varies by at most 0.05; every mark lies in the band; the same input gives the same marks twice. Evidence: the block "Edge tone reads the light: Form, Front and the Cast shadow (TASK-0023)" in `__tests__/tone.test.ts`, 15 tests.
- [x] Every pattern draws in a cast band: Lines, Crossed, Dots, Solid, Along, Layered and Strokes; Along and Strokes as in step 14. Evidence: tests "draws every pattern in a cast band …", "draws Along in a cast band at 1, 2, 3 … gaps …" and "starts Strokes in a cast band at the line, on its shadow side …".
- [x] Works with `BENT_LINE_AS` set to `'pieces'`: Along in a cast band through `drawnElements` both ways. Evidence: test "draws Along in a cast band as polygons or as straight pieces (BENT_LINE_AS 'pieces') …".
- [x] The screen draws as before: `src/plan.ts` passes the old Side through (step 3), and every test in `__tests__/plan.test.ts` passes. Evidence: `edgeOptionsOf` and `edgeSampleBand`; all of `__tests__/plan.test.ts` passes, with the options changed as in the Outcome.
- [x] A picture made with the real code, `docs/images/cast-shadow.png`, looked at before reporting, and what looks wrong said in the Outcome. Four drawings: a ball (a closed circle), a box (a closed square of four straight strokes, as Smart Straight Line draws them), an open S-shaped line, and a closed outline with a fold line inside it. Light to the top left, Width Medium. Three rows: Cast Soft, Cast Hard, and Form (Soft) with Cast (Soft) drawn together. Two columns per drawing: Lines 45° and Dots. Evidence: the picture, looked at; see the Outcome.
- [x] The times of step 16 and the counts of step 17 are in the Outcome. Evidence: the Outcome's two tables.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 435 passed (420 before); tsc and eslint exit 0.

## Outcome
Built on 2026-12-13; not yet built into a plugin or run on the Supernote. Nothing on the screen changed.

**What was built.** Edge tone's band in `src/tone.ts` no longer takes a Side. It takes the light (a direction or Front) and the kind of shadow (Form or Cast). Form is the old rule with the light in place of the Side arrow, and Front in place of Both: its marks are the same, mark for mark. Cast is new: a spot gets tone when the ray from it toward the light crosses a lassoed line within the Width. The share falls with that distance (Soft) or stays 1 up to the Width (Hard).

**Exports and option fields for [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]].**
- `type Light = FadeDirection | 'front'`.
- `type Shadow = 'form' | 'cast'`.
- `EdgeOptions = {light: Light; shadow: Shadow; width: EdgeWidth; closeGaps: CloseGaps; underInk?: boolean; boundary?: Boundary; core?: boolean}`. `side` is gone.
- `EdgeBand` has `light: Light` and `shadow: Shadow` in place of `side`. A light that is not one of the nine values is read as Front, as a bad Side was read as Both. `band.core` is always false for a Cast band, because Core does not apply to Cast.
- `EdgeSide` is gone from `src/tone.ts`.
- Cast with the light at Front returns `{ok: true}` with a band of no cells (`areaPx` 0), so the screen can show its message.

**What changed in `src/plan.ts` and the plan tests (step 3).** In `src/plan.ts`: `EdgeSide` (`FadeDirection | 'both'`) is now declared there, because the Side pad, `sideWords`, `EdgeSettings` and `edgeOptionsOf` still use it until TASK-0024. `edgeOptionsOf` returns `{light, shadow: 'form', width, closeGaps, underInk}`, with `'both'` passed as `'front'`. `edgeSampleBand` asks for `{light: 'down', shadow: 'form', …}`. `App.tsx` needed no change: it calls `edgeOptionsOf` with the remembered Side, as before. In `__tests__/plan.test.ts` the `findEdgeBand` calls pass `light` and `shadow: 'form'`. The test of `edgeOptionsOf` now expects `{light: 'left', shadow: 'form', …}` in place of `{side: 'left', …}`. That is the one expectation that changed, because the function's result has new field names.

**How Cast is found.** Every ray runs the same way, along the light. So each piece of the lines is kept in strips across the light, 4 px wide (`CAST_STRIP_PX`). A spot looks only at the pieces of its own strip and takes the nearest crossing in front of it, exactly on the piece. A piece that runs along the light is not kept, so a ray never crosses it. The wall test of step 9 looks at the cell of the crossing point. It asks whether a cell outside every enclosed area, and not under the ink, lies within half the line's width, the Close gaps widening and one cell.

Departures from the note, and readings of points it left open:
- **A cell whose centre lies under the ink gets cast tone only as a neighbour of the band**, one cell deep, as in step 12. The note's rule would also give tone to the inner half of an outline's ink on the side facing the light. That is because a spot under the ink lies outside every enclosed area (step 10). The marks there would thicken the outline on its inside. Form is unchanged.
- **Strokes in a Cast band start only in their own line's shadow.** A station gets a stroke only when the ray from its probe spot crosses the station's own line. The crossing must lie within 4 times the probe's distance of the station (`STROKE_CAST_NEAR`). A stroke also ends where the crossing jumps to another line or another part of its own line. The first picture showed why. Strokes rose from the inner side of the outline's bottom wall into the shadow of the fold. They also grew from sides that run nearly along the light. Strokes in a Form band are unchanged.
- **A spot on a line's centre has c = 0** (share 1). A crossing up to 10⁻⁹ px behind the spot still counts, so a spot on the line does not lose its crossing to rounding.
- **`fingerprint` in `__tests__/tone.test.ts` moved to the top of the file** so the new block can use it. No test changed.

**Picture.** `docs/images/cast-shadow.png`: four drawings (a ball of radius 110 px; a box of four straight strokes, 200 px; an open S-line; a closed outline like a hanging cloth with a fold line inside), light top left, Width Medium. Rows: Cast Soft, Cast Hard, Form Soft (blue) with Cast Soft (grey). Two columns per drawing: Lines 45° at 40 % Medium, and Dots Fine at 60 %. It was drawn by a temporary script outside the repo that imports `src/tone.ts` and writes an SVG, converted with `rsvg-convert`. A second picture with Along, Strokes, Solid, Layered and Crossed was looked at and not kept.

What looks wrong in the picture:
- Where Form and Cast are drawn together, they read as two separate tones that meet at the line. Their lines and their dot grids are not lined up across the line. With Dots, both fills put dots right beside the ink, so the outline looks thicker there.
- Where a line runs nearly along the light, its cast shadow is a thin sliver. On the S-line's two ends this shows as a row of short ticks with Lines, and as a few stray dots trailing off the line's bottom end with Dots. This is correct by the rule but looks like noise.
- With Lines Soft, the cast shadow of the ball and of the S-line looks thin: few lines, ending raggedly. Each line ends at its own threshold, as for Form.
- The box's shadow ends at its two far corners in a 45° cut, along the light. That is what step 7 asks for, but it is easy to read as a mistake.
- In the second picture (not kept), Strokes from the S-line's left bulge run long, nearly along the line, across the shorter strokes from the upper arc. Form has the same fault, so it was left as it is.

**Time (step 16)**, on the Mac with Node, the median of 9 runs, light top left; "band" is `findEdgeBand` alone:

| Drawing | Width | Form band | Cast band | Form band + Lines 100 % Fine | Cast band + Lines 100 % Fine |
|---|---|---|---|---|---|
| Cloud of `docs/images/edge-tone-band.png` | Medium | 17 ms | 19 ms | 23 ms | 23 ms |
| Cloud | Wide | 22 ms | 24 ms | 30 ms | 34 ms |
| Box 600 × 600 px | Medium | 31 ms | 29 ms | 42 ms | 38 ms |
| Box 600 × 600 px | Wide | 38 ms | 38 ms | 54 ms | 50 ms |
| Box 600 × 600 px with 8 wavy lines inside | Medium | 40 ms | 48 ms | 72 ms | 85 ms |
| Box 600 × 600 px with 8 wavy lines inside | Wide | 47 ms | 58 ms | 78 ms | 117 ms |

Cast takes at most 1.25 times as long as Form to find the band, well under three times. The last drawing's Wide Cast band has 95,835 cells. The unit test "finds the cast band of a 600 × 600 px drawing and fills it with Lines in well under a second" ran in 411 ms under Jest.

**Mark counts (step 17)**, as straight marks or dots (Along in pieces), light top left, Width Medium:

| Drawing | Pattern | Form Soft | Cast Soft | Cast Hard |
|---|---|---|---|---|
| Ball | Lines 45°, 40 % | 30 | 30 | 41 |
| Ball | Dots Fine, 60 % | 106 | 120 | 114 |
| Box | Lines 45°, 40 % | 43 | 51 | 65 |
| Box | Dots Fine, 60 % | 120 | 141 | 140 |
| S-line | Lines 45°, 40 % | 30 | 28 | 47 |
| S-line | Dots Fine, 60 % | 143 | 126 | 125 |
| Outline with a fold | Lines 45°, 40 % | 74 | 80 | 100 |
| Outline with a fold | Dots Fine, 60 % | 211 | 249 | 252 |
| Cloud | Lines 45°, 40 % | 118 | 107 | 139 |
| Cloud | Dots Fine, 60 % | 308 | 351 | 334 |
| Cloud | Layered 45°, 60 % | 266 | 242 | 246 |
| Cloud | Along, 40 % | 321 | 316 | 601 |
| Cloud | Strokes, 40 % | 169 | 143 | 162 |

No Cast fill draws more than twice the marks of Form with the same light and width. The largest is Along with Hard on the cloud, 601 against 321 (1.87 times). So [[RISK-0001-A-Fill-May-Take-Too-Long]] gets no new line.

**Tests.** `npm test`: 420 passed before, 435 after (15 new, in the block "Edge tone reads the light: Form, Front and the Cast shadow (TASK-0023)" of `__tests__/tone.test.ts`). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0.
