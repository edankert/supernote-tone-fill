---
type: "[[task]]"
id: TASK-0022
title: "The shadow's profile in the tone maths: Reach, a hard or soft boundary, and a core shadow"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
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
12. The band is the cells whose centre has share > 0 under the rule of Soft without Core, as today, whatever Boundary and Core say. With Soft and Core on, the profile is squeezed into the band so the tone ends at W × f^0.8: share = `profileShare(s × 1.25, {reach: 1, boundary: 'soft', core: true})`, the same as r = 0.8 (coordinator, 2026-12-13; it answers open question 1 of [[FEAT-0004-Shadows-And-The-Light]]). Hard with Core keeps r = 1. The cells under the ink take the largest share of their neighbours, as today.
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
- **With Soft and Core on, Edge tone's tone ends at the Width**, not at 1.25 × W: the soft Core profile is squeezed into the band (coordinator, 2026-12-13, step 12).
- **Strokes with Core start where the share reaches their threshold.** The brief named Strokes among the patterns but did not say how a stroke meets a half tone at the line.

## Definition of Done
- [x] `profileShare` (or the name the implementer chooses) gives the four cases of step 2, and the worked values of step 4 are unit tests. Evidence: test "profileShare gives the four cases, with the worked values of step 4".
- [x] `fadeShare` with a Lit fade (arrow ↖) on a ball and on a bent pipe, at each Reach and each of the four profile cases, gives the shares of steps 6 and 2: tested at a few spots, among them a spot at s just under and just over r. Evidence: tests "Lit from the top left on the ball / bent pipe: share = profileShare(min(1, n / 2w)) …", every spot 7 px apart, every Reach and profile.
- [x] The same for the Outline maths with Middle and with Edges (steps 7 and 8), Reach Half, Soft: the tone lies in the outer half of each half-width with Middle, in the middle half of the width with Edges. Evidence: tests "Outline toward Middle, Reach Half, Soft …", "Outline toward Edges, Reach Half, Soft …" and "Outline with each profile …".
- [x] Edge tone's band with Hard is flat (share 1 everywhere in it) and as wide as with Soft; with Soft and Core on it ends at W beside a straight line facing the light squarely (coordinator, 2026-12-13, step 12), and the share at the line is 0.5. Evidence: tests "Edge tone, Hard: the band is as wide as with Soft and flat …" and "Edge tone, Soft with Core: … the tone ends at the Width".
- [x] With `PLAIN_PROFILE` and with the profile left out, every share and every mark is as before: the tests "draws mark for mark what build 0.1.8 drew …" and every existing test pass untouched. Evidence: 398 existing tests pass untouched; test "with PLAIN_PROFILE, or Soft and no Core in Edge tone, draws mark for mark what it draws without a profile".
- [x] Hard with "Toward the light" Breaks up draws the same marks as with Stops, for Lines, Crossed, Along and Layered. Evidence: test "Hard with "Toward the light" Breaks up draws the same marks as with Stops …", Tone fill and Edge tone, Even and Loose.
- [x] Core with Breaks up draws no dash or dot on the flat half tone: a unit test on a ball, Lines, a line whose threshold lies just above the half tone. Evidence: tests "Core with Breaks up draws no dash or dot on the flat half tone (Lines on the ball)" (40 %: lines at 22.5 % and 27.5 % over a 20 % half tone) and "… in Edge tone and in Along …".
- [x] Strokes with Hard run to the band's edge; with Core more strokes start in the core band than in the half tone, and none is shorter than 4 px. Evidence: tests "Strokes with Hard run to the edge of the band" and "Strokes with Soft / Hard and Core: more strokes cross the core band than the half tone near the line, none shorter than 4 px" (over 1.5 times as many).
- [x] Solid in Edge tone fills the same band with any Boundary and Core. Evidence: test "Solid in Edge tone fills the same band with any Boundary and Core".
- [x] Works with `BENT_LINE_AS` set to `'pieces'`: Along with Hard and with Core, through `drawnElements` both ways. Evidence: test "draws Along with Hard and with Core as polygons or as straight pieces (BENT_LINE_AS 'pieces') …".
- [x] Pictures made with the real code, in the manner of `docs/images/outline-fades.png`, looked at before reporting, and what looks wrong said in the Outcome. One picture per pattern: `docs/images/shadow-profile-lines.png` (Lines 45°), `docs/images/shadow-profile-layered.png` (Layered, 60 %) and `docs/images/shadow-profile-dots.png` (Dots, Fine, 60 %). In each, four rows: Soft, Hard, Soft with Core, Hard with Core. Five columns: a ball lit from the top left at Reach Half; the same ball at Reach Most; a bent pipe lit from the top left at Reach Half; the same pipe with the light at Front (Outline maths, Middle) at Reach Half; and the cloud of `docs/images/edge-tone-band.png` in Edge tone, Side to the top left, Width Medium. Evidence: the three pictures, looked at; see the Outcome.
- [x] The mark counts of step 20 are in the Outcome, and [[RISK-0001-A-Fill-May-Take-Too-Long]] has a line only as step 20 says. Evidence: the Outcome's table; no fill above 1.32 times Soft, so no line was added.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 420 passed (398 before); tsc and eslint exit 0.

## Outcome
Built on 2026-12-13; not yet built into a plugin or run on the Supernote. Nothing on the screen changed.

**What was built.** The tone maths in `src/tone.ts` now shapes a shadow by three new settings: Reach, Boundary (Soft or Hard) and Core. Tone fill's Lit and Outline fades read them from a new optional `profile` field of the fade. Edge tone reads Boundary and Core from two new optional fields of its options. Left out, both give exactly the shares and marks of before. Every pattern reads the new share through the code it had; only "Toward the light" and Strokes needed changes (steps 15 to 17).

**Exports and option fields for [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]] and [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]].**
- `type Boundary = 'soft' | 'hard'`.
- `type ShadowProfile = {reach: number; boundary: Boundary; core: boolean}` and `PLAIN_PROFILE = {reach: 1, boundary: 'soft', core: false}`.
- `type Reach = 'third' | 'half' | 'most' | 'all'` and `REACH_SHARE: Record<Reach, number>` (1/3, 1/2, 2/3, 1). The screen turns its Reach choice into `reach` with it.
- `profileShare(s: number, profile: ShadowProfile): number`, the four cases of step 2.
- `isPlainProfile(profile: ShadowProfile | undefined): boolean`: true for a profile left out or equal to Reach All, Soft, no Core.
- The constants `CORE_DARK_FROM` (0.68), `CORE_HALF_TO` (0.48), `CORE_HALF_SHARE` (0.5) and `CORE_SOFT_END` (1.25).
- `Fade` has the optional field `profile?: ShadowProfile`. Only the shapes `'lit'` and `'outline'` read it.
- `EdgeOptions` has the optional fields `boundary?: Boundary` and `core?: boolean` (Soft and no Core when left out).
- `EdgeBand` has two new fields, `boundary: Boundary` and `core: boolean`: the profile its share was found with. `edgeLines` reads them.

**Edge tone with Soft and Core ends at the Width (coordinator, 2026-12-13).** The note's step 12 had the band reach 1.25 × W. The coordinator decided the tone must end at the Width, so the Width row's text stays true. The soft Core profile is squeezed into the band: the share is `profileShare(s × CORE_SOFT_END, {reach: 1, boundary: 'soft', core: true})`. That is the same as r = 0.8. The half tone then runs to 0.384 W, the darkest band lies from 0.544 W to 0.8 W, and the tone falls to 0 at W. Hard with Core keeps r = 1 (half tone to 0.68 W, darkest from there to W). Lit keeps the profile as step 2 states it. Step 12 and the Definition of Done are updated to match. FEAT-0004's open question 1 asked the same thing; the coordinator's answer is this.

Departures from the note, and readings of points it left open:
- **The coordinator's squeeze multiplies s by 1.25.** The brief said "divide s by 1.25 before applying it, or an equal way". Dividing would stretch the tone out to 1.5625 W, the opposite of the aim. Multiplying is what makes it end at W, so that was built.
- **The band's cells never depend on the profile.** Which cells are in the band, which cells under the ink join it, and where Solid's lines end are all decided by the rule of Soft without Core. With Hard and with the squeezed Core that rule gives the same cells anyway; deciding it once keeps the band the same to the cell for every Boundary and Core, so Solid draws the same marks (step 18) and the cost line does not change.
- **No line breaks up on any flat part of a profile**, not only on the half tone. That includes the paper-or-"Fade to" part beyond the reach. Reason: with a "Fade to" above 0, a line whose threshold lies just above that density would otherwise turn into dashes across the whole lit part of the form. With `PLAIN_PROFILE` nothing changes, so the marks of build 0.1.8 stay.
- **Edge tone with Hard and Breaks up now drops the short marks as Stops does.** `edgeLines` used to keep every short mark with Breaks up, because the dashes are short on purpose. With Hard nothing breaks up, so that exception would have left short marks that Stops drops. They are now dropped, and Hard with Breaks up draws what Stops draws (step 15).
- **Strokes with Core look for their start along the stroke's own slant**, from the edge of the ink, a pixel at a time. The search gives up where the distance to the lines stops growing or the band ends, and the station then gets no stroke. It runs only with Core on, so Strokes without Core are drawn as before.
- **The picture's Lines are at 40 %, size Medium**; the note named only "Lines 45°". Layered is at 45°, size Medium. Lit uses "Fade to" 0.

**Pictures.** `docs/images/shadow-profile-lines.png` (Lines 45°, 40 %), `docs/images/shadow-profile-layered.png` (Layered 45°, 60 %) and `docs/images/shadow-profile-dots.png` (Dots Fine, 60 %). Each picture has four rows (Soft, Hard, Soft with Core, Hard with Core) and five columns: a ball of radius 160 px lit from the top left at Reach Half; the same at Reach Most; an L-shaped pipe 90 px wide lit from the top left at Reach Half; the same pipe with the Outline maths toward Middle (the light at Front) at Reach Half; the cloud of `docs/images/edge-tone-band.png` in Edge tone, Side top left, Width Medium. They were drawn by a temporary script outside the repo that imports `src/tone.ts` and writes an SVG, converted with `rsvg-convert`.

What looks wrong in the pictures:
- On the pipe lit from the top left, the shadow of the level arm stops short of the corner with a slanted end. It does not join the shadow of the upright arm. At the corner the pipe is wider, so the same Reach covers less of it. Hard makes this gap easy to see; with Soft it was there before, but faint.
- At the pipe's bottom end, the end wall faces away from the light, so a small triangle of shadow sits there. It is correct by the rule, but it looks like a stray patch.
- In Edge tone with Core on the cloud, the darkest band lies in the outer part of the band, away from the line. Near the line there is only the half tone. On the cloud's inner arcs this reads as a dark patch floating in the middle of the cloud, not as a shadow along the arc. With Lines it looks busy: the half-tone lines, the core's extra lines and the soft fall-off make three sorts of line ends close together.
- Layered with Soft at Reach Half already looks nearly hard: its second set ends at one share for the whole set, so the boundary between one and two sets is a clean line.
- With Dots, Hard with Core and Hard alone draw the same number of dots. The dots behind the core are smaller, not fewer: the half tone at 60 % is 30 %, and such a dot is still larger than the smallest dot drawn.
- With Soft and Core, the Lines picture shows a ragged outer edge where the tone falls from 1 to 0 over a quarter of the reach. That is what a soft edge looks like with lines that each end at their own threshold.

**Mark counts** (step 20), as straight marks or dots, for the shapes of the pictures:

| Shape | Pattern | Soft | Hard | Soft with Core | Hard with Core |
|---|---|---|---|---|---|
| Ball, Lit ↖, Reach Half | Lines 45°, 40 % | 59 | 64 | 54 | 53 |
| Ball, Lit ↖, Reach Half | Layered 45°, 60 % | 119 | 118 | 117 | 113 |
| Ball, Lit ↖, Reach Half | Dots Fine, 60 % | 463 | 474 | 579 | 474 |
| Pipe, Lit ↖, Reach Half | Lines 45°, 40 % | 81 | 99 | 93 | 91 |
| Pipe, Lit ↖, Reach Half | Layered 45°, 60 % | 180 | 185 | 182 | 177 |
| Pipe, Lit ↖, Reach Half | Dots Fine, 60 % | 197 | 210 | 260 | 210 |
| Cloud, Edge tone ↖, Medium | Lines 45°, 40 % | 121 | 146 | 125 | 110 |
| Cloud, Edge tone ↖, Medium | Layered 45°, 60 % | 268 | 306 | 251 | 209 |
| Cloud, Edge tone ↖, Medium | Dots Fine, 60 % | 308 | 291 | 300 | 297 |

No Hard or Core fill draws more than twice the marks of Soft with the same reach. The largest rise is Dots with Soft and Core on the pipe, 260 against 197 (1.32 times). So [[RISK-0001-A-Fill-May-Take-Too-Long]] gets no new line.

**Tests.** `npm test`: 398 passed before, 420 passed after (22 new, in the block "The shadow's profile" of `__tests__/tone.test.ts`). No existing test was changed; the fingerprint tests of build 0.1.8 pass untouched. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
