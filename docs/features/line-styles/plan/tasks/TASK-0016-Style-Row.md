---
type: "[[task]]"
id: TASK-0016
title: "A Style row that sets several rows at once"
status: doing
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
parent: "[[FEAT-0002-Line-Styles]]"
effort: "S"
due: ""
depends: ["[[TASK-0015-Layered-Pattern]]"]
blocks: ["[[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0003-Line-Styles-On-Device]]"]
---

# A Style row that sets several rows at once

A new row, "Style", offers four line styles: Plain, Clean lines, Etching and Loose pen. A tap on one sets Pattern, Hand and "Toward the light" at once. The row holds no setting of its own: it shows which style the current settings match, or none.

Edwin's words are in `source`; the approved answer is on [[FEAT-0002-Line-Styles]]. This task starts when [[TASK-0015-Layered-Pattern]] is done, because Etching uses the Layered pattern.

Files: `src/plan.ts`, `App.tsx`, `__tests__/plan.test.ts`, the README, [[TST-0003-Line-Styles-On-Device]], [[FEAT-0001-Tone-Fill-First-Version]] (its screen tables).

Constraints (from [[FEAT-0002-Line-Styles]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; the Supernote's straight-line feature is "Smart Straight Line". Artist names stay out of the code, its comments, the screen texts and the README. Nothing of build 0.1.8 has run on the Supernote, and polygons are unproven there ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end; nothing here makes lines swell or taper.

## The design

| Style | Pattern | Hand | Toward the light |
| --- | --- | --- | --- |
| Plain | unchanged | Even | Stops |
| Clean lines | Lines | Steady | Breaks up |
| Etching | Layered | Steady | Stops |
| Loose pen | Along | Loose | Breaks up |

- A style does not touch Density, Size, Shade or the Fade.
- **The row shows a match.** A style is shown as chosen when Pattern, Hand and "Toward the light" equal its values. Plain matches any pattern with Even and Stops. When no style matches, no button is shown as chosen.
- **Where the row goes.** At the top of the Tone page, or at the top of the main screen if it reads better there. The implementer decides, says why in the Outcome, and measures the screen's height in layout units: both screens must fit without scrolling.
- **"Repeat tone"** repeats Pattern, Hand and "Toward the light" like any other settings, since the style holds no state.
- **Names.** Artist names never appear in the code, its comments, the screen texts or the README. What each style is modelled on is in the table on [[FEAT-0002-Line-Styles]], and only there.

## Assumptions
- **The coordinator's assumption: Edwin did not object** to naming the styles by what they do. So the screen says "Clean lines", "Etching" and "Loose pen", and artist names stay in notes under `docs/`.
- **A style that matches the settings is shown as chosen.** A setting changed after a tap (say Hand back to Even) makes the match go away; no style is "kept".

## Definition of Done
- [x] `src/plan.ts` has the four styles as data, a function that applies a style to the settings, and a function that finds the matching style or none.
- [x] Unit tests in `__tests__/plan.test.ts`: each style sets exactly its three rows and leaves Density, Size, Shade and the Fade as they were; Plain keeps the pattern; the match is found for each style and is none after one of its rows changes; the row's text within 85 characters; a test searches `src`, `App.tsx` and the README for the artist names in [[FEAT-0002-Line-Styles]] and finds none.
- [x] Repeat tone fills with the settings a style set (a unit test on the remembered settings).
- [x] The row's place is decided and explained in the Outcome; the screen it is on fits without scrolling, with its height in layout units.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes the row by what each style does. [[TST-0003-Line-Styles-On-Device]] steps 9 and 10 match what was built. FEAT-0001's screen tables show the row with a link to this task.
- [x] A change note, written at close-out: [[CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each]].
- [x] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version. Build 0.1.9 (versionCode 9) was made with `npm run build:plugin` on 2026-12-13 and holds this task. The copy with `npm run install:device` failed ("adb: error: failed to get feature set: no devices/emulators found"), so 0.1.9 is not on the Supernote; Edwin is told the version, 0.1.9.

## Outcome
2026-12-13, implementer. The Tone page has a Style row at the top, under the Sample: Plain, Clean lines, Etching and Loose pen, four buttons side by side. Nothing has run on the Supernote yet.

- **In the code.** `STYLE_CHOICES` in `src/plan.ts` holds the four styles with the three rows each sets (Plain's pattern is `null`, so it keeps the pattern). `applyStyle(settings, style)` returns the settings with those three rows set and every other setting as it was. `styleOf(settings)` returns the style the settings match, or null. `App.tsx` shows the row with the same `choiceRow` as the other rows; `choiceGroup` now takes a null value, which shows no button as chosen. A tap changes Pattern, Hand and "Toward the light" through `change`, so they are remembered and Repeat tone uses them like any other change. The Tone row on the main screen shows nothing for Style, because Style holds no setting.
- **Row text** (84 characters): "One tap sets Pattern, Hand and Toward the light. Density, Size, Shade and Fade stay."
- **Why the Tone page.** The style sets rows of the Tone page, so a tap shows its effect at once: the rows change and so does the Sample above them. The main screen has less room: by the same sum of row heights it is about 1,170 layout units, and up to about 1,220 when the Tone row's values take two lines. A Style row there would bring it to 1,295 to 1,345 of 1,365, and a second line in the band under the title bar would push it over.
- **Tone page height.** Title bar 72 + Sample 124 + Style 124 + Pattern 146 (two rows of three) + six rows of 124 + cost line and footer 76 = about 1,286 layout units, against 1,365 on the screen. The Style row is 124 like a one-row choice row: its buttons are about 87 units wide inside, so "Clean lines" and "Loose pen" may each wrap to two lines inside their button (about 67 units high), which is still lower than the row's name and two lines of text. These are sums of the styles' sizes, not a measurement on the device; step 9 of [[TST-0003-Line-Styles-On-Device]] checks it.
- **Matching.** No two styles can match the same settings: Plain needs Even, the other three need Steady or Loose and differ in pattern. So after Etching, setting Hand back to Even shows Plain as chosen (Layered with Even and Stops is Plain). Setting Hand to Loose after Etching shows none.
- **Artist names.** A test reads the "Modelled on" column of the table on [[FEAT-0002-Line-Styles]], takes the capitalised words before the colon (skipping Plain's row), and finds none of them in `src`, `App.tsx`, `index.js` or the README. So the names are written only in that table, not in the test either.
- **`BENT_LINE_AS`.** The row only sets settings; it draws nothing of its own. With `'pieces'` the styles draw what their Pattern, Hand and "Toward the light" draw, which TASK-0014 and TASK-0015 already cover.
- **Tests.** Eight tests under "the Style row" in `__tests__/plan.test.ts`; three existing tests now count Style among the Tone page's rows.

Close-out, 2026-12-13: the status stays `doing`. The task links [[TST-0003-Line-Styles-On-Device]], an acceptance check that has not been run, and the verification gate does not allow `done` until it is settled on the Supernote.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 9 and 10, adjusted to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path, permission or device call, and no new cost. Negative result.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The screen of [[FEAT-0001-Tone-Fill-First-Version]] gains a row; the height limit is the one shared constraint.
