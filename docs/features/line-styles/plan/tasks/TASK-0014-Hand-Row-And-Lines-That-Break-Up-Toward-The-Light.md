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
- **A bowed stroke is a bent line.** It is drawn as the Along pattern draws bent lines: one polygon or straight pieces, by `BENT_LINE_AS` in `src/plan.ts`, with the fallback to pieces already in `src/supernote.ts`. The count and the time on the screen follow the elements really drawn (`drawnElements`). Dropped while building: a bow small enough to stay clear of the next line could not be seen, so Loose strokes of Lines and Crossed are straight. Only Along's strokes are bent lines. See the Outcome.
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
- [x] `src/tone.ts` makes Steady and Loose marks for Lines, Crossed, Dots and Along, and broken line ends for Breaks up. Even with Stops gives mark for mark what build 0.1.8 gives (a unit test compares them on several outlines, patterns and fades).
- [x] Unit tests in `__tests__/tone.test.ts`: the same area and settings give the same marks twice; no mark of Steady or Loose has a point outside the area; Loose gives more strokes than Steady on a long line; Breaks up gives dashes and dots near the light end of a fade and the same full lines as Stops where the tone is dark; Solid ignores Hand.
- [x] Unit tests in `__tests__/plan.test.ts`: the two rows and their choices, `toneRowApplies` for Hand (greyed with Solid) and for "Toward the light" (greyed without a fade, with Dots and with Solid), the named values, the texts within 85 characters.
- [x] Bowed strokes are drawn as polygons or as straight pieces by `BENT_LINE_AS`; a unit test runs `drawnElements` both ways and the count on the screen matches each.
- [x] The Tone page fits the screen without scrolling; its height in layout units is in the Outcome.
- [x] A picture made with the real code, `docs/images/hand-and-light.png`: the same shapes as `docs/images/outline-fades.png`, each with Even, Steady and Loose, and with a fade under Stops and under Breaks up. Looked at before reporting.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes the two rows. [[TST-0003-Line-Styles-On-Device]] steps 1 to 5 match what was built. FEAT-0001's Tone page table lists the two rows with a link to this task.
- [x] [[RISK-0001-A-Fill-May-Take-Too-Long]] says Loose draws more elements than Even, with the factor measured in the picture. [[RISK-0002-Device-Calls-Not-Yet-Run]] says bowed strokes are polygons too.
- [x] A change note, written at close-out: [[CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each]].
- [x] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version. Build 0.1.9 (versionCode 9) was made with `npm run build:plugin` on 2026-12-13 and holds this task. The copy with `npm run install:device` failed ("adb: error: failed to get feature set: no devices/emulators found"), so 0.1.9 is not on the Supernote; Edwin is told the version, 0.1.9.

## Outcome
Built 2026-12-13, not yet on the device. Even with Stops draws mark for mark what build 0.1.8 drew: a unit test compares fingerprints of six outlines, five patterns and six fades recorded from 0.1.8's code before the change.

The amounts chosen, all in `HAND_AMOUNTS` and the constants beside it in `src/tone.ts`:

| | Steady | Loose |
| --- | --- | --- |
| A line moves off its place by up to | 0.25 of the gap between lines (1.7 px, 0.19 mm at Medium 30 %) | 0.35 of the gap |
| A line turns by up to | 2°, and by no more than moves each end 0.4 of the gap | 3.5°, at most 0.6 of the gap at each end |
| Each end stops short by up to | 6 px | 12 px |
| Strokes | none: one straight mark per run | straight, 50 to 120 px long, 2 px overlap to 3 px gap between them, each moved up to 1.2 px sideways |
| A dot moves by up to | 0.15 of the dot pitch | 0.25 of the pitch |
| A dot's size varies by up to | 20 % | 30 % |

The first amounts (Steady 0.12 of the gap, 1°, 3 px) could not be seen at full size. On the coordinator's word (2026-12-13) Steady was roughly doubled and Loose raised to stay clearly looser.

- The seed is a hash of the area's rounded bounds and its number of filled cells (`handSeed`), fed to a small generator (`seededRandom`).
- **No bow.** Loose strokes of Lines and Crossed are straight. A bow of up to 4 px over a 120 px stroke was tried and could not be seen even at three times the device size; a bow large enough to see would touch the next line, which is 6.7 px away. A bow nobody sees only costs elements, so it was dropped, on the coordinator's word. Only Along's Loose strokes are bent lines, because Along's lines are bent already. The `drawnElements` test runs them both ways.
- Breaks up: the last quarter of the tone range before a line's cut-off (`BREAK_ZONE`), and at most half of it, so the lightest end keeps bare paper. The dashes start at `3 × width + 6` px and shrink; past 60 % of the way (`DOTS_FROM`) they are dots of 1 px. The gap before each mark grows from `width + 1` to `4 × width + 1`.
- Every mark is checked against the area after it is moved or turned. A Loose stroke whose side step would leave the area is drawn on the line; a straight end that would leave it is moved in.
- Tone page height: title bar 72 + Sample 124 + Pattern 146 (its five choices wrap to two rows) + six rows of 124 + cost line and footer 76 = about 1,162 layout units, against 1,365 on the screen. If every row text wrapped to three lines it would be about 1,348, still inside.
- Elements, measured on the picture's shapes (also on [[RISK-0001-A-Fill-May-Take-Too-Long]]): Steady draws as many as Even; Loose Lines 1.0 to 2.9 times Even, the same as polygons and as pieces; Loose Along 5.5 to 12 times Even's polygons, 1.1 to 1.9 times as pieces; Breaks up 1.7 to 4.7 times Stops.
- The picture `docs/images/hand-and-light.png`: Even, Steady and Loose can be told apart at a glance. Steady's gaps vary, its lines are not quite parallel and some stop short of the wall; now and then two lines nearly touch. Loose is broken into strokes, with wider gaps and lines that sometimes touch or cross. Along Loose shows its gaps; the bent pipe has a small curl at its innermost corner. Breaks up shows dashes, then dots toward the light.
- The fade columns of the picture use Lines at 135°. At 45°, lines lit from the top left run along the lines of equal tone, so each line is all dark or all light, and Breaks up turns whole light lines into dashes and dots instead of breaking up their ends. That follows from the design; the README says so.
- `toneRowApplies` gained a third argument, the fade shape, because "Toward the light" depends on it. `toneOptionsOf(settings)` is new: the screen and the sample both use it, so they hand the same options to the tone maths.
- `src/supernote.ts` needed no change: it draws bent lines as polygons or pieces already.

Close-out, 2026-12-13: the status stays `doing`. The task links [[TST-0003-Line-Styles-On-Device]], an acceptance check that has not been run, and the verification gate does not allow `done` until it is settled on the Supernote.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 1 to 5. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path or permission. Loose draws more elements (a runtime increase), on [[RISK-0001-A-Fill-May-Take-Too-Long]]; bowed strokes are more unproven polygons, on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The Tone page of [[FEAT-0001-Tone-Fill-First-Version]] changes; its table is updated. Replace already handles tagged polygons, so it needs no change.
