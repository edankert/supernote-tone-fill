---
type: "[[task]]"
id: TASK-0016
title: "A Style row that sets several rows at once"
status: backlog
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
- [ ] `src/plan.ts` has the four styles as data, a function that applies a style to the settings, and a function that finds the matching style or none.
- [ ] Unit tests in `__tests__/plan.test.ts`: each style sets exactly its three rows and leaves Density, Size, Shade and the Fade as they were; Plain keeps the pattern; the match is found for each style and is none after one of its rows changes; the row's text within 85 characters; a test searches `src`, `App.tsx` and the README for the artist names in [[FEAT-0002-Line-Styles]] and finds none.
- [ ] Repeat tone fills with the settings a style set (a unit test on the remembered settings).
- [ ] The row's place is decided and explained in the Outcome; the screen it is on fits without scrolling, with its height in layout units.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] The README describes the row by what each style does. [[TST-0003-Line-Styles-On-Device]] steps 9 and 10 match what was built. FEAT-0001's screen tables show the row with a link to this task.
- [ ] A change note, written at close-out.
- [ ] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 9 and 10. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path, permission or device call, and no new cost. Negative result.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The screen of [[FEAT-0001-Tone-Fill-First-Version]] gains a row; the height limit is the one shared constraint.
