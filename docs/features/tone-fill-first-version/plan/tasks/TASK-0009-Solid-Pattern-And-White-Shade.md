---
type: "[[task]]"
id: TASK-0009
title: "A Solid pattern and a White shade"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"add a solid fill and a white shade (how does this manifest itself?) Also add a menu option which uses the last picked tone and does not bring up the dialog if this is possible? If that is what is meant by one tap? How useful would it be to enable this in pdfs? (I assume selecting the layer where the selected shape is will simply update the current layer?)\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A Solid pattern and a White shade

The Tone page gets a fourth pattern, "Solid", which covers the area evenly in the chosen shade, and a fourth shade, "White". White ink covers what is under it, so solid white blanks out an area, and white lines or dots cut a light pattern into a dark one.

Edwin asked for both in the first sentence of `source` ("add a solid fill and a white shade"). His other questions in that message (PDFs, what white looks like, the layer) are answered in chat; PDFs stay out of scope.

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `__tests__/tone.test.ts`, `__tests__/plan.test.ts`, `README.md`. The device calls in `src/supernote.ts` do not change, apart from passing the new option to `findInside` if that call lives there.

## Solid
### How it is drawn
- `toneMarks` in `src/tone.ts` draws Solid as horizontal lines 4 px wide, 3 px apart: `SOLID_LINE_PX = 4`, `SOLID_PITCH_PX = 3`. Neighbouring lines overlap by 1 px, so no paper shows between them.
- Line ends are pulled in by half the line width (2 px), as for every line, because the pen's round end adds that much.
- A Supernote page has no fill element, so a solid tone has to be made of lines. An area 312 × 280 px gets about 93 lines, so about 9 seconds by the cost line's 3 s plus 0.066 s a mark.
- Known limit: where the area is narrower than about 5 px, no line fits, so a sharp tip of the outline can stay unfilled. State this in the change note.

### What does not apply to Solid
- Angle, Density and Size do nothing for Solid. The fade does nothing either; `toneMarks` ignores it for Solid.
- **Tone page:** with Solid, the Angle, Density and Size rows are greyed out and cannot be tapped. This works the way `fadeRowApplies` greys rows on the Fade page. A new pure function `toneRowApplies(pattern: Pattern, row: RowKey): boolean` in `src/plan.ts` decides it: false for angle, density and size when the pattern is solid, true otherwise.
- **Main screen, Fade row:** with Solid, the row is greyed out and a tap does not open the Fade page. Under the button, where the named values stand, it reads "A solid tone has no fade." The fade settings are kept and come back when the pattern changes.
- **Tone row:** with Solid, `toneSummary` returns Pattern and Shade only.
- A solid tone that fades stays possible: Lines at 100 % with a fade. Say so in the README.

### The buttons
The Pattern row gets four buttons: Lines, Crossed, Dots, Solid. They must fit in the buttons column, which is `CONTROL_WIDTH` 420 layout units in `App.tsx`. If they do not, the group wraps to a second line.

The Pattern row's text changes to "Lines, crossed lines, dots as in manga tone, or Solid. Dots take the longest." (77 characters).

## White
### The choice
- `SHADE_CHOICES` in `src/plan.ts` gains `{value: 254, label: 'White', swatch: '#ffffff'}`. 254 (0xFE) is the SDK's pen colour for white, from the Geometry type page on docs.supernote.com. The comment "White is left out." goes.
- Its square on the screen is white with a border, so it can be seen on the white screen. Four shade buttons may wrap to a second line.

### What white does
This is for the note and the README; it is what Edwin asked ("how does this manifest itself?").
- White ink is opaque. It covers what was drawn before it on the same layer, and everything on layers below.
- On empty paper it shows nothing.
- Solid white blanks out an area, for example to clear a patch of tone.
- White lines or dots over a dark or grey area cut a light pattern into it, the way manga artists scratch highlights into tone.

That white is opaque on the device is not yet proven; it is on [[RISK-0002-Device-Calls-Not-Yet-Run]].

### White stops at the edge of the ink
With black or grey, the area reaches one cell (2 px) under the outline's ink, so no paper shows between tone and outline. That is step 9 of `findInside` in `src/tone.ts` (the comment "Step 9: the tone also covers the wide ink near a kept area"). White there would eat into the outline and make it thinner.

So `findInside` gets an option `underInk?: boolean`, default true. The screen passes `underInk: false` when the shade is White, and then step 9 is skipped: white tone stops at the edge of the ink. If "Close gaps" grows the tone back to the lines in a step of its own, that step must also stop at the edge of the ink when `underInk` is false.

The found area depends on the shade now, so the screen works it out again when the shade changes to or from White.

### The sample
`ToneSample` in `App.tsx` draws white marks on a dark grey ground (#9d9d9d) when the shade is White, because white on white shows nothing.

### Texts
- Shade row: "White covers what is under it and shows only over darker ink. Black prints strongest." (85 characters, `ROW_DESCRIPTION_MAX` is 85).
- Layer row, when the shade is White: "White covers the ink on layers below it. Keep this layer above the drawing it covers." (85 characters). Today's text tells the user to move the layer below the drawing, which is wrong for white. With other shades the text stays as it is.

## Definition of Done
- [x] Pattern has a fourth choice, Solid, drawn by `toneMarks` as horizontal lines 4 px wide and 3 px apart, with the fade ignored.
- [x] `toneRowApplies` greys out Angle, Density and Size on the Tone page with Solid; the Fade row on the main screen is greyed out, does not open, and reads "A solid tone has no fade."; `toneSummary` gives Pattern and Shade only for Solid.
- [x] Shade has a fourth choice, White (pen colour 254), with a white square with a border.
- [x] `findInside` takes `underInk` (default true); the screen passes false for White.
- [x] The sample shows white marks on #9d9d9d when the shade is White.
- [x] The Shade and Pattern texts, and the Layer text for White, are as above and within 85 characters.
- [x] Unit tests: the solid marks (3 px apart, 4 px wide, about 1 line per 3 px of height for a rectangle, the same marks whatever the angle, density, size or fade); `toneRowApplies`; `toneSummary` for Solid; White in `SHADE_CHOICES`; `findInside` with `underInk: false` puts no ink cell in the region, and with the default still does.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README, [[FEAT-0001-Tone-Fill-First-Version]] where it describes the patterns and shades, and [[TST-0002-Tone-Fill-On-Device]] (the device steps below) say what the screen now offers.
- [x] A change note states Solid, White, what white does, and the unfilled sharp tip.
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. (0.1.5, versionCode 5, built and copied to MyStyle, md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides; Edwin is told in the report)

## Steps
- [x] `src/tone.ts`: the solid pattern in `toneMarks`; `underInk` in `findInside`.
- [x] `src/plan.ts`: Solid in `PATTERN_CHOICES`, White in `SHADE_CHOICES`, `toneRowApplies`, `toneSummary`, the texts.
- [x] `App.tsx`: greyed rows, the Fade row with Solid, wrapping button groups, the sample's ground, `underInk` passed to `findInside`.
- [x] Tests, README, TST-0002 steps, change note.

## Device steps for TST-0002
1. Fill an outline with Solid, Black. Expect an even black area with no paper showing between lines, and no gap at the outline.
2. Fill with Solid, Light grey. Expect an even light grey.
3. Fill an outline with Solid, Black; then fill the same outline on a layer above it with Solid, White. Expect the area to turn white, and the outline to keep its full width.
4. Fill an outline with Lines, Dark grey; then on a layer above fill it with Dots, White. Expect white dots cut into the grey.
5. On the Tone page with Solid, Angle, Density and Size are greyed out; on the main screen the Fade row is greyed out and reads "A solid tone has no fade."

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 5 and 19 (the Tone page and the sample), and the new steps above.

## Outcome
Built on 2026-12-12; not yet run on a Supernote, so no build was made (the build follows after TASK-0010).

- **Solid.** `toneMarks` draws Solid through a new `addSolid` in `src/tone.ts`: level lines `SOLID_LINE_PX` 4 px wide, `SOLID_PITCH_PX` 3 px apart, the first line's ink starting at the top of the area. The line walk that `addLineSet` used is now a shared `walkLines`, so solid lines are cut at the outline and pulled in by 2 px at each end like every other line. An area 312 × 280 px gets 93 lines.
- **One departure from "3 px apart".** When the 3 px steps leave a strip at the bottom of the area, one more line is put with its ink ending at the bottom, so the last gap can be under 3 px. Without it up to 1 px of the area could stay uncovered along the bottom, which matters most for white over a dark fill.
- **White.** `WHITE_SHADE` 254 is in `SHADE_CHOICES` with a white square; the squares may wrap to a second line. `findInside` takes `underInk` (default true). With false, step 9 still grows the tone back to the lines after "Close gaps", but only over cells that are not real ink, so white stops at the edge of the ink. The screen passes `underInk: false` for White and finds the area again when the shade changes to or from White.
- **Screen.** `toneRowApplies` greys out Angle, Density and Size with Solid. A new `fadeApplies` greys out the Fade row, which then shows `NO_FADE_NOTE` ("A solid tone has no fade.") under its button and does not open; the fade settings are kept. `toneSummary` gives Pattern and Shade only for Solid. `layerDescription` gives the White text for the Layer row. `sampleGround` puts white marks on #9d9d9d. The four Pattern buttons were left as they are: the Fade page's Shape row already fits four buttons of up to eight letters in the same `CONTROL_WIDTH`.
- **Tests.** `npm test`: 223 passed, 0 failed (4 suites). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` report nothing.
- **Not done here.** The change note, and the build with `npm run build:plugin` and `npm run install:device`; both are for close-out. How the screen looks, and whether pen colour 254 draws opaque white, are checked on the device by [[TST-0002-Tone-Fill-On-Device]] steps 21 to 24.

## Notes
- My reading of "white shade": the fourth pen shade, used for any pattern, not only Solid. Edwin's sentence names a solid fill and a white shade as two things.
- Old tone with White: white marks carry the tag from [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]] like any other mark, so Replace removes them too.
- Risk scan, 2026-12-12: one unproven device fact (pen colour 254 draws opaque white), recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]]. Solid fills are many lines, so they add time; the cost line shows it before the fill ([[RISK-0001-A-Fill-May-Take-Too-Long]]). No new dependency, setting, path or permission.
- Impact analysis: the feature has no `REQ-*` notes. [[FEAT-0001-Tone-Fill-First-Version]] set "solid grey as one long line" aside; Solid as overlapping lines is a different way, and the feature note now points here.

Closed as done on 2026-12-12 with the device run left to [[TASK-0004-Run-The-First-Build-On-A-Supernote]], as for TASK-0005 to TASK-0007: the code and the unit tests are finished, the change note [[CHG-20261212-Solid-Pattern-And-White-Shade]] is written, and build 0.1.5 (versionCode 5) is on the Supernote (md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides). Nothing of 0.1.5 has run on the device yet.
