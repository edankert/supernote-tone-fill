---
type: "[[task]]"
id: TASK-0030
title: "Reach, Boundary and Core on the straight and the round fade"
status: backlog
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
- [ ] Unit tests in `__tests__/tone.test.ts`, in a describe block named for this task:
  - On a rectangle, the straight fade toward `right` and toward `upLeft`: `fadeShare` gives `profileShare(s)` at points with s of 0, 0.2, 0.4, 0.6 and 0.9, for Soft, Hard, Soft with Core and Hard with Core, each at Reach A third, Half and All.
  - On a ball, the round fade toward Middle and toward Edges: the share at the farthest filled point is `profileShare(0)` and in the middle `profileShare(1)`, for the same profiles.
  - With `PLAIN_PROFILE` given, the straight and round fades draw the same marks (fingerprint) as with no profile, for Lines, Crossed, Dots, Solid, Along and Layered.
  - Soft with "Fade to" 0 %: no point of any mark of the straight fade lies beyond s = r by more than one line width, at Reach A third, Half and Most.
  - Hard with "Toward the light" Breaks up draws the same marks as with Stops, for Lines, Crossed, Along and Layered, on the straight and the round fade, with Hand Even and Loose.
  - Soft with Core and Breaks up: no line breaks up where the share is 0, `CORE_HALF_SHARE` or 1, as the Lit test of TASK-0022 step 16 shows for Lit.
  - With Core, Lines that run across the straight fade (45° with the light at ↖): no two neighbouring lines closer than half of `width / ink`.
  - The mirrored fade with a profile draws the same marks as without one.
- [ ] Every test that existed before passes unchanged. In particular the recorded marks (`BUILD_0_1_8` and the other fingerprint tests in `__tests__/tone.test.ts`) are not edited.
- [ ] `docs/images/flat-shading.png` exists as step 9 says. No script for it is left in the repo.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.

## Notes
- Nothing on the screen reaches the new shares until [[TASK-0031-The-Shading-Page]] is built, so this task needs no device steps of its own and no build of its own. The coordinator may build after TASK-0031 instead.
- If the picture shows that Core on the straight fade with lines across it looks wrong (doubled or crowded lines at the split), say so in the Outcome with the panel; do not change `profileShare`.
