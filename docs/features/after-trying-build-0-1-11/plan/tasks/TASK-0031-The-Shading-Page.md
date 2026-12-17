---
type: "[[task]]"
id: TASK-0031
title: "The Shading page: None, Flat or Form, shaded from the one light"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, on Tone fill: \"Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?\"", "Edwin, 2026-12-14, on Tone fill: \"Why are the light options not possible when chosing a certain shape?\"", "Edwin, 2026-12-14, on the suggested Shading row: \"Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest.\"", "Edwin, 2026-12-14: \"Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rebuild the Fade page around the light (a Shading row of None, Flat and Form in place of the Shape list, the light pad always available, Mirrored and Round removed): \"Yes, build it (Recommended)\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "L"
due: ""
depends: ["[[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]"]
blocks: ["[[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# The Shading page: None, Flat or Form, shaded from the one light

Tone fill's Fade page becomes the Shading page. Its first row offers None, Flat and Form in place of the five fade shapes. The Light pad is always shown, and the Direction pad is gone. Light, "Fade to", Boundary, Reach and Core apply to Flat and Form alike. Mirrored is no longer offered.

- **Flat** treats the area as one flat surface. With a side light it is shaded straight across, darkest on the side away from the light. With the light at Front it is shaded in rings around the middle, as today's Round.
- **Form** lets the shadow follow the outline, as today's Lit (with a side light) and Lit with Front.

Why: Edwin found that the fade's Shape and its direction clash, and asked why the light could not be used with every shape. He answered "Yes, build it" to the Shading row. The coordinator then told him that a yes means the widened reading: Boundary, Reach and Core act on Flat as well as Form, and Flat with Front shades in rings from the middle, so only Mirrored leaves the screen. His words are in `source`; the decision is on [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Decided: the Shading page and the name Shape tone". The tone maths for Flat comes from [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]], which must be done first.

Files: `src/plan.ts`, `App.tsx`, `__tests__/plan.test.ts`, the README, [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0004-Shadows-And-The-Light]] (one pointer, step 22), [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]. `src/tone.ts` does not change.

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
- `ToneSettings.fade` is a `FadeChoice`: one of `FADE_SHAPE_CHOICES` (None, Straight, Mirrored, Round, Lit). `fadeDirection` is the Direction pad's arrow, read by Straight and Mirrored. `light` is the one light, read by Lit and by Edge tone.
- `FADE_ROWS` is Shape, the pad row, "Fades toward", "Fade to", Boundary, Reach, Core. `fadePadOf` shows the Light pad for Lit and the Direction pad (`FADE_PAD`, drawn by `directionPad` in `App.tsx`) otherwise. `fadeRowName` and `fadeRowDescription` rename the pad row for Lit.
- `fadeRowApplies` greys Boundary, Reach and Core unless the shape is Lit.
- `fadeOf` gives the maths' fade: Straight, Mirrored, Round and None with `fadeDirection` and no profile; Lit with the light and the profile, as 'lit' with an arrow and as 'outline' with Front.
- `pickLight` sets "Fades toward" to Middle when Front is picked on the Fade page.
- `toneRowApplies` greys "Toward the light" with Hard only for 'lit' and 'outline'. `rowApplies` in `App.tsx` and `toneSummary` pass it `settings.fade`.
- `fadeSummary` gives the main screen's Fade row its named values; `toneSampleLight` shows the sample's sun for Lit only; `workReads` lists `fadeDirection` among the settings the marks and the sample read.
- The main screen row is named "Fade" (`ROW_NAMES.fade`), and its page's title bar says "Fade" (`App.tsx`).

## The behaviour

### Names and texts
1. The main screen's row "Fade" is named **"Shading"**, and the page it opens has the title **"Shading"** (coordinator's assumption).
2. The page's rows, top to bottom: **Shading**, **Light**, **Fades toward**, **Fade to**, **Boundary**, **Reach**, **Core**. The Shading row has three buttons in one row: None, Flat, Form. The Light row is the Light pad of eight arrows with Front in the middle (`LIGHT_PAD`), on every choice of Shading.
3. The texts. Each is within `ROW_DESCRIPTION_MAX`; the implementer may reword within the limit, keeping what each says:
   - Main screen row Shading (`ROW_DESCRIPTIONS.fade`): "Shades the area from the light: Flat, as one flat surface, or Form, by its outline." (83)
   - Shading row: "Flat: one flat surface, across or in rings. Form: the shadow follows the outline." (81)
   - Light: `LIGHT_DESCRIPTION` as today, "Where the light comes from: a side, a corner, or Front. Edge tone uses it too." (78)
   - Fades toward: "With the light at Front: lighter toward the edges, or toward the middle." (72)
   - Fade to, Boundary, Core: as today.
   - Reach: "How much of the area lies in shadow, from the side away from the light." (71)
   - `NO_FADE_NOTE`: "A solid tone has no shading."
   - Edge tone's Shadow page, Light (`SHADOW_ROW_DESCRIPTIONS.light`): "Where the light comes from: a side, a corner, or Front. Tone fill shades by it too." (83). [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]] renames the item in it.

### The settings
4. `ToneSettings.fade` becomes `shading: Shading`, with `type Shading = 'none' | 'flat' | 'form'` and `SHADING_CHOICES` (planner's names). It starts on None. `fadeDirection` is removed from `ToneSettings`, `DEFAULT_SETTINGS` and everything that reads it. The light starts on ↖ (`upLeft`), Reach on Half, "Fades toward" on Edges, "Fade to" on 0 %, Boundary on Soft, Core on Off: all as today.
5. Reach is one value for Flat and Form, and starts on Half (coordinator's assumption). So a Flat fill with Soft covers the half of the area away from the light, and the other half gets the "Fade to" tone, until Reach is set to All.
6. What is remembered (`rememberedSettings`, `rememberSettings`) follows `ToneSettings`: `shading` in place of `fade` and `fadeDirection`. Nothing is stored outside memory ([[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]), so no old value needs converting.

### What each choice draws
7. `fadeOf` gives the maths' fade from Shading and the light. Profile is `{reach: REACH_SHARE[reach], boundary, core}`; `to` is "Fade to"; `toward` is "Fades toward".

   | Shading | Light | The fade in `src/tone.ts` |
   | --- | --- | --- |
   | None | any | `shape: 'none'` |
   | Flat | an arrow | `shape: 'straight'`, `direction` the light, with the profile |
   | Flat | Front | `shape: 'round'`, with `toward` and the profile |
   | Form | an arrow | `shape: 'lit'`, `direction` the light, with the profile |
   | Form | Front | `shape: 'outline'`, with `toward` and the profile |

   For 'round' and 'outline' the `direction` field is not read; give it 'down'. The straight fade is lightest on the side its direction names, so Flat is lightest on the light's side.
8. Mirrored is offered on no screen. Its maths in `src/tone.ts` stays.
9. The Direction pad goes: `directionPad` in `App.tsx`, and in `src/plan.ts` `FADE_SHAPE_CHOICES`, `FadeChoice`, `fadePadOf`, `padArrowOn` and `directionWords`; `oppositeDirection` and `OPPOSITE` too if nothing else uses them. `LIGHT_PAD` keeps its cells, arrows, labels and order; build it without `FADE_PAD`, and let `lightWords` read `LIGHT_PAD`. `fadeRowName` and `fadeRowDescription` lose their shape parameter, or give way to `FADE_ROW_NAMES` and `FADE_ROW_DESCRIPTIONS`.

### Which rows apply
10. `fadeRowApplies(shading, row, light)`: Shading always applies. Under None every other row is greyed. Under Flat and Form, Light, "Fade to", Boundary, Reach and Core apply, and "Fades toward" applies only while the light is at Front.
11. Picking Front on the Shading page sets "Fades toward" to Middle, for Flat and Form (`pickLight`, unchanged). Picking an arrow leaves it.
12. On the Tone page, "Toward the light" is greyed when Shading is None, and when Boundary is Hard with Flat or Form. `toneRowApplies` counts 'straight' and 'round' with Hard as it counts 'lit' and 'outline'. Its callers (`rowApplies` in `App.tsx`, `toneSummary`) pass the maths shape from `fadeOf`, not the setting. Edge tone's rules do not change.

### The main screen's Shading row
13. `fadeSummary` gives one named value for each row that applies, in the page's order. Boundary and Core show only when they are Hard and On. Examples, at the defaults otherwise:
    - None: "Shading None".
    - Flat, light ↖: "Shading Flat", "Light ↖ Top left", "Fade to 0 %", "Reach Half".
    - Form, light Front: "Shading Form", "Light Front", "Fades toward Middle", "Fade to 0 %", "Reach Half".
    - Flat, light →, Hard, Core On: "Shading Flat", "Light → Right", "Fade to 0 %", "Boundary Hard", "Reach Half", "Core On".

    Mend the comment on `atDefault`: it shows Boundary and Core when they are not at their defaults (Soft, Off).
14. With a solid tone the Shading row is greyed and shows `NO_FADE_NOTE`, as the Fade row does today (`fadeApplies`).

### The sample and the work after a tap
15. The sample's sun mark shows for Flat and for Form, on the side the light comes from, in the middle for Front; not for None (`toneSampleLight`).
16. `workReads` lists `shading`, `fadeToward`, `fadeTo`, `light`, `boundary`, `reach` and `core` for Tone fill's `marks` and `sample`, and no `fadeDirection`. `workKeys` follows from it.

### The page fits the screen
17. Estimate the page's height in layout units as [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] did (the sum of the styles' sizes), and give the figures in the Outcome. The screen is 1,365 units high. The planner's sum: title bar 72 + Sample 124 + Shading (one row of three buttons) 124 + Light pad 218 + "Fades toward", "Fade to", Boundary, Reach and Core 5 × 124 + footer 76 = **1,234**; about 1,270 with a marks-error line. The main screen stays about 1,178, or about 1,224 when the Shading summary wraps to two lines (with Hard and Core shown). If a figure is over 1,365, make the layout tighter first; the "▼ More below" scrolling is the fallback, and the Outcome says which was used.

### Notes and README
18. **The README.** The section "On the Fade page" becomes the Shading page: what None, Flat and Form draw, in plain words, with what the light does to each, and that Flat with Front shades in rings around the middle. Boundary, Reach and Core apply to Flat and Form. Say that Reach starts on Half, so a Flat fill shades half the area until Reach is All. The main screen's rows (Tone, Shading, Close gaps, Inner shapes, Old tone, Layer). Every "Lit" in the text, the picture captions and the limits says "Form" (with the light at Front, or from the top left). Lines 48, 51 and 52 ("Tone fill's Lit fade") speak of Tone fill's shading. Add `docs/images/flat-shading.png` with a caption. No other plugin and no artist is named.
19. **[[FEAT-0001-Tone-Fill-First-Version]].** The row table's Fade row becomes Shading. The table "Row on the Fade page" becomes the Shading page's rows with their choices and starting values (step 2, 4 and 10). The sentence on what the row shows follows step 13. The "Fade" paragraph under the marks and the acceptance line on corner, mirrored and round fades say what is true now, with a link to [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]].
20. **The device tests.** Every step and Expect that names the Fade page, Shape, Straight, Mirrored, Round, Lit or the Direction pad says what the screen now shows. The mapping keeps the expected pictures true:
    - Straight with a direction becomes Flat with the light at that side or corner, Reach All.
    - Round becomes Flat with the light at Front, Reach All, with the same "Fades toward".
    - Lit with an arrow becomes Form with that light; Lit with Front becomes Form with Front.
    - Mirrored has no replacement: rewrite [[TST-0002-Tone-Fill-On-Device]] step 16 and its Expect to Flat with the light at Front, Boundary Hard, Reach Half, Fades toward Middle: a round light patch in the middle, dark around it.

    Today these are [[TST-0002-Tone-Fill-On-Device]] steps 7, 14 to 18, 29 to 31 and 33, with Expects 7, 14 and 31; [[TST-0003-Line-Styles-On-Device]] steps 4, 7, 9 and 12 with Expect 12; [[TST-0005-Shadows-And-The-Light-On-Device]] steps 1, 2, 6, 7, 15 and 16 with Expects 1 and 7. Search each for those words rather than trusting the numbers.
21. **New device steps** in [[TST-0002-Tone-Fill-On-Device]], each with its Expect: the Shading page shows the seven rows without "▼ More below", with every row but Shading greyed under None; Flat with ↖ and Reach Half, Soft, then Hard, then with Core On, on a rectangle; Flat with Front, Soft and then Hard, on a ball; Form with the same lights on the same shapes; the main screen's Shading summary for Flat with ↖.
22. **[[FEAT-0004-Shadows-And-The-Light]].** One sentence where it describes the Fade page, saying the Shape row and the Lit-only rows were replaced by the Shading page of [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]. Its history stays as it is.

## Definition of Done
- [x] Unit tests in `__tests__/plan.test.ts`, in a describe block named for this task ("The Shading page (TASK-0031)", 10 tests):
  - `fadeOf` gives the fade of step 7 for every Shading and each of the nine lights, with the profile from Reach, Boundary and Core.
  - For one area, Flat with ↖ draws the same marks as `toneLines` with the straight fade toward ↖ and the same profile called directly; Flat with Front the same as the round fade.
  - `fadeRowApplies` for every Shading, row and light, as step 10 says.
  - `pickLight` with Front sets "Fades toward" to Middle; an arrow leaves it.
  - "Toward the light" is greyed under None, and with Hard under Flat and under Form, and applies with Soft (`toneRowApplies` through `rowApplies`).
  - `fadeSummary` gives the four examples of step 13 exactly.
  - `toneSampleLight` gives the light for Flat and Form and null for None.
  - Changing each of `shading`, `fadeToward`, `fadeTo`, `light`, `boundary`, `reach` and `core` changes Tone fill's `marks` and `sample` keys from `workKeys`.
  - `DEFAULT_SETTINGS` has `shading: 'none'`, `light: 'upLeft'`, `reach: 'half'` and no `fadeDirection`.
  - Every text of step 3 is within `ROW_DESCRIPTION_MAX`.
- [x] Every test in `__tests__/plan.test.ts` that named Straight, Mirrored, Round, Lit or Direction on the screen is rewritten to Shading and Light, or removed with the function it tested (`padArrowOn`, `directionWords`, `oppositeDirection`, `FADE_PAD`). The tests of `LIGHT_PAD`'s arrows and labels stay. `__tests__/tone.test.ts` is not changed. (`git diff --stat` shows no change to it.)
- [x] No `fadeDirection`, `FADE_SHAPE_CHOICES` or `directionPad` is left in `src/` or `App.tsx` (search for them). `rg` over `src`, `App.tsx` and `index.js` finds none.
- [x] The page heights of step 17 are in the Outcome.
- [x] The README, FEAT-0001, FEAT-0004 and the three device tests are as steps 18 to 22 say. The test that looks for artist names in the README passes (in the `npm test` run below).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. 484 before, 488 after.
- [x] `App.tsx` has no automated test. The Outcome says what only the device can show: that the page fits, that Front fits its cell, and how Flat looks on Edwin's drawings.

## Notes
- The task stays `doing` after it is built until its device steps have run, as the other tasks of [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] do.
- Edge tone does not change, except the one text of step 3.

## Outcome
Built on 2026-12-14 by the implementer; the coordinator builds and commits.

- **The page.** Tone fill's Fade page is now the Shading page, titled "Shading". Its rows are Shading (None, Flat, Form in one row), Light (the eight arrows with Front, on every choice), Fades toward, Fade to, Boundary, Reach and Core. Under None every row but Shading is greyed; under Flat and Form all apply, except "Fades toward" while the light is at an arrow. The main screen's row is named Shading.
- **What each choice draws** (`fadeOf`): None draws an even tone. Flat with an arrow is the straight fade toward the light, and Flat with Front the round fade. Form with an arrow is the lit fade, and Form with Front the outline fade. All four carry the profile from Reach, Boundary and Core. A test checks that Flat ↖ and Flat Front give the same marks as `toneLines` called with those fades directly.
- **Tests.** `npm test`: 484 passed before, 488 passed after, 0 failed, exit 0. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. The log test now counts 22 settings, not 23, because `shading` took the place of `fade` and `fadeDirection`.
- **Page heights** (layout units, the sums of [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]; the screen is 1,365). Shading page: title bar 72 + Sample 124 + Shading row 124 + Light pad 218 + five rows of 124 + footer 76 = 1,234, or about 1,270 with a marks-error line. That is 22 less than the Fade page's 1,256, because the Shading row has one row of buttons where Shape had two. Main screen: about 1,178, or about 1,224 when the Shading summary wraps. Neither a tighter layout nor "▼ More below" was needed.
- **Readings chosen.**
  - The code keeps its internal names: the page key `'fade'`, `RowKey` `'fade'`, `LightPage` `'fade'` and `FadeRowKey`. Only what the screen shows says "Shading". The Shading page's rows have the keys `'shading'` and `'light'` in place of `'fadeShape'` and `'fadeDirection'`.
  - `fadeOf` passes "Fades toward" as `toward` for every shape; the straight and lit fades do not read it, so nothing changes. None keeps `direction: 'down'`.
  - `fadeRowName` and `fadeRowDescription` gave way to `FADE_ROW_NAMES` and `FADE_ROW_DESCRIPTIONS`. `OPPOSITE` and `oppositeDirection` went, because nothing else used them.
  - The README's `fades.png` caption now says which Shading draws its straight and round fades, and that the mirrored ones are no longer offered. The picture itself stays.
- **Notes.** The README, [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0004-Shadows-And-The-Light]] (one pointer sentence above its Fade page section), [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]] are rewritten as steps 18 to 22 say. TST-0002 has five new steps, 37 to 41 (TASK-0032's rename check went first as step 36). The README has a new picture, `docs/images/flat-shading.png`, and a new limit: Flat does not follow a bent area.
- **What only the device shows.** `App.tsx` has no automated test. These are left to TST-0002 steps 37 to 41: that the Shading page fits without "▼ More below"; that "Front" fits its cell of the Light pad; and how Flat looks on Edwin's drawings, Hard and Core in particular.
