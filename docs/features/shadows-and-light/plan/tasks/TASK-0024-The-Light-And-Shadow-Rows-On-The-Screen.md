---
type: "[[task]]"
id: TASK-0024
title: "The light and the shadow rows on the screen: the Light pad, the Fade page without Outline, and Edge tone's Shadow page"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
parent: "[[FEAT-0004-Shadows-And-The-Light]]"
effort: "L"
due: ""
depends: ["[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]"]
blocks: []
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# The light and the shadow rows on the screen: the Light pad, the Fade page without Outline, and Edge tone's Shadow page

The screen gets the light: one pad of eight arrows with Front in the middle, set once and read by Tone fill's Lit fade and by Edge tone. Tone fill's Fade page loses Outline and gains the rows Boundary, Reach and Core for Lit. Edge tone loses its Side and Width rows from the main screen and gets a Shadow row that opens a Shadow page with Light, Shadow (Form or Cast), Width, Boundary and Core. The README, FEAT-0001's Fade table and the device tests are brought in line.

Edwin's words are in `source`; the accepted design is on [[FEAT-0004-Shadows-And-The-Light]]. This task starts when [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]] is done.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx`, the README, [[FEAT-0001-Tone-Fill-First-Version]] (the Fade table, the sentence on the Fade row's summary, and "Fade" under the marks), [[TST-0002-Tone-Fill-On-Device]] (steps and Expect 29 to 33), [[TST-0003-Line-Styles-On-Device]] (steps and Expect 4, 7, 9, 11 and 12), [[TST-0004-Edge-Tone-On-Device]] (every step that names Side, Both or the empty-band words), and [[TST-0005-Shadows-And-The-Light-On-Device]] (all steps, adjusted to what was built). `src/tone.ts` only if the screen needs a small export; say so in the Outcome.

Constraints (from [[FEAT-0004-Shadows-And-The-Light]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins and artists are named only in notes under `docs/`: not in the code, its comments, the screen texts or the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. No temporary scripts in the repo: a picture is drawn by a script outside the repo that imports the real code.

## What the code does today
All in `src/plan.ts` unless said otherwise.
- `ToneSettings` holds every shared choice, among them `fade`, `fadeDirection` (default `'down'`), `fadeToward` and `fadeTo`. `rememberedSettings` keeps it in memory until the plugin restarts; `recallSettings` and `rememberSettings` read and write it.
- `FADE_SHAPE_CHOICES`: None, Straight, Mirrored, Round, Outline, Lit, laid out in two rows of three (`choiceRows`, `CHOICES_PER_ROW`). `FADE_PAD` is the eight arrows with an empty middle; `padArrowOn` marks the chosen arrow, and its opposite for Mirrored.
- `FADE_ROWS` are Shape, Direction, Fades toward and Fade to, with `FADE_ROW_NAMES` and `FADE_ROW_DESCRIPTIONS`. `fadeRowApplies(shape, row)` greys a row: Direction for Straight, Mirrored and Lit; "Fades toward" for Mirrored, Round and Outline. `fadeOf` turns the four into the `Fade` the maths takes; `toneOptionsOf` adds the Tone page. `fadeSummary` and `directionWords` give the main screen's Fade row.
- `toneRowApplies(pattern, row, fade)` greys "Toward the light" for Dots, Solid and no fade.
- Edge tone: `EDGE_MAIN_ROWS` (Tone, Side, Width, Close gaps, Old tone, Layer), `EDGE_ROW_NAMES`, `EDGE_ROW_DESCRIPTIONS`, `SIDE_PAD` with `BOTH_LABEL`, `sideWords`, `EDGE_WIDTH_CHOICES`, `EdgeSettings = {side, width, strokes}` with `DEFAULT_EDGE_SETTINGS` (Both, Medium) kept by `recallEdgeSettings` and `rememberEdgeSettings`, `rowApplies` with `EDGE_FADE_SHAPE`, `edgeSummary` with `EDGE_REPEAT_ROW_NAME` ("Side and width"), `edgeOptionsOf`, `EMPTY_BAND_MESSAGE` with `edgeCostLine`, and `edgeSampleBand`.
- `App.tsx` has the sub-pages `'main' | 'tone' | 'fade' | 'layer'`. The Fade page (`subPage === 'fade'`) shows the sample, then `fadePageRow` for each row with `directionPad`. Edge tone's main page shows `sideRow` and `widthRow`.

## The behaviour

### The light
1. `ToneSettings` gets four shared fields: `light: Light` (from `src/tone.ts`, [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]), default `'upLeft'`; `boundary: Boundary`, default `'soft'`; `reach: Reach`, default `'half'`; `core: boolean`, default `false`. They are remembered with the rest in `rememberedSettings`, in memory only, so no stored value needs converting.
2. `fadeDirection` stays, and only Straight and Mirrored use it.
3. `LIGHT_PAD` is `FADE_PAD` with a cell "Front" in its middle (value `'front'`, shown as the word in the smaller font the Side pad's "Both" uses). It replaces `SIDE_PAD` and `BOTH_LABEL`. `lightWords(light)` gives "Front" or the arrow and the side, "↖ Top left"; it replaces `sideWords`.
4. One light serves both screens: a change of the light in Tone fill shows in Edge tone, and the other way round.

### Tone fill's Fade page
5. `FADE_SHAPE_CHOICES` are None, Straight, Mirrored, Round and Lit. Five choices still lay out in two rows (three and two).
6. The pad row shows one pad, which depends on the shape:
   - **Straight and Mirrored:** named "Direction", `FADE_PAD` with the empty middle, bound to `fadeDirection`, as today. Text: "The side or corner the tone fades toward. Mirrored: both ways." (62 characters).
   - **Lit:** named "Light", `LIGHT_PAD`, bound to `light`. Text: "Where the light comes from: a side, a corner, or Front. Edge tone uses it too." (78 characters).
   - **None and Round:** named "Direction", greyed, as today.
7. Picking Front on this pad also sets `fadeToward` to `'middle'`, so Front looks like light from the front at once (assumption). Picking an arrow leaves `fadeToward` as it is.
8. Three rows are added below "Fade to", in this order:
   - **Boundary:** Soft, Hard. Text: "Soft: the shadow fades out. Hard: one flat tone that stops at a clean line." (75 characters).
   - **Reach:** A third, Half, Most, All (four buttons in one row). Text: "How much of the form lies in shadow, from the side away from the light." (71 characters).
   - **Core:** Off, On. Text: "On: darkest just inside the edge of the shadow, half as dark behind it." (71 characters).
9. Texts that change:
   - Shape: "Straight, Mirrored, Round: plain fades across the area. Lit: shaded from the light." (83 characters).
   - Fades toward: "Mirrored, Round, Lit from the front: lighter toward the edges, or toward the middle." (84 characters).
   - The main screen's Fade row: "An even tone, a fade to a side, two sides or all round, or a form lit by the light." (83 characters).
10. Which rows apply (the others are greyed): the pad row for Straight, Mirrored and Lit; "Fades toward" for Mirrored, Round, and Lit with the light at Front; "Fade to" for every shape but None; Boundary, Reach and Core for Lit only. `fadeRowApplies` takes the light as well as the shape.
11. `fadeOf` gives the maths:
   - Lit with an arrow: `{shape: 'lit', direction: light, toward: fadeToward, to: fadeTo, profile}`.
   - Lit with Front: `{shape: 'outline', direction: fadeDirection, toward: fadeToward, to: fadeTo, profile}`.
   - Straight and Mirrored: `direction: fadeDirection` and no profile; Round and None: no profile.
   - `profile` is `{reach: REACH_SHARE[reach], boundary, core}`.
12. The main screen's Fade row (`fadeSummary`): for Lit, Shape, Light ("↖ Top left" or "Front"), "Fades toward" only with Front, "Fade to" and Reach; Boundary and Core only when they are not at their defaults (Hard, On), so the row stays short (assumption). Straight, Mirrored and Round as today.
13. "Toward the light" on the Tone page is greyed when the fade is Lit and the Boundary is Hard, as well as where it is greyed today. `toneRowApplies` takes the boundary.

### Edge tone
14. `EDGE_MAIN_ROWS` are Tone, Shadow, Close gaps, Old tone and Layer. The Side and Width rows leave the main screen.
15. **The Shadow row** works like the Fade row: a "Change" button, a summary under it, and a tap opens the Shadow page. Summary: Light ("↖ Top left" or "Front"), Shadow ("Form" or "Cast") and Width ("Medium"); Boundary and Core only when not at their defaults (assumption). Text: "Where the light comes from, and the shadow it makes: on the form, or cast." (74 characters).
16. **The Shadow page** (a new sub-page `'shadow'`, title "Shadow"): the Sample row, then these rows, and the sub-page footer with the cost line, as the Tone and Fade pages have:
   - **Light:** `LIGHT_PAD`, bound to the shared `light`. The same text as on the Fade page. Picking Front here does not change "Fades toward" (assumption).
   - **Shadow:** Form, Cast. Default Form. Text: "Form: the shaded side of a form, inside it. Cast: the shadow a line throws." (75 characters).
   - **Width:** Narrow, Medium, Wide, as today, with today's text.
   - **Boundary:** Soft, Hard; the shared value, the Fade page's text.
   - **Core:** Off, On; the shared value, the Fade page's text. Greyed for Cast.
   - Boundary and Core are greyed for Solid.
17. `EdgeSettings` becomes `{shadow: Shadow; width: EdgeWidth; strokes: boolean}`, default Form, Medium, `false`. `side` goes. `edgeOptionsOf` passes the shared light, boundary and core, and Edge tone's shadow and width.
18. "Toward the light" on the Tone page in Edge tone is greyed with Hard, as well as where `rowApplies` greys it today.
19. **The empty band.** `EMPTY_BAND_MESSAGE` becomes a function of the shadow and the light, and `edgeCostLine` uses it. Fill is off whenever the band has no cells.
   - Cast with the light at Front: "With the light at Front nothing casts a shadow. Turn the light to a side."
   - Cast with a light that gives no band (lines that run along it): "No shadow falls from these lines with this light. Turn the light."
   - Form with no band: "No tone lands beside these lines with this light. Turn the light, or set it to Front."
20. **The sample** in Edge tone (`edgeSampleBand`) shows the band below a level line along the top of the sample, with the chosen Width, Boundary, Core and shadow kind, whatever the light (assumption, as today's sample ignores Side). For that it uses the light from below for Form and from above for Cast, so both put their tone below the line.
21. **"Repeat tone"** after Edge tone shows the Tone row and a row "Shadow" with the Shadow row's summary, in place of "Side and width" (`EDGE_REPEAT_ROW_NAME`, `edgeSummary`). It uses the remembered light, shadow, width, boundary and core. When the band is empty it stops with the message of step 19 and offers "Settings". After Tone fill it shows the Fade row's summary of step 12.

### Page heights
22. Estimate each page's height in layout units as [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]] did (the sum of the styles' sizes), and give the numbers in the Outcome. The screen is 1,365 units high. The planner's sums:
   - **Fade page, about 1,256:** title bar 72 + Sample 124 + Shape 146 (two rows of buttons) + pad 218 + Fades toward, Fade to, Boundary, Reach and Core 5 × 124 + footer 76.
   - **Shadow page, about 986:** 72 + 124 + Light pad 218 + four rows of 124 + 76.
   - **Edge tone main screen, about 1,054:** 72 + "Found ..." band 54 + Sample 124 + Tone 136 + Shadow 136 + three rows of 124 + footer 160.
23. If the Fade page comes out over 1,365, first make its layout tighter (for example, Boundary and Core side by side in one row). Only if that is not enough, rely on the scrolling with "▼ More below" that exists (`showsMoreBelow`), and say so in the Outcome.

### Notes and README
24. **The README:** the Fade section without Outline, with Lit's Light pad and Front, and the three new rows; Edge tone's rows, the Shadow page, Form and Cast ("for a fold, use Cast"), and the empty-band words; "Repeat tone" after Edge tone; the limits of [[FEAT-0004-Shadows-And-The-Light]], "Known limits" (the cast shadow knows no depth; the light is one value and is lost on a restart). Picture captions that name Outline say "Lit with the light at Front". No other plugin and no artist is named; "Smart Straight Line" is the only name for the Supernote's straight lines.
25. **[[FEAT-0001-Tone-Fill-First-Version]]:** the Fade table (Shape without Outline; the pad as Direction or Light; "Fades toward" for Mirrored, Round and Lit with Front; the rows Boundary, Reach and Core with their defaults), the sentence on what the Fade row shows, and "Fade" under the marks, each with a link to [[FEAT-0004-Shadows-And-The-Light]].
26. **[[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]]:** every step and Expect that names Outline, the Lit arrow, Side, Both, "Side and width" or the old empty-band words says what the screen now shows. Outline toward Middle becomes Lit with the light at Front and "Fades toward" Middle, Reach All. "Lit and the arrow to the top left" becomes Lit with the light to the top left, Reach All, so the expected pictures stay true. Side becomes the light on the Shadow page, with Shadow Form; Both becomes Front.
27. **[[TST-0005-Shadows-And-The-Light-On-Device]]:** all steps match what was built.

## Assumptions
- The light starts on top left; Reach starts on Half; Picking Front on the Fade page sets "Fades toward" to Middle, on the Shadow page it does not; the Shadow row shows a summary. As on [[FEAT-0004-Shadows-And-The-Light]].
- **The summaries show Boundary and Core only when not at their defaults**, as the Tone row shows Hand and "Toward the light".
- **The sample ignores the light**, as it ignored Side.
- **The empty-band words** are the planner's; the brief fixed only "Turn the light to a side." for Cast at Front.

## Definition of Done
- [x] Unit tests in `__tests__/plan.test.ts` for everything added to `src/plan.ts`: the defaults of light, boundary, reach and core; `LIGHT_PAD` (eight arrows and Front) and `lightWords`; the five shapes; the pad row's name and pad for each shape; picking Front sets "Fades toward" to Middle on the Fade page and not on the Shadow page; `fadeRowApplies` for every shape and row, with the light at Front and at an arrow; `fadeOf` for Lit with an arrow, Lit with Front, Straight and Mirrored; `fadeSummary` for Lit with an arrow and with Front, with and without Hard and Core; "Toward the light" greyed with Hard in Tone fill and in Edge tone; `EDGE_MAIN_ROWS`; the Shadow page's rows and which are greyed (Core for Cast, Boundary and Core for Solid); the Shadow row's summary; `edgeOptionsOf`; the three empty-band messages and Fill off; Repeat tone's Shadow row; every new or changed text within `ROW_DESCRIPTION_MAX` (85 characters). Evidence: the describe block "The light and the shadow rows on the screen (TASK-0024)" in `__tests__/plan.test.ts`, 17 tests, all passing.
- [x] Existing tests that name Outline in the shape list, Side, Both, `SIDE_PAD`, "Side and width" or the old empty-band words are rewritten to the new screen; each is named in the Outcome. No other existing test changes. Evidence: listed under "Existing tests rewritten" in the Outcome.
- [~] `App.tsx` shows the Fade page and the Shadow page as above. `App.tsx` has no automated test (the project has none for the screen); the steps of [[TST-0005-Shadows-And-The-Light-On-Device]] check it. Say so in the Outcome. Evidence: the Fade page was replaced by the Shading page ([[TASK-0031-The-Shading-Page]]), which Edwin saw on the tablet in [[TST-0002-Tone-Fill-On-Device]] steps 51 and 52 ("That is all correct", "Step 52 is correct", 2026-12-15); he also read Edge tone's Shadow row and message in steps 50 and 52. Waits on TST-0005 step 16 on the tablet (not yet run, 2026-12-17) for the Shadow page and Edge tone's main screen.
- [x] The page heights of step 22 are in the Outcome, and what was done if one is over 1,365. Evidence: "Page heights" in the Outcome; none is over 1,365.
- [x] Works with `BENT_LINE_AS` set to `'pieces'`. Evidence: this task changes no drawing; the existing pieces test in `__tests__/plan.test.ts` passes.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 451 passed of 451 (435 before); tsc and eslint exit 0, 2026-12-13.
- [x] The README, [[FEAT-0001-Tone-Fill-First-Version]], [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]] are as steps 24 to 27 say. The test that looks for artist names in the README passes. Evidence: the notes and README parts listed in the Outcome; the README artist-name test passes.

## Outcome
Built on 2026-12-13; the device run is still to come ([[TST-0005-Shadows-And-The-Light-On-Device]]).

### What was built
Tone fill's Fade page lost Outline and gained a Light pad for Lit and three rows for Lit only: Boundary, Reach and Core. Edge tone's Side and Width rows became one Shadow row, which opens a new Shadow page. The light is one setting that Tone fill's Lit and Edge tone both read. The TASK-0023 stopgap is gone: `EdgeSide`, `SIDE_PAD`, `sideWords`, `BOTH_LABEL`, the `'both'`-as-`'front'` mapping and `EMPTY_BAND_MESSAGE`. `edgeSampleBand` now passes the Shadow, Boundary and Core. `src/tone.ts` and `src/supernote.ts` are untouched.

### Fade page (Tone fill)
- **Shape:** None, Straight, Mirrored, Round, Lit, in two rows (three and two). Starts on None. Text: "Straight, Mirrored, Round: plain fades across the area. Lit: shaded from the light."
- **Direction** (Straight, Mirrored): the eight arrows, middle empty. Starts on ↓. Text: "The side or corner the tone fades toward. Mirrored: both ways."
- **Light** (the same row, for Lit): the eight arrows with Front in the middle. Starts on ↖. Text: "Where the light comes from: a side, a corner, or Front. Edge tone uses it too." Picking Front here sets "Fades toward" to Middle (`pickLight`).
- **Fades toward** (Mirrored, Round, Lit with Front): Edges, Middle. Starts on Edges. Text: "Mirrored, Round, Lit from the front: lighter toward the edges, or toward the middle."
- **Fade to:** unchanged.
- **Boundary** (Lit): Soft, Hard. Starts on Soft. **Reach** (Lit): A third, Half, Most, All, in one row. Starts on Half. **Core** (Lit): Off, On. Starts on Off. Texts as step 8.
- Lit with an arrow goes to the maths as the `lit` fade toward the light; Lit with Front goes as the `outline` fade with "Fades toward". Both carry the profile {Reach share, Boundary, Core}. The other shapes carry no profile, so their marks are unchanged.
- The Fade row's summary follows the page order: Shape, Light, (Fades toward), Fade to, Reach, and Boundary and Core only when Hard and On.

### Edge tone
- **Main screen:** Tone, Shadow, Close gaps, Old tone, Layer. The Shadow row's text: "Where the light comes from, and the shadow it makes: on the form, or cast." Its summary: Light, Shadow, Width, plus Boundary when Hard and Core when On (Core only for Form; neither for Solid). Repeat tone's page shows the same values under "Shadow".
- **Shadow page** (title "Shadow"): Sample, then Light (pad with Front, starts ↖; Front does not change "Fades toward" here), Shadow (Form, Cast; starts Form; "Form: the shaded side of a form, inside it. Cast: the shadow a line throws."), Width (Narrow, Medium, Wide; starts Medium; "How far the tone reaches from the line."), Boundary and Core (the Fade page's texts). Core is greyed for Cast; Boundary and Core are greyed for Solid.
- **Empty band:** Cast with Front: "With the light at Front nothing casts a shadow. Turn the light to a side." Cast otherwise: "No shadow falls from these lines with this light. Turn the light." Form: "No tone lands beside these lines with this light. Turn the light, or set it to Front." Fill is off in each.
- "Toward the light" is greyed, and left out of the Tone summaries, when Boundary is Hard: in Tone fill for Lit, and in Edge tone always.

### What is remembered
The light, Boundary, Reach and Core are in the shared tone settings, so both screens and Repeat tone read the same values until the plugin restarts. Shadow, Width and Strokes are remembered for Edge tone alone.

### Readings and departures
- **Departure:** the Shadow page's Light text is "Where the light comes from: a side, a corner, or Front. Tone fill's Lit uses it too." The note asked for the Fade page's text, but "Edge tone uses it too" is wrong on Edge tone's own page.
- `ToneSettings.fade` is narrowed to the five screen shapes (`FadeChoice`); `'outline'` stays inside the maths only.
- Boundary and Core are passed to the band for Solid too; the maths keeps Solid's band flat, and the rows are greyed.
- Picking Front again on the Fade page sets Middle again.

### Existing tests rewritten
In `__tests__/plan.test.ts`: "has the texts of the task note" (the Fade text); the `DEFAULT_SETTINGS` test (four new fields); "has four rows" became "has seven rows"; "offers six shapes" became "offers five shapes, without Outline, and two ends"; the greying test (takes the light, no Outline); the `fadeSummary` test (the Outline and Lit-arrow cases); "hands both to the tone maths" (light and profile); Style "is remembered through the rows it set" (profile); Edge "has the rows Tone, Shadow, ..."; the `SIDE_PAD` test became a `LIGHT_PAD` test; the width test (`DEFAULT_EDGE_SETTINGS`); the texts test (Shadow text, the three messages); "remembers Shadow, Width and Strokes"; the empty-band test; the Repeat tone stop test; the Strokes and Repeat summary test; the `edgeOptionsOf` test; the `choicesPerRow` loop. No test in `tone.test.ts` changed; the fingerprint tests pass.

### Page heights (layout units; the screen is 1,365)
- Fade page: 72 + 124 + 146 + 218 + 5 × 124 + 76 = **1,256**; about 1,292 with a marks-error line. No tighter layout needed.
- Shadow page: 72 + 124 + 218 + 4 × 124 + 76 = **986**.
- Edge tone main screen: **1,054**; about 1,100 when the Shadow summary wraps (Hard and Core shown), 1,146 when the Tone row wraps too, 1,178 with the handwriting message too.
- Tone fill main screen: about 1,178; about 1,224 when Lit's summary wraps with Hard and Core. At defaults Lit's summary fits on one line.

### What only the device can show
`App.tsx` has no automated test (the project has none for the screen); [[TST-0005-Shadows-And-The-Light-On-Device]] checks it. Only the device shows: that "Front" fits its pad cell; that the Shape row's 3 + 2 layout and the Reach row's four buttons are not cut off; that the Fade page, the Shadow page and the main screens fit without "▼ More below"; that the Shadow row wraps cleanly with Hard and Core; that the light set on one screen shows on the other; and the time to find a Cast band on a large drawing.

### Checks
`npm test`: 451 passed of 451 (435 before). `npx tsc --noEmit` exit 0. `npx eslint src App.tsx index.js __tests__` exit 0.
