---
type: "[[task]]"
id: TASK-0006
title: "A Tone page, a drawn sample of the tone, sub-pages that only go back, and the Tone and Fade rows shown as named values"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-12"
source: ["Chat, 2026-12-12, after trying build 0.1.2, on the Tone fill and Fade screens", "Chat, 2026-12-12, on getting a suggestion first", "Cockpit card e0c55ddc8e42, 2026-12-12, on the suggestion"]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: ["[[TASK-0005-More-Fades-On-A-Fade-Page]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A Tone page, a drawn sample of the tone, sub-pages that only go back, and the Tone and Fade rows shown as named values

The Tone fill screen gets shorter and its sub-pages stop closing the plugin by accident. Pattern, Angle, Density, Size and Shade move to a Tone page of their own. The Tone, Fade and Layer pages have a back arrow and no ✕, and no Cancel or Fill buttons. The main screen, the Tone page and the Fade page show a small sample of the tone, drawn at its real size with the current settings. On the main screen the Tone row and the Fade row also show their settings as named values.

A try of build 0.1.2 on the Supernote on 2026-12-12 brought four reports:
1. The main screen is too large still.
2. The ✕ on the Fade page closes everything and loses the Tone fill settings, instead of going back to the Tone fill screen.
3. The Fade page has Cancel and Fill at its foot as well.
4. The text of the chosen Fade is hard to read and needs another form; the Tone row gets its summary in the same form.

Files: `src/plan.ts`, `App.tsx`, `__tests__/plan.test.ts`, `README.md`. The tone maths does not change.

## The main screen
Six rows where there were ten:

| Row | What it shows | A tap |
| --- | --- | --- |
| Tone | Pattern, Angle, Density, Size and Shade as named values (below) | opens the Tone page |
| Fade | the fade as named values (below) | opens the Fade page |
| Close gaps | Off, Small, Large | |
| Inner shapes | Fill, Skip | |
| Old tone | Replace, Keep | |
| Layer | the layer's name | opens the Layer page |

Why ten rows did not fit: the Supernote's screen is 1920 × 2560 px at 300 dpi (read over USB, 2026-12-12), which is 1024 × 1365 layout units. The ten rows with the title bar and the buttons needed about 1,500 units. The six rows with the sample need about 1,200, by my sum of the row heights; only the device shows the real figure.

## The drawn sample
Decided 2026-12-12: the drawn sample of the suggestion is built first, so that it can be tried.

- A band under the title bar of the main screen, the Tone page and the Fade page holds a framed sample, 480 × 160 page pixels, with "Sample at real size" beside it. The band does not scroll away with the rows.
- The sample is filled by the same code as a real fill: `toneMarks` on a rectangle of that size, with the current Pattern, Angle, Density, Size and fade. Each mark is drawn as a black, dark grey or light grey bar in the chosen Shade, turned to the mark's direction, with round ends. A dot is a circle.
- One page pixel is drawn as one pixel of the screen, so the sample has the size the tone will have on the page. The Supernote reports 300 dpi, which makes one layout unit 1.875 pixels; the sample divides by that figure (`PixelRatio`).
- Making the sample's marks is timed in the device log as `TFTIME screen: sample`.
- It changes with every tap, so the Tone and Fade pages show at once what a choice does.
- On the Tone and Fade pages the cost line, for example "45 lines, about 7 seconds", stands beside the sample. It is the cost of the real fill, not of the sample.

The named values below stay for now. They are what the screen falls back on if the sample does not draw well on the Supernote; the owner decides after trying it whether both stay.

## Named values on the Tone and Fade rows
Each of these two rows runs across the full width. Its first line has the row's name at the left and "›" at the right. Under it comes a line of named values: each is a small name with its value in bold under it, and a rule at its left. These two rows have no line of explanation, to save height; the named values say what the row holds.

- **Tone:** Pattern "Lines", Angle "45°", Density "30 %", Size "Medium", Shade "Black".
- **Fade** shows only the values that apply to the shape, the same ones the Fade page lets the user change:
  - None: Shape "None".
  - Straight: Shape "Straight", Direction "↗ Top right", Fade to "0 %".
  - Mirrored: Shape "Mirrored", Direction "↗ ↙ Both ways", Fades toward "Edges", Fade to "10 %".
  - Round: Shape "Round", Fades toward "Middle", Fade to "0 %".
- A direction is said as its arrow and its side in words: Top left, Top, Top right, Left, Right, Bottom left, Bottom, Bottom right. The corners are named as in the request of 2026-12-12.

## The sub-pages
- The Tone page has the five rows Pattern, Angle, Density, Size and Shade, as they were on the main screen.
- The title bar of the Tone, Fade and Layer pages has "‹" (back to the main screen) and no "✕". Only the main screen has "✕", which closes the plugin.
- The Tone and Fade pages have no Cancel, no Fill and no Apply button. A change takes effect at once, as on the Supernote's own Settings pages, and the sample shows it. What is customary was an open question: pages of settings apply each change at once and have a back arrow; Apply and Cancel belong to pop-up dialogs. Cancel on the main screen still leaves without drawing.
- The Layer page shows no sample and no cost line, as before.

## Definition of Done
- [x] The main screen has the six rows above; the Tone row opens the Tone page with the five tone rows. (App.tsx; on the device only by the owner)
- [x] The Tone, Fade and Layer pages have a back arrow and no ✕, and no Cancel or Fill button. (App.tsx)
- [x] The main screen, the Tone page and the Fade page show the drawn sample; `sampleRegion` and `sampleBar` in `src/plan.ts` have tests. (plan.test.ts; boxes for eight settings rendered and looked at on the Mac)
- [x] The Tone and Fade rows show named values, made by `toneSummary` and `fadeSummary` in `src/plan.ts`, with tests for every shape of fade. (plan.test.ts, 53 tests)
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. (195 tests pass, both others exit 0)
- [x] The README, the screen part of [[FEAT-0001-Tone-Fill-First-Version]] and the steps of [[TST-0002-Tone-Fill-On-Device]] say where each setting now is. (all three edited in this change)
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; the owner is told the version. (0.1.3, versionCode 3; md5 2c768c2eabcfe655f4d31ab9120b3f2f on both sides)

## Outcome
Build 0.1.3 (versionCode 3) has a Tone page, six rows on the main screen, a drawn sample on the main screen, the Tone page and the Fade page, back arrows and no Fill or Cancel on the Tone, Fade and Layer pages, and named values on the Tone and Fade rows. `npm test` ran 4 suites and 195 tests with none failed (was 187). The package is in `MyStyle` on the Supernote and is not installed until the owner picks it.

Not verified: nothing of 0.1.3 has run on the Supernote. The screen has no automated test. It is not known whether the six rows fit without scrolling, whether the sample's thin slanted boxes draw cleanly on the e-ink screen, or whether the screen stays quick with up to 1,455 boxes.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 4 to 7 and 14: Pattern, Size and Density are set on the Tone page; a fill starts from the main screen only; the Fade row shows named values.

## Notes
- The sample cannot be tried on the Mac. Thin slanted lines are drawn as turned boxes, and whether they come out clean on the Supernote's screen is for the owner to judge on the device.
- How many boxes the sample draws, counted on the Mac: 68 with the settings the screen starts on, about 770 with fine dots, and 1,455 at the most (fine crossed lines at 100 % with a mirrored fade toward the middle). Whether the screen stays quick with that many is not known until the device run. If it is slow, `SAMPLE_WIDTH_PX` and `SAMPLE_HEIGHT_PX` in `src/plan.ts` make the sample smaller.
- The words on the Direction pad's arrows for screen readers changed from "Up left" to "Top left" and so on, so the pad and the Fade row say a direction the same way.
- While a fill runs, the Tone, Fade and Layer rows do not open their pages. Those pages no longer show the progress line.
- The screen has no automated test. The layout of the named values can only be judged on the Supernote.
- Risk scan, 2026-12-12: no new dependency, setting outside the screen, path or permission. None applies.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> 2 questions
> → Accept:
> 1. In what form do the two rows Tone and Fade give their settings on the main screen? → Decided: named values, and above all rows a small drawn sample of the tone with its fade. The Mac cannot show how the sample comes out, and thin slanted lines may look unclean on the Supernote, so a second build may be needed.
> 2. What stands at the foot of the Tone and Fade pages, now that Cancel and Fill are gone? → Decided: the cost line alone, such as "45 lines, about 7 seconds", since it changes with Density, Size and the fade. The arrow in the title bar goes back.
