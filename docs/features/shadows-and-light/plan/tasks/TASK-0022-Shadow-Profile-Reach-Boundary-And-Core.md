---
type: "[[task]]"
id: TASK-0022
title: "The shadow's profile in the tone maths: Reach, a hard or soft boundary, and a core shadow"
status: backlog
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
parent: "[[FEAT-0004-Shadows-And-The-Light]]"
effort: "L"
due: ""
depends: []
blocks: ["[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# The shadow's profile in the tone maths: Reach, a hard or soft boundary, and a core shadow

The tone maths learns three new ways to shape a shadow: how much of the form it covers (Reach), whether its edge fades or stops at a clean line (Boundary), and a darker band just inside the edge with half the tone behind it (Core). They act on the Lit fade with an arrow, on Lit with the light at Front (the Outline maths), and on Edge tone's band. Nothing on the screen changes in this task; unit tests and pictures show the result.

Edwin's words are in `source`; the accepted design is on [[FEAT-0004-Shadows-And-The-Light]], "The shadow's profile". This is the first of its three tasks.

Files: `src/tone.ts`, `__tests__/tone.test.ts`, `docs/images/shadow-profile-lines.png`, `docs/images/shadow-profile-layered.png` and `docs/images/shadow-profile-dots.png` (new), [[RISK-0001-A-Fill-May-Take-Too-Long]] (only as said under "Mark counts").

Constraints (from [[FEAT-0004-Shadows-And-The-Light]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins and artists are named only in notes under `docs/`: not in the code, its comments, the screen texts or the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. No temporary scripts in the repo: a picture is drawn by a script outside the repo that imports the real code.

## What the code does today
All in `src/tone.ts`.
- `fadeField(region, fade)` turns the Fade settings into a `FadeField`, whose `share(x, y)` runs from 1 (the chosen density) to 0 (the "Fade to" density). For the shapes `'outline'` and `'lit'` it calls `wallField`. `fadeShare(region, fade)` gives the same share to tests and pictures.
- `wallField(region, fade)` reads `wallMeasuresOf(region)`: per cell, `toWall` (distance to the nearest wall), `halfWidth` (the local half-width w) and, per light direction, `against` (from `distanceAlong`).
  - Outline: `fromWall = min(1, d / w)`. With `toward: 'middle'` the share is `1 − fromWall` (dark walls); with `'edges'` it is `fromWall` (a dark middle).
  - Lit: n is how far a spot is from the wall away from the light, going straight away from it; the share is `1 − min(1, n / (2w))`. The light's side is `fade.direction` (`FADE_AXIS`).
- The patterns read the share through `inkAt(f) = to + (coverage − to) × f`, in `addLineSet` and `traceAlong`, and the same way in `addDots` and `addLayers`. Each line of a set has a threshold, `(FADE_ORDER[k % 8] + 0.5) / 8` of the darkest ink, and ends where the ink falls under it. With "Toward the light" Breaks up (`styleOf` sets `breaks`), a line turns into dashes and dots where the ink lies within a zone under its threshold (`walkStyledLines`, `styledAlongPath`).
- `findEdgeBand(strokes, page, opts)` finds Edge tone's band. Its rule, in `ruleShare`, gives share = 1 − d / (W × f^0.8) (`EDGE_SLANT` is 0.8). `edgeLines` and `edgeMarks` draw the patterns in it with the band's share as the fade and "Fade to" 0. The Strokes pattern ends each stroke where `band.share` falls under the stroke's own threshold.
- The tests "draws mark for mark what build 0.1.8 drew …" in `__tests__/tone.test.ts` fingerprint the marks of every pattern with every fade, Outline and Lit included.

## The behaviour
Terms, as on [[FEAT-0004-Shadows-And-The-Light]]: **s** is where a spot lies across the shadow, 0 where it is darkest today and 1 at the far end; **r** is the reach; the **profile** turns s into the share.

### The profile
1. A new exported function turns s into the share. Suggested: `profileShare(s: number, profile: ShadowProfile): number`, with `type Boundary = 'soft' | 'hard'`, `type ShadowProfile = {reach: number; boundary: Boundary; core: boolean}` and `PLAIN_PROFILE = {reach: 1, boundary: 'soft', core: false}`. Also `type Reach = 'third' | 'half' | 'most' | 'all'` and `REACH_SHARE: Record<Reach, number> = {third: 1/3, half: 1/2, most: 2/3, all: 1}`, for [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]].
2. The four cases, for s ≥ 0:
   - **Soft, Core off:** share = max(0, 1 − s / r).
   - **Hard, Core off:** share = 1 where s < r, else 0.
   - **Hard, Core on:** 0.5 where s ≤ 0.68 r; 1 where 0.68 r < s < r; 0 where s ≥ r.
   - **Soft, Core on:** 0.5 where s ≤ 0.48 r; from there rising in a straight line to 1 at 0.68 r; 1 up to r; falling in a straight line to 0 at 1.25 r; 0 beyond.
3. The numbers are named constants, for example `CORE_DARK_FROM = 0.68`, `CORE_HALF_TO = 0.48`, `CORE_HALF_SHARE = 0.5`, `CORE_SOFT_END = 1.25`.
4. Worked values with r = 0.5. Soft, Core off: s = 0.25 gives 0.5, s = 0.5 gives 0. Hard: s = 0.49 gives 1, s = 0.5 gives 0. Hard with Core: s = 0.3 gives 0.5, s = 0.4 gives 1. Soft with Core: s = 0.1 gives 0.5, s = 0.29 gives 0.75, s = 0.4 gives 1, s = 0.5625 gives 0.5, s = 0.625 and beyond give 0.

### Lit and the Outline maths
5. `Fade` gets an optional field `profile?: ShadowProfile`. Left out, it is `PLAIN_PROFILE`, so every caller that exists today gets today's shares. Only the shapes `'lit'` and `'outline'` read it; Straight, Mirrored and Round ignore it.
6. **Lit with an arrow:** s = min(1, n / (2w)), the measure `wallField` has today. share = `profileShare(s, profile)`.
7. **Outline, `toward: 'middle'`** (Lit with the light at Front, dark walls): s = min(1, d / w). share = `profileShare(s, profile)`.
8. **Outline, `toward: 'edges'`** (the reverse, a dark middle): s = 1 − min(1, d / w), counted from the middle line. share = `profileShare(s, profile)`. With Reach Half and Soft the tone lies in the middle half of the pipe's width, darkest on the middle line.
9. With `PLAIN_PROFILE`, steps 6 to 8 give exactly today's shares: 1 − s for Lit and for Middle, and d / w for Edges.
10. Inner shapes Each: every area gets the same profile, measured against its own walls, as the fade is today.

### Edge tone's Form shadow
11. `EdgeOptions` gets optional `boundary?: Boundary` and `core?: boolean`; left out, Soft and Off. In `ruleShare`, s = d / (W × f^0.8) and share = `profileShare(s, {reach: 1, boundary, core})`.
12. The band is the cells whose centre has share > 0, as today. So with Soft and Core on the band reaches 1.25 × W × f^0.8 (an assumption on [[FEAT-0004-Shadows-And-The-Light]], open question 1). The cells under the ink take the largest share of their neighbours, as today.
13. The free-end rule and the rule for enclosed areas of [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] are unchanged.

### Every pattern on the profile
14. **Lines, Crossed, Layered, Along and Dots** need no new way of drawing: they read the new share through the `inkAt` they have. What that gives:
   - With **Hard**, the share is 1 or 0. Every line of every set runs at the full density up to the boundary and stops there. Beyond it the tone has the "Fade to" density in Tone fill, and there is none in Edge tone. Dots keep their full size up to the boundary. Layered draws every set the chosen density has, up to the boundary. Along's lines run at whole gaps up to the boundary.
   - With **Core**, the share is 1 in the core band and 0.5 behind it. Behind the core, Lines and Along draw only the lines whose threshold the half tone reaches (about half of them), Crossed's two sets each thin out the same way, Layered draws fewer sets (only those whose `LAYER_FROM` the half tone reaches), and dots are the size of the half tone. In the core band everything is at the chosen density, so the core reads as closer lines, more sets of Layered, or bigger dots.
15. **"Toward the light" with Hard** does nothing: the marks are the same as with Stops. `styleOf` gives `breaks: false` when the profile's boundary is Hard. Reason: the share jumps, so no line ends gradually.
16. **No line breaks up across the flat half tone.** Today a line breaks up wherever the ink lies within its zone under its threshold. On a flat share of 0.5, a line whose threshold lies just above the half tone would be dashes all the way across that part. A line therefore breaks up only where the share changes along it. On the flat part a line is drawn whole or not at all, as with Stops. This holds for Lit and Edge tone, Soft and Hard, and for Along.
17. **Strokes** (Edge tone only, [[TASK-0020-Strokes-Pattern]]):
   - With Hard, every stroke runs until the band's edge, or until the distance to the line stops growing, or until it would crowd another stroke, as today.
   - With Core, a stroke whose threshold is above the share at the line starts where the share first reaches its threshold, walking out from the line, and ends where the share falls under it again. A stroke whose threshold the half tone reaches starts at the line as today. So the core band gets more strokes than the half tone near the line. Strokes shorter than `EDGE_MIN_MARK_PX` (4 px) are still dropped.
18. **Solid** does not change. In Tone fill a solid tone has no fade. In Edge tone, Solid fills the band of Soft, Core off, evenly, whatever Boundary and Core say ([[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] greys those rows for Solid).
19. The same input gives the same marks twice. `MAX_MARKS` and the cost line's estimate are unchanged.

### Mark counts
20. Measure, on the ball and the pipe of the pictures lit from the top left at Reach Half, the number of marks for Lines, Layered and Dots with Soft, Hard, Soft with Core and Hard with Core; and the same for Edge tone on the cloud. Put the numbers in the Outcome. Add one line to [[RISK-0001-A-Fill-May-Take-Too-Long]] only if a Hard or Core fill draws more than twice the marks of Soft with the same reach.

## Assumptions
- **s stays capped at 1 for Lit with an arrow**, as today (min(1, n / (2w))). So with Reach All and Core on, the darkest band lies just inside the wall nearest the light.
- **Hard's boundary is s < r with and without Core** (on [[FEAT-0004-Shadows-And-The-Light]], Assumptions).
- **With Soft and Core on, Edge tone's band reaches 1.25 × W** where a line faces the light squarely (on [[FEAT-0004-Shadows-And-The-Light]], open question 1).
- **Strokes with Core start where the share reaches their threshold.** The brief named Strokes among the patterns but did not say how a stroke meets a half tone at the line.

## Definition of Done
- [ ] `profileShare` (or the name the implementer chooses) gives the four cases of step 2, and the worked values of step 4 are unit tests.
- [ ] `fadeShare` with a Lit fade (arrow ↖) on a ball and on a bent pipe, at each Reach and each of the four profile cases, gives the shares of steps 6 and 2: tested at a few spots, among them a spot at s just under and just over r.
- [ ] The same for the Outline maths with Middle and with Edges (steps 7 and 8), Reach Half, Soft: the tone lies in the outer half of each half-width with Middle, in the middle half of the width with Edges.
- [ ] Edge tone's band with Hard is flat (share 1 everywhere in it) and as wide as with Soft; with Soft and Core on it reaches 1.25 × W beside a straight line facing the light squarely, and the share at the line is 0.5.
- [ ] With `PLAIN_PROFILE` and with the profile left out, every share and every mark is as before: the tests "draws mark for mark what build 0.1.8 drew …" and every existing test pass untouched.
- [ ] Hard with "Toward the light" Breaks up draws the same marks as with Stops, for Lines, Crossed, Along and Layered.
- [ ] Core with Breaks up draws no dash or dot on the flat half tone: a unit test on a ball, Lines, a line whose threshold lies just above the half tone.
- [ ] Strokes with Hard run to the band's edge; with Core more strokes start in the core band than in the half tone, and none is shorter than 4 px.
- [ ] Solid in Edge tone fills the same band with any Boundary and Core.
- [ ] Works with `BENT_LINE_AS` set to `'pieces'`: Along with Hard and with Core, through `drawnElements` both ways.
- [ ] Pictures made with the real code, in the manner of `docs/images/outline-fades.png`, looked at before reporting, and what looks wrong said in the Outcome. One picture per pattern: `docs/images/shadow-profile-lines.png` (Lines 45°), `docs/images/shadow-profile-layered.png` (Layered, 60 %) and `docs/images/shadow-profile-dots.png` (Dots, Fine, 60 %). In each, four rows: Soft, Hard, Soft with Core, Hard with Core. Five columns: a ball lit from the top left at Reach Half; the same ball at Reach Most; a bent pipe lit from the top left at Reach Half; the same pipe with the light at Front (Outline maths, Middle) at Reach Half; and the cloud of `docs/images/edge-tone-band.png` in Edge tone, Side to the top left, Width Medium.
- [ ] The mark counts of step 20 are in the Outcome, and [[RISK-0001-A-Fill-May-Take-Too-Long]] has a line only as step 20 says.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.

## Outcome
Not started.
