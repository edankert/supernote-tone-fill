---
type: "[[task]]"
id: TASK-0034
title: "A Background row: a solid colour under the marks of Shape tone"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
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
- [ ] The Background row is on the Tone page of Shape tone only, starts on None, and is remembered (steps 1 and 8).
- [ ] A fill with a background sends the background's marks first and the pattern's marks after, each in its colour, all tagged (step 2), with unit tests on the order, the colours and the counts.
- [ ] Shading and Density leave the background even (step 3); Solid greys the row (step 4); the same colour for both changes the row's text (step 5).
- [ ] The count, the time and the limit include the background's marks (step 6).
- [ ] The sample and the Tone row's summary show the background (step 7).
- [ ] Background is in the keys of the work after a tap (step 9).
- [ ] Without a background every mark is as before: the fingerprint tests pass untouched (step 10).
- [ ] The picture `docs/images/background-under-marks.png` is made with the real code.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] On the Supernote: white dots on a Black background and black lines on a Light grey background look as on the sample, the marks lie over the background, and Replace removes both. [[TST-0002-Tone-Fill-On-Device]] has the steps.

## Outcome
