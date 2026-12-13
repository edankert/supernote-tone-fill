---
type: "[[task]]"
id: TASK-0014
title: "A Hand row, and lines that break up toward the light"
status: doing
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
parent: "[[FEAT-0002-Line-Styles]]"
effort: "L"
due: ""
depends: []
blocks: ["[[TASK-0015-Layered-Pattern]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0003-Line-Styles-On-Device]]"]
---

# A Hand row, and lines that break up toward the light

The Tone page gets two new rows. "Hand" makes the lines and dots slightly uneven, as if drawn by hand: Even (today's exact lines, the default), Steady and Loose. "Toward the light" decides how a line ends where a fade makes the tone too light for it: Stops (as today) or Breaks up (the line turns into dashes, then dots, before it ends).

Edwin's words are in `source`; the approved answer is on [[FEAT-0002-Line-Styles]]. This is the first of its four tasks.

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts`, `__tests__/tone.test.ts`, `__tests__/plan.test.ts`, the README, [[TST-0003-Line-Styles-On-Device]], [[FEAT-0001-Tone-Fill-First-Version]] (its Tone page table).

Constraints (from [[FEAT-0002-Line-Styles]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; the Supernote's straight-line feature is "Smart Straight Line". Artist names stay out of the code, its comments, the screen texts and the README. Nothing of build 0.1.8 has run on the Supernote, and polygons are unproven there ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end; nothing here makes lines swell or taper.

## The design

### Hand
| Choice | Lines (and Crossed, Along) | Dots |
| --- | --- | --- |
| Even | Today's exact marks. The default. | Today's exact dots. |
| Steady | Each line sits a little off its place (spacing), a little off its angle, and stops a little short of the wall at random. | Each dot shifts a little off its grid and varies a little in size. |
| Loose | More of the same. A long line is drawn as several strokes with small gaps or overlaps, as if the pen was lifted, and each stroke bows slightly. | More of the same. |

- Solid ignores Hand. The row is greyed with Solid, by `toneRowApplies`.
- **No stroke leaves the area.** Every stroke is cut to the area after it is moved, turned or bowed, so nothing overshoots the outline and "Old tone: Replace" still finds it.
- **The unevenness is seeded.** A small random-number generator with a seed (a start value that fixes the sequence) gives the same numbers every time. The seed is taken from the area. So the sample, the count on the screen and the fill agree, a second fill of the same area gives the same marks, and the tests are stable.
- **A bowed stroke is a bent line.** It is drawn as the Along pattern draws bent lines: one polygon or straight pieces, by `BENT_LINE_AS` in `src/plan.ts`, with the fallback to pieces already in `src/supernote.ts`. The count and the time on the screen follow the elements really drawn (`drawnElements`).
- The amounts (how far off, how short, how long a stroke, how much it bows) are the implementer's to choose. They are shown in the picture and listed in the Outcome; Edwin tunes them on the device.

### Toward the light
- Two choices: Stops (today) and Breaks up.
- Stops: a line is cut where the tone gets too light for it, as today.
- Breaks up: before the line ends, it becomes dashes, then dots. The dashes get shorter and further apart toward the light. Every dash and dot is a short straight mark, so this needs no polygons.
- The row applies to Lines, Crossed and Along (and Layered, [[TASK-0015-Layered-Pattern]]) when a fade is on. It is greyed for Dots and Solid, and when the fade is None.

### On the screen
- The Tone page's rows, top to bottom: Pattern, Angle, Density, Size, Hand, Toward the light, Shade. The texts of the new rows stay within `ROW_DESCRIPTION_MAX` (85 characters).
- The sample uses the same seed rule and so shows the unevenness the fill will draw.
- The Tone row on the main screen and the Repeat tone page show Hand and "Toward the light" as named values only when they are not at their defaults (assumption below).
- The Tone page must still fit the screen without scrolling. Measure its height in layout units, as [[TASK-0006-Tone-Page-And-Named-Values]] did, and give the number in the Outcome.

## Assumptions
- **The seed.** It comes from the area's bounds and the number of filled cells. An outline redrawn or moved gives other marks; the same lasso of the same outline gives the same marks.
- **Hand on Along.** Steady moves each of Along's lines a little toward or away from the wall, and lets an open line stop a little short of its end. Loose also splits each line into strokes with small gaps or overlaps. Along's lines are bent already, so Loose adds no bow to them.
- **Breaks up only changes lines that end inside the area because of the fade.** Where a fade makes lines lie further apart instead (lines across a Straight or Mirrored fade), there is no line end to break up, so Breaks up changes nothing there. The row stays tappable; the README says this.
- **Named values on the main screen only when not default**, so the Tone row's line stays one line long.

## Definition of Done
- [ ] `src/tone.ts` makes Steady and Loose marks for Lines, Crossed, Dots and Along, and broken line ends for Breaks up. Even with Stops gives mark for mark what build 0.1.8 gives (a unit test compares them on several outlines, patterns and fades).
- [ ] Unit tests in `__tests__/tone.test.ts`: the same area and settings give the same marks twice; no mark of Steady or Loose has a point outside the area; Loose gives more strokes than Steady on a long line; Breaks up gives dashes and dots near the light end of a fade and the same full lines as Stops where the tone is dark; Solid ignores Hand.
- [ ] Unit tests in `__tests__/plan.test.ts`: the two rows and their choices, `toneRowApplies` for Hand (greyed with Solid) and for "Toward the light" (greyed without a fade, with Dots and with Solid), the named values, the texts within 85 characters.
- [ ] Bowed strokes are drawn as polygons or as straight pieces by `BENT_LINE_AS`; a unit test runs `drawnElements` both ways and the count on the screen matches each.
- [ ] The Tone page fits the screen without scrolling; its height in layout units is in the Outcome.
- [ ] A picture made with the real code, `docs/images/hand-and-light.png`: the same shapes as `docs/images/outline-fades.png`, each with Even, Steady and Loose, and with a fade under Stops and under Breaks up. Looked at before reporting.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] The README describes the two rows. [[TST-0003-Line-Styles-On-Device]] steps 1 to 5 match what was built. FEAT-0001's Tone page table lists the two rows with a link to this task.
- [ ] [[RISK-0001-A-Fill-May-Take-Too-Long]] says Loose draws more elements than Even, with the factor measured in the picture. [[RISK-0002-Device-Calls-Not-Yet-Run]] says bowed strokes are polygons too.
- [ ] A change note, written at close-out.
- [ ] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 1 to 5. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path or permission. Loose draws more elements (a runtime increase), on [[RISK-0001-A-Fill-May-Take-Too-Long]]; bowed strokes are more unproven polygons, on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The Tone page of [[FEAT-0001-Tone-Fill-First-Version]] changes; its table is updated. Replace already handles tagged polygons, so it needs no change.
