---
type: "[[task]]"
id: TASK-0012
title: "Fades that follow the outline: Outline and Lit"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"When I would draw some pipes, I would like to shade the pipes into the direction the pipe goes, how can we do this, is this a common option for other tools?\"", "Edwin, 2026-12-12, cockpit card 2ffc2c1c0eed: \"Both, the fade first: Build the fade that follows the outline now, and probe long bent lines on the Supernote for the lines along the pipe afterwards.\"", "Edwin, 2026-12-12, while this note was written: \"Are there other shapes we should enable similarly?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Fades that follow the outline: Outline and Lit

The Fade page gets two new shapes, "Outline" and "Lit". Both make the tone darker or lighter by how far a point is from the walls of the area, so the shading turns with a bent pipe and needs no direction along the pipe. Today's fades run straight or round across the whole area and cannot follow a bend.

Edwin's words are in `source`. The picture he chose from is `docs/images/pipe-shading-options.png`: Outline is its panel 2, Lit its panel 4. The lines along the pipe (panels 5 and 6) are not this task; they wait for a probe of long bent lines on the Supernote, which gets its own task afterwards.

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `__tests__/tone.test.ts`, `__tests__/plan.test.ts`, the README, [[TST-0002-Tone-Fill-On-Device]]. No device call changes.

## The design

### Two measures of the found area
Both are worked out on the region's grid of 2 px cells, once per region, and kept (for example in a `WeakMap` keyed by the region), because the marks are made again on every change of a setting.

1. **Distance to the wall, `d`.** For each filled cell, the distance in pixels to the nearest cell that is not filled. A two-pass chamfer over the grid is exact enough (2 px for a step along a row or column, 2.83 px for a diagonal step).
2. **Local half-width, `w`.** Half the width of the area at this place: the distance to the wall on the centre line that the point belongs to. It makes a thin pipe and a wide tank in one outline each fade from their own wall to their own middle. Without it the thin part would be "near the wall" everywhere and stay dark. One way to get it: take the ridge cells (cells whose `d` is not smaller than that of any of their eight neighbours), go through them from the largest `d` down, and give every filled cell within `d` of a ridge cell that ridge cell's `d`, unless it already has a larger one. A cell no ridge reaches takes its own `d`. Keep the cost bounded: this is the heaviest step, and it must stay quick for an area of 600 × 600 px on the Supernote.

### Outline
The tone depends on `d / w`: 0 at a wall, 1 on the centre line. It uses the "Fades toward" row as Mirrored and Round do:
- Fades toward **Middle**: the chosen density at the walls, the "Fade to" density on the centre line. This is the round pipe of panel 2.
- Fades toward **Edges**: the chosen density on the centre line, "Fade to" at the walls.

The Direction row does not apply.

### Lit
Like light falling on a pipe from one side: the tone is lighter at the walls that face the light and darkest at the wall away from it. It uses the Direction row: the arrow points to the side the tone fades toward, as for Straight, which is the side the light comes from.
- For a point, `n` is how far one can go from it straight away from the light (against the arrow) before leaving the area. `n` is 0 at the dark wall.
- The fade's share is `1 - min(1, n / (2 * w))`: the chosen density at the dark wall, "Fade to" at about one local width from it.

The "Fades toward" row does not apply.

### In the tone maths
- `FadeShape` gains `'outline'` and `'lit'`. `fadeField` in `src/tone.ts` returns for them a field with `axis: null` and no pieces, as Round does, so dots take their size from the field and lines are cut where the tone gets too light for them.
- Solid still ignores every fade.
- A closed end of a pipe is a wall like any other, so the shading wraps around it. That is a known limit and goes in the README.

### On the screen
- The Shape row of the Fade page has six choices: None, Straight, Mirrored, Round, Outline, Lit. Six buttons do not fit side by side in the buttons column (`CONTROL_WIDTH` 420 units), so a group of more than four choices is laid out in rows of three, each row as wide as the column.
- `fadeRowApplies`: Direction for Straight, Mirrored and Lit; "Fades toward" for Mirrored, Round and Outline; "Fade to" for every fade.
- The Fade row's named values follow the rows that apply. Lit shows its direction as Straight does ("↖ Top left").
- The texts of the Fade page's rows say what the new shapes do, each within `ROW_DESCRIPTION_MAX` (85 characters). Suggested for Shape: "Straight, Mirrored, Round: across the area. Outline, Lit: along its walls." Say on the page or in the README that these two look best with dots.
- The sample shows the new fades on its rectangle like any other fade.

## Other shapes this serves
Edwin asked which other shapes should get this. The two fades are not made for pipes only; they follow any outline: a ball or any rounded blob, a ring (an outline with an inner shape set to Skip), a cone, bottle, funnel or branch that gets narrower (this is what the local half-width is for), ropes and cables, limbs, hair strands and ribbons. Flat faces of a box are served by Straight, one face at a time.

## Definition of Done
- [x] `fadeField` handles `'outline'` and `'lit'` as designed, with `d` and `w` kept per region.
- [x] Unit tests in `__tests__/tone.test.ts`: on a long rectangle, Outline toward Middle gives share near 1 at a wall and near 0 on the centre line, and the reverse toward Edges; on an outline made of a thin and a wide rectangle joined, both parts reach near 0 on their own centre line; Lit with the light from the top gives share near 1 at the bottom wall and near 0 at the top wall, in both parts; dots near the dark wall are larger than dots at the light end; Solid ignores both.
- [x] Unit tests in `__tests__/plan.test.ts`: the six shape choices, `fadeRowApplies` for the new shapes, the named values, the texts within 85 characters.
- [x] The Shape row shows six buttons in two rows of three. In the code: `choiceGroup` in `App.tsx` lays more than four choices out in rows of three. Not seen on a screen; step 31 of [[TST-0002-Tone-Fill-On-Device]] checks it.
- [x] A picture made with the real code, `docs/images/outline-fades.png`: a bent pipe, a pipe that joins a wider part, a ball, a ring and a cone, each with Outline (toward Middle) and with Lit, in dots. Make it with a temporary test that writes an SVG and `rsvg-convert` (installed at /opt/homebrew/bin), and delete the temporary test. Look at the picture before reporting.
- [x] The time the two measures take for an area of 600 × 600 px on the Mac is in the Outcome, measured.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes the two shapes and the closed-end limit; [[TST-0002-Tone-Fill-On-Device]] gains the device steps below.
- [x] A change note, written at close-out: [[CHG-20261212-Fades-That-Follow-The-Outline]].
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. Build 0.1.7 (versionCode 7) is made and Edwin is told. The copy failed on 2026-12-12 because no Supernote was connected ("no devices/emulators found"); it is in the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]].

## Device steps for TST-0002
1. Draw a bent pipe. Fill it with dots, Fade shape Outline, Fades toward Middle, Fade to 0 %.
2. Fill the same pipe with Fade shape Lit and the arrow to the top left.
3. Do both on a ball and on a pipe that joins a wider part.

Expect: 1. The dots are large at both walls and small or absent on the centre line, round every bend. 2. The dots are large at the walls away from the top left and absent at the walls facing it. 3. The ball looks round; the thin and the wide part each fade over their own width. The screen stays quick when a setting changes.

## Outcome
Built and closed 2026-12-12 as build 0.1.7. The device run is still open, and the build is not on the Supernote yet.

- **What changed.** The Fade page offers Outline and Lit. Their shading follows the walls of the area: `fadeField` in `src/tone.ts` returns a field with no axis and no pieces for both, as Round does. The two measures are worked out on the first fill with either shape and kept per region in a `WeakMap`. Lit's distance against the light is kept per direction beside them. `fadeShare` is a new export that gives the fade's share at a point, for the tests and the picture.
- **The screen.** The Shape row lays more than four choices out in rows of three (`choiceGroup` in `App.tsx`). The code is in place, but the row has not been seen on a screen; step 31 of [[TST-0002-Tone-Fill-On-Device]] checks it, so that box stays open.
- **Distance to the wall: exact, not a chamfer.** The chamfer counts a slanted distance up to 8 % too long. With the half-width built on it, the wide part's half-width reached 20 px into the thin pipe at the join, and the pipe's middle line was dark there. An exact distance transform (Felzenszwalb and Huttenlocher, two passes of parabolas) fixed this and costs about the same.
- **Local half-width: not by circles about ridge cells.** The note's suggested way gives each cell the largest circle that reaches it. In a cone, the wider circles further down reach the narrow part, so its middle line stayed at about a third of the chosen density instead of fading to "Fade to". Built instead: from each cell, the way to its middle line leads straight away from its nearest wall cell. A cell takes the half-width of the next cell on that way while the distance to the wall still grows there, and its own distance where it stops growing. This is the note's definition ("the distance to the wall on the centre line that the point belongs to"). A first try that took the largest distance among cells sharing a wall cell left light streaks in a ball, because on a curved wall some of those strips end early.
- **Time on the Mac, area 600 × 600 px.** Both measures together: 7 ms for a square and 6.6 ms for a ball of 600 px, in plain Node. Finding the inside of the same outline takes 4.6 ms there, so the measures cost about one and a half times that. Lit's pass for one direction adds 0.3 ms. Under Jest the measures take 7 to 9 ms. A first version took 130 ms under Jest because the test runner's sandbox makes every read of a global such as `Math` slow inside a loop; the hot loops now read `Math` and `Infinity` once.
- **The picture.** `docs/images/outline-fades.png`, drawn with the real code by a temporary test that is deleted again. Outline gives the bent pipe, the ball, the ring and the cone their middle line light all the way. The thin and the wide part each fade over their own width. Two things look odd in Lit. The ring has a dark patch beside the hole with a straight 45° edge: the hole casts a shadow, because Lit measures straight away from the light. The cone's dark band along its base has a level top edge: the base faces away from the light, and Lit measures straight down-right from it. Both follow the design; the README names the shadow edge as a limit.
- **Tests.** `npm test`: 255 passed, 0 failed. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.

- **The Fade row of the main screen.** Its text now reads "An even tone, or one that fades to a side, two sides, all round or along the walls."

## Notes
- Risk scan, 2026-12-12: no new dependency, setting, path, permission or device call. One new cost: the two measures run on the Supernote when the screen opens and when the area changes. If they are slow there, it goes on [[RISK-0001-A-Fill-May-Take-Too-Long]].
- Impact analysis: no `REQ-*` notes. The feature note's Fade table and "How the marks are made" change to match.
- Set aside: lines across the pipe (rings), and a guide line drawn by the user, because the plugin cannot tell a guide from the outline.
