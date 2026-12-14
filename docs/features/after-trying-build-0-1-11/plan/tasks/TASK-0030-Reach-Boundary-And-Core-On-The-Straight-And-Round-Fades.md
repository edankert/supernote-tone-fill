---
type: "[[task]]"
id: TASK-0030
title: "Reach, Boundary and Core on the straight and the round fade"
status: doing
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, on the suggested Shading row: \"Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest.\"", "Edwin, 2026-12-14: \"Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0031-The-Shading-Page]]"]
related: ["[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Reach, Boundary and Core on the straight and the round fade

The straight fade and the round fade in `src/tone.ts` take the shadow's profile (Reach, Boundary and Core) as the Lit and Outline fades already do. Nothing on the screen changes in this task. It is the tone maths that [[TASK-0031-The-Shading-Page]] needs, so that "Flat" shading can have a Reach, a hard edge and a core shadow like "Form".

Why: Edwin asked why Boundary, Reach and Core would act on Form only, and said they should also act on Flat. He also asked for Flat with the light at Front to shade outward from the middle. Both words are in `source`. Flat with a side light will be the straight fade, and Flat with the light at Front the round fade ([[TASK-0031-The-Shading-Page]], "What each choice draws"). So both fades need the profile. The decision is recorded on [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Decided: the Shading page and the name Shape tone".

Terms used here:
- **Profile**: the `ShadowProfile` in `src/tone.ts`, made of Reach, Boundary and Core.
- **s**: where a point lies across the shadow, from 0 at the dark end to 1 at the light end. `profileShare(s, profile)` turns it into the share of ink.
- **Share**: 1 where the tone has the chosen density, 0 where it has the "Fade to" density.

Files: `src/tone.ts`, `__tests__/tone.test.ts`, `docs/images/flat-shading.png` (new).

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code.

## What the code does today
- `Fade.profile` is read only by `wallField`, which makes the Outline and Lit fades. Its helper `profiled` gives the field `hard` and `flatShares` (from `flatSharesOf`) when the profile is not plain (`isPlainProfile`).
- `fadeField` makes the round fade itself: `outward(x, y)` is the distance from the middle of the area's bounds, over an ellipse with the bounds' proportions, divided by `far`, the distance of the farthest filled corner of a row. Toward Middle the share is `outward` (light in the middle); toward Edges it is `1 - outward`. It has no axis.
- `fadeField` makes the straight fade as `straight(x, y) = (max - p · axis) / length`, where `axis` is `FADE_AXIS[fade.direction]`. The share is 1 at the side away from the direction and 0 at the side the direction names. The field has the axis and one piece, `[[min, max]]`.
- `addLineSet` uses the axis and the pieces when its lines run straight across the fade (`turn` is 1 or -1). It lays out each piece from its dark end and moves the lines apart as the ink gets lighter. The comment on `FadeField` says that the share only rises or only falls on each piece.
- `styleOf` turns off "Toward the light" Breaks up where `field.hard` is true, and keeps lines whole on the shares in `field.flatShares` ([[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]], steps 15 and 16).

## The behaviour
1. **The straight fade reads the profile.** s is `1 - straight(x, y)`: 0 at the side away from the direction, 1 at the side the direction names. With a profile that is not plain the share is `profileShare(s, profile)`. Without a profile, or with `PLAIN_PROFILE`, the share is `straight(x, y)` as today. (On the screen the direction is the light, so the dark end is the side away from the light.)
2. **The round fade reads the profile.** With "Fades toward" Middle, s is `1 - outward(x, y)`: 0 at the farthest filled point, 1 in the middle. With Edges, s is `outward(x, y)`: 0 in the middle, 1 at the farthest filled point. The share is `profileShare(s, profile)`. Without a profile, or with the plain one, the shares are today's. Note that s is 0 only at the farthest point: on a rectangle the middle of each side has `outward` of about 0.71. That is how the round fade measures today, and it stays.
3. **Both fields carry `hard` and `flatShares`** when the profile is not plain, exactly as `wallField` does. Take `profiled` out of `wallField` so the three fades share it. Then "Toward the light" does nothing with Hard, and no line breaks up on a flat part of the profile, for the straight and round fades as for Lit.
4. **The straight fade's pieces still only rise or only fall.** Soft and Hard without Core keep the one piece: the share falls from 1 and then stays at 0. With Core the share does not: it is `CORE_HALF_SHARE` at s = 0, rises to 1 at s = `CORE_DARK_FROM` × r, and falls after r. So with Core the field has two pieces, split at s = `CORE_DARK_FROM` × r, turned into a value along the axis as `min + s × length`. `addLineSet` then lays out each piece from its dark end, which is the split point for both. No two lines of a set may lie closer than `addLineSet` allows elsewhere (half of `width / ink`), so the line at the split is not drawn twice.
5. **The mirrored fade ignores the profile**, as today. It leaves the screen in [[TASK-0031-The-Shading-Page]]; its maths stays.
6. **Every pattern reads the new shares through the code it has**, as [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]], "Every pattern on the profile", states it for Lit: Lines, Crossed, Dots, Along and Layered; Solid ignores the fade. Inner shapes Each shades every area with its own fade, as today (`toneLines` on each part).
7. **`fadeShare` gives the new shares**, so the tests and the pictures read the same shares the marks use.
8. Update the doc comments of `FadeShape`, `Fade` and `FadeField`: the profile now shapes 'straight', 'round', 'lit' and 'outline'; only 'mirrored' ignores it.

### The picture
9. `docs/images/flat-shading.png`, drawn by a script outside the repo that imports the real `src/tone.ts` (for example in the session's scratch folder). Three areas: a rectangle about 300 × 200 px, a ball about 240 px across, and an L-shaped pipe about 60 px wide. For each area, four kinds of shading:
   - Flat with a side light: the straight fade toward ↖ (`upLeft`).
   - Flat with Front: the round fade, toward Middle.
   - Form with the same side light: the Lit fade toward ↖.
   - Form with Front: the Outline fade, toward Middle.

   Each kind with three profiles at Reach Half: Soft; Hard; Soft with Core. Each in Lines (45°, Density 50 %, Medium) and in Dots (Density 50 %, Medium). "Fade to" 0 %, Hand Even, "Toward the light" Stops. Label every row and column in the picture. Draw the outlines thinly in black and a small sun on the side the light comes from.

## Definition of Done
- [x] Unit tests in `__tests__/tone.test.ts`, in a describe block named for this task. Evidence: the block "Reach, Boundary and Core on the straight and the round fade (TASK-0030)", 11 tests:
  - On a rectangle, the straight fade toward `right` and toward `upLeft`: `fadeShare` gives `profileShare(s)` at points with s of 0, 0.2, 0.4, 0.6 and 0.9, for Soft, Hard, Soft with Core and Hard with Core, each at Reach A third, Half and All. Evidence: tests "straight fade toward right / upLeft on a rectangle …".
  - On a ball, the round fade toward Middle and toward Edges: the share at the farthest filled point is `profileShare(0)` and in the middle `profileShare(1)`, for the same profiles. Evidence: tests "round fade toward middle / edges on a ball …". With Edges the two ends swap, as step 2 says: `profileShare(0)` in the middle, `profileShare(1)` at the farthest point.
  - With `PLAIN_PROFILE` given, the straight and round fades draw the same marks (fingerprint) as with no profile, for Lines, Crossed, Dots, Solid, Along and Layered. Evidence: test "with PLAIN_PROFILE the straight and round fades draw mark for mark …", on the rectangle and the ball, Stops and Loose with Breaks up.
  - Soft with "Fade to" 0 %: no point of any mark of the straight fade lies beyond s = r by more than one line width, at Reach A third, Half and Most. Evidence: test "Soft with "Fade to" 0 %: no mark of the straight fade reaches past s = r …", Lines at 0°, 45° and 135°, Crossed, Dots, Along and Layered, toward `right` and `upLeft`.
  - Hard with "Toward the light" Breaks up draws the same marks as with Stops, for Lines, Crossed, Along and Layered, on the straight and the round fade, with Hand Even and Loose. Evidence: test "Hard with "Toward the light" Breaks up draws the same marks as with Stops on the straight and the round fade", with and without Core, at 45° and 135°.
  - Soft with Core and Breaks up: no line breaks up where the share is 0, `CORE_HALF_SHARE` or 1, as the Lit test of TASK-0022 step 16 shows for Lit. Evidence: test "Soft with Core and Breaks up: no line breaks up where the share is 0, the half tone or 1", straight toward ↖ and → and round toward Middle and Edges.
  - With Core, Lines that run across the straight fade (45° with the light at ↖): no two neighbouring lines closer than half of `width / ink`. Evidence: test "with Core, Lines across the straight fade (45°, toward ↖) lie no closer than half of width / ink, also at the split", Soft and Hard, every Reach, three densities and sizes.
  - The mirrored fade with a profile draws the same marks as without one. Evidence: test "the mirrored fade with a profile draws the same marks as without one".
- [ ] Every test that existed before passes unchanged. In particular the recorded marks (`BUILD_0_1_8` and the other fingerprint tests in `__tests__/tone.test.ts`) are not edited. Not met as written: the fingerprint tests pass untouched, but one test of TASK-0022, "Straight, Mirrored and Round ignore the profile", said the opposite of this task. It now checks Mirrored only and is named "Mirrored ignores the profile (Straight and Round read it since TASK-0030)". Every other test passes unchanged.
- [x] `docs/images/flat-shading.png` exists as step 9 says. No script for it is left in the repo. Evidence: the picture, 1,656 × 2,320 px, looked at; the script was `/private/tmp/claude-502/s/967009398445/scratchpad/flat-shading.mts`.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 484 passed (473 before); tsc and eslint exit 0.

## Notes
- Nothing on the screen reaches the new shares until [[TASK-0031-The-Shading-Page]] is built, so this task needs no device steps of its own and no build of its own. The coordinator may build after TASK-0031 instead.
- If the picture shows that Core on the straight fade with lines across it looks wrong (doubled or crowded lines at the split), say so in the Outcome with the panel; do not change `profileShare`.

## Outcome
Built on 2026-12-14; not built into a plugin and not run on the Supernote. Nothing on the screen changed.

**What was built.** The straight fade and the round fade in `src/tone.ts` now read the fade's `profile` (Reach, Boundary and Core), as the Lit and Outline fades already did. Without a profile, or with `PLAIN_PROFILE`, both give exactly the shares and marks of before. Only the mirrored fade still ignores the profile.

**How TASK-0031 passes the options.** Nothing new to call: set `profile: ShadowProfile` on the `Fade` given to `toneLines`, `toneMarks` or `fadeShare`. Flat with a side light is `{shape: 'straight', direction: <the light>, toward: 'edges', to, profile}`. Flat with the light at Front is `{shape: 'round', direction: 'down', toward: 'middle', to, profile}`. The `profile` is `{reach: REACH_SHARE[reach], boundary, core}`, as for Form.

**How s is measured.**
- **Straight fade:** s = (p · axis − min) / (max − min), where axis is `FADE_AXIS[direction]` and min and max are the smallest and largest values of (corner · axis) over the filled rows. s is 0 at the side away from the direction (the dark end, away from the light) and 1 at the side the direction names. The share is `profileShare(s, profile)`.
- **Round fade, Fades toward Middle:** s = 1 − outward, where outward is the distance from the middle of the bounds, over an ellipse with the bounds' proportions, divided by the distance of the farthest filled corner of a row. s is 0 at that farthest point and 1 in the middle.
- **Round fade, Fades toward Edges:** s = outward: 0 in the middle, 1 at the farthest filled point.

**The rest of the behaviour.**
- The three fades share one helper for `hard` and `flatShares`: `profiledField`, taken out of `wallField` (step 3). So "Toward the light" does nothing with Hard, and no line breaks up on a flat part of the profile, on the straight and round fades as on Lit.
- With Core, the straight fade has two pieces, split where the core band starts: s = `CORE_DARK_FROM` × r, at `min + s × length` along the axis. Both pieces are laid out from the split (step 4). Without Core it keeps its one piece.
- The doc comments of `FadeShape`, `Fade` and `FadeField` say which fades the profile shapes (step 8).

Departures from the note, and readings of points it left open:
- **One existing test was changed.** TASK-0022's test "Straight, Mirrored and Round ignore the profile" checked the opposite of steps 1 and 2. It now checks Mirrored only, and its name says Straight and Round read the profile since this task. So the second box of the Definition of Done is not met as written.
- **A piece can name the end it is laid out from.** `FadeField.pieces` got an optional third value, and `addLineSet` uses it only where both ends of a piece have the same ink. Reason: with Hard and Core, the half-tone piece has the half tone at both ends, so `addLineSet` laid it out from the far end. That left a gap of up to one and a half half-tone gaps at the split. Pieces without the third value are laid out as before, so the mirrored and plain straight fades draw the same marks.
- **The module helper is called `profiledField`**, not `profiled`: Edge tone's `bandFor` has a local function called `profiled`, and eslint's no-shadow rule warned.
- **`reachOf`** now holds the rule "a reach that is not a number above 0 counts as 1". `profileShare` and the straight fade's split both use it. `profileShare` gives the same values as before.
- **One more test than the note lists:** Inner shapes Each with a straight fade and Hard; each half is shaded over its own extent.
- **The picture prints each panel's mark count**, and the Front sun sits at the top of the panel with the word "Front".

**Picture.** `docs/images/flat-shading.png`, 1,656 × 2,320 px. The rows are the four kinds of shading, each with Soft, Hard and Soft with Core at Reach Half. The columns are the rectangle (300 × 200 px), the ball (240 px across) and the L-shaped pipe (60 px wide), each in Lines (45°, 50 %, Medium) and Dots (50 %, Medium). "Fade to" is 0 %, Hand Even, "Toward the light" Stops. A temporary script in the session's scratch folder imported `src/tone.ts`, wrote an SVG, and `rsvg-convert` turned it into the PNG.

What looks wrong in the picture:
- **Flat with Front on the L-shaped pipe does not follow the pipe.** The round fade measures from the middle of the pipe's bounding box, not from the pipe's middle line. So the two arm ends and the outer corner are dark, and the inner side of the bend is light. With Hard, a white elliptical bite cuts into the bend (row "Flat, light Front", Hard, pipe columns).
- **Flat with Front on the rectangle, Soft, reads as four dark corners.** The middle of each side lies at s ≈ 0.29, so at Reach Half its share is only 0.42. The corners, at s = 0, are darkest. Hard hides this, because every point under s = r gets the full tone.
- **On the ball, Flat with Front and Form with Front look nearly the same.** On a circle the round fade and the Outline maths measure almost the same thing. They differ only on the rectangle and the pipe.
- **Flat with ↖ on the pipe tones only the outer part of the upright arm.** The level arm lies wholly on the lit side, because the straight fade runs over the whole bounding box. That is the rule, but Edwin may read it as a missing shadow.
- **The round fade with Lines and Soft with Core has ragged band edges.** Each line ends at its own threshold round the ring, as the Lit and Outline fades do (TASK-0022's pictures).
- **Core on the straight fade with lines across it looks right.** There are no doubled or crowded lines at the split. This was checked at 2.5 times the size for Soft and Hard with Core (row "Flat, light ↖", Soft + Core, rectangle Lines).

**Mark counts.** The note asked for none; each panel shows its count. On the straight and round fades, no Hard or Core fill draws more than twice the marks of Soft. The largest rise is Hard against Soft with Lines on the straight fade: 44 against 23 on the rectangle, 42 against 22 on the pipe (1.91 times). Soft fades out, so it draws fewer lines. By the rule of TASK-0022 step 20, [[RISK-0001-A-Fill-May-Take-Too-Long]] gets no new line.

**Tests.** `npm test`: 473 passed before, 484 passed after (11 new, in the block named for this task; one TASK-0022 test changed as above). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0.
