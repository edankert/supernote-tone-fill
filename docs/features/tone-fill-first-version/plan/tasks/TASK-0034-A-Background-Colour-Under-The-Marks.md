---
type: "[[task]]"
id: TASK-0034
title: "A Background row: a solid colour under the marks of Shape tone"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, after trying build 0.1.13: \"I think we are missing now all the fill options, we don't allow to set for different back and foreground colours, I thought this was usually a thing for manga shades where the back ground can be light grey and the foreground white or dark grey or black ... using dots or stripes and the stripes can have different directions? Or is it only dots? Review and suggest if this would be useful / needed to make sure this solution can work for all the intended use-cases.\"", "Edwin, 2026-12-14, on the suggestion: \"Let's make the solid background as suggested.\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]"]
blocks: []
related: ["[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A Background row: a solid colour under the marks of Shape tone

The Tone page of Shape tone gets a new row, Background: None, White, Light grey, Dark grey or Black. With a colour chosen, a fill first covers the area with that colour and then draws the pattern's marks on top, in one fill. Today that takes two fills: Solid in the background colour, then the pattern with "Old tone: Keep".

Edwin's words are in `source`. The suggestion he accepted is in the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]] ("Background colour under the marks"). It depends on [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] only because both change `drawTone` and `App.tsx`; this task starts when that one is committed.

What it is for:
- Light marks on a dark area: white dots on black for a night sky or snow, white lines for rain or the shine on dark hair.
- A grey area with darker marks on it, which gives more steps of grey with fewer marks than dense hatching.
- A white area under the tone, which blanks out what was drawn there before.

## What the code does today
- The Tone page's rows are `TONE_PAGE_ROWS` in `src/plan.ts`: Preset, Pattern, Angle, Density, Size, Hand, "Toward the light" and Shade. Shade (`SHADE_CHOICES`: Black 0, Dark grey 157, Light grey 201, White 254) is the colour of the marks.
- The Solid pattern covers the area with level lines `SOLID_LINE_PX` (4 px) wide and `SOLID_PITCH_PX` (3 px) apart (`addSolid` in `src/tone.ts`), so about one mark for every 3 px of the area's height, for each stretch a line crosses.
- `drawTone` in `src/supernote.ts` takes one pen colour for all marks of a fill (`opts.penColor`) and sends them in the order they were made. Every mark carries the tag `tone-fill`, which "Old tone: Replace" looks for.
- White ink covers what is under it on the same layer and on the layers below ([[TASK-0009-Solid-Pattern-And-White-Shade]]).

## The behaviour
1. **The row.** Background sits under Shade on the Tone page of Shape tone. Its choices are None, White, Light grey, Dark grey and Black, shown like Shade's (the squares), and it starts on None. It is a remembered setting like the others (`ToneSettings.background`). Edge tone does not show the row and never draws a background.
2. **What a fill draws.** With a colour chosen, the fill makes the marks of a Solid tone for the same areas the pattern fills (after Close gaps and Inner shapes), in the background's colour, and then the pattern's marks in the Shade's colour. The background's marks come first in what is sent to the device, so the pattern's marks are drawn over them. Both are on the chosen layer and carry the tag, so Replace removes both with the next fill.
3. **Shading leaves the background even.** Shading (Flat or Form), Density, Hand and "Toward the light" change the pattern's marks only. Where the pattern fades out, the background colour remains.
4. **Solid has no background.** With Pattern Solid the row is greyed out and nothing extra is drawn: a solid tone is already one colour.
5. **Marks that cannot be seen.** When Background and Shade are the same colour, the marks would not show. The Background row's text says so, in place of its usual text. Fill stays on.
6. **The cost.** The count of marks, the time on the first line and the 3,000-mark limit include the background's marks. The first line names them apart when a background is chosen, for example "412 marks, 96 of them the background".
7. **The sample and the summary.** The sample draws the background colour under its marks, in the ball and in the rectangle. The Tone row of the main screen names the background when one is chosen.
8. **Presets.** Choosing or changing the Background leaves the chosen preset as it is; a preset does not set the Background.
9. **The work after a tap.** Background is part of the settings the worked-out marks belong to (`workKeys`), so a tap on it works the sample and the marks out again, and Fill never draws marks worked out for another Background.
10. **How the colour reaches the device.** A mark may carry its own colour, or the fill carries two groups; the implementer chooses, and says which. Without a background nothing changes: the same marks in the same order with the same colour, and the fingerprint tests pass untouched.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `src/tone.ts` and `__tests__/tone.test.ts` only if the Solid marks need a new entry point, `src/supernote.ts`, `App.tsx`, the README (the Tone page's rows), [[FEAT-0001-Tone-Fill-First-Version]] (the table of rows), [[TST-0002-Tone-Fill-On-Device]] (new steps), and one picture made with the real code, `docs/images/background-under-marks.png`: dots, lines and crossed lines in Black and in White over each background colour, with and without Form shading, each panel with its count of marks.

Constraints: only the coordinator builds, with `npm run build:plugin`, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters), with a unit test that says so. `App.tsx` has no automated test: the logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice. The Tone page must still fit or scroll as it does today; the Outcome gives the figures.

## Not in this task
- A background for Edge tone.
- More colours: the Supernote has these four shades only.
- Finer angles for the stripes (15°, 30°, 60°, 75°).
- The undocumented `fillRegionByPoint` call of the plugin library, which might colour an area in one call. Nothing is known of what it draws.

## Risk scan for this task
- No new dependency, permission, env var or path.
- Runtime: a background adds about one mark for every 3 px of the area's height, so a fill with a background takes longer; the cost line says how much before Fill is tapped ([[RISK-0001-A-Fill-May-Take-Too-Long]]).
- Unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]): that marks sent later in one call are drawn over marks sent earlier in it. If the device draws them in another order, the background would cover the pattern.

## Definition of Done
- [x] The Background row is on the Tone page of Shape tone only, starts on None, and is remembered (steps 1 and 8). Evidence: `TONE_PAGE_ROWS`, `tonePageRows`, `DEFAULT_SETTINGS.background` and the tests "is a row of Shape tone's Tone page..." and "is remembered, and leaves the chosen preset..." in `__tests__/plan.test.ts`.
- [x] A fill with a background sends the background's marks first and the pattern's marks after, each in its colour, all tagged (step 2), with unit tests on the order, the colours and the counts. Evidence: `fillGroups` and `drawnGroups`; test "sends the background's marks first and the pattern's after, each in its colour, across both insert calls". The tag is set in `makeElements` for every element, as before.
- [x] Shading and Density leave the background even (step 3); Solid greys the row (step 4); the same colour for both changes the row's text (step 5). Evidence: tests "keeps the background even...", "greys the row with Solid..." and "keeps its texts within 85 characters...".
- [x] The count, the time and the limit include the background's marks (step 6). Evidence: test "counts the background in the cost line, the time and the limit, and names it apart".
- [x] The sample and the Tone row's summary show the background (step 7). Evidence: test "draws the background under the sample's marks in the ball and the rectangle, and names it in the Tone row".
- [x] Background is in the keys of the work after a tap (step 9). Evidence: test "works the sample and the marks out again on a tap on Background...".
- [x] Without a background every mark is as before: the fingerprint tests pass untouched (step 10). Evidence: no fingerprint test was changed and all pass; test "without a background sends the same marks in the same order and colour as before".
- [x] The picture `docs/images/background-under-marks.png` is made with the real code. Evidence: made by a temporary script outside the repo that calls `fillMarks`, `fillGroups` and `drawnGroups`.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence: see the Outcome.
- [x] On the Supernote: white dots on a Black background and black lines on a Light grey background look as on the sample, the marks lie over the background, and Replace removes both. [[TST-0002-Tone-Fill-On-Device]] has the steps. Evidence: [[TST-0002-Tone-Fill-On-Device]] steps 49 and 51, 2026-12-15. Step 49 (Edge tone, Edwin: "Step 49 works correctly"): white dots over a Dark grey background, then black dots over Light grey, and the second fill with Replace removed the first fill's grey and dots. Step 51 (Shape tone, Edwin: "That is all correct"): black dots over a Light grey background. The colours differ a little from the ones named here (Dark grey instead of Black, dots instead of lines), and the code path is the same for every colour pair.

## Outcome

Built on 2026-12-14; not yet built for the device or tried on it.

**What was built.** Shape tone's Tone page has a Background row under Shade, with five squares: None (a white square with the word "None"), White, Light grey, Dark grey and Black. It starts on None and is remembered with the other settings (`ToneSettings.background`). Edge tone's Tone page does not show it (`tonePageRows`), and Edge tone never draws a background (`backgroundOn`). With a colour chosen, `fillMarks` returns the marks of a Solid tone for the same areas (`backgroundLines`) next to the pattern's marks. Shading, Density, Hand, "Toward the light" and Angle do not reach these marks. A preset neither sets nor clears the row.

**The row's texts**, both within 85 characters and tested:
- Usual text: "A solid colour drawn under the marks, in the same fill. None: paper between them."
- When Background and Shade are the same colour and the pattern is not Solid: "The marks are the colour of the background, so they will not show. Change one." Fill stays on.

The row is greyed out with Pattern Solid, and then nothing extra is drawn (`backgroundOf` gives null).

**How the colour reaches the device: groups.** A fill now carries a list of groups (`FillGroup`: marks and a pen colour). With a background there are two, the background first. `drawnGroups` flattens them into one list of elements in that order, each element keeping its group's colour, and `drawTone` makes every element with its own colour. Because the list is cut into insert calls by position, the background's marks come before the pattern's across both calls of TASK-0033 (tested). Without a background there is one group in the shade's colour, so the same elements go out in the same order with the same colour. The tag `tone-fill` is unchanged. A log line "fill: groups <n> in pen colour <c>, then <n> in pen colour <c>" is written when there are two groups.

**The cost line** reads "412 marks, 96 of them the background, about 43 seconds". The count, the time and the 3,000-mark limit use the total. After a fill with a background the message says "Drew <n> marks", since the marks are of two kinds.

**The sample** draws the background's marks under the pattern's, in the ball and the rectangle. Its ground stays white when a background is drawn; the grey ground is only for White marks with no background. The main screen's Tone row ends with Background and its colour, after Shade, when a background is drawn.

**The Tone page's layout.** By the figures of [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] (title bar 72, Sample row 124, Pattern 146, each other row 124, footer 76, screen 1,365 high), the page was about 1,286 high and is now about 1,410. So it no longer fits: it scrolls, with "▼ More below" shown until the Background row is reached, as the Shading page did before [[TASK-0031-The-Shading-Page]]. The Background row's five squares take 364 of the 420 units of the control column, so they fit on one line.

**Readings and departures.**
- The White colour and the outline's ink. White tone stops at the edge of the outline's ink; the other shades reach just under it ([[TASK-0009-Solid-Pattern-And-White-Shade]]). The note does not say which area the background uses. I gave the background its own area when its colour follows the other rule than the marks (`backgroundUnderInk`). So white dots on black: the black reaches under the ink and no paper shows at the outline, while the white dots stop at the ink. A White background under black marks stops at the ink, so the outline keeps its width. Replace looks for old tone in the wider of the two areas. The first picture, made with one area for both, showed a ring of paper between the outline and a black background under white marks; that is why.
- With a White background the Layer row shows the White text (keep the layer above the drawing it covers), as it does for White marks.
- The Tone page scrolls where it fitted before; the note allows "fit or scroll".
- `src/tone.ts` is unchanged: the background uses `toneLines` with the Solid pattern.

**The picture**, `docs/images/background-under-marks.png` (1,800 × 2,242 px): a ball 130 px across and a rectangle 130 × 110 px at true page size, Density 30 %, Size Medium, Inner shapes Each. Rows are Dots, Lines 45° and Crossed 45°, each in Shade Black and White, each with no shading and with Form with the light at ↖. Columns are the five backgrounds. Counts, total and background: with no background Dots 94, Lines 45 and Crossed 50 (Form: 40/42, 34/32, 42/40 for Black/White). The background adds 77 marks when White and 80 when grey or black, for example Dots, Shade White, Background Black: 174 marks, 80 of them the background. White's area is smaller because it stops at the ink.

**What looks wrong in the picture.**
- With Background equal to Shade the panel is one flat colour, as the row's text warns.
- Where the ball's outline is nearly level, at its top and bottom, the round ends of the background's lines stick out past the outline by a pixel or two. Solid Black already does this today; it shows as small bumps on the black ball.
- White on White and White on None show nothing on white paper, as expected; the thin frames mark where the panels are.

**Tests.** 11 new tests in `__tests__/plan.test.ts`, block "A Background row: a solid colour under the marks of Shape tone (TASK-0034)". Five existing tests were changed only to name the new row: the row texts, the rows of the Tone page (now nine), `DEFAULT_SETTINGS`, the Tone row's summary and the count of row names in `openLine`. No fingerprint test was changed. `npm test`: 4 suites, 513 tests, all passing (502 before, 11 new), exit 0; `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` print nothing and exit 0.

**Still open.** The device box: [[TST-0002-Tone-Fill-On-Device]] steps 43 to 45. The device has not shown that marks sent later in one call are drawn over those sent earlier ([[RISK-0002-Device-Calls-Not-Yet-Run]]).
