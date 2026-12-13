---
type: "[[task]]"
id: TASK-0015
title: "A sixth pattern, Layered: crossed hatching built in layers"
status: doing
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13, after the answer summarised under Goal: \"Go for it, make it so.\""]
parent: "[[FEAT-0002-Line-Styles]]"
effort: "M"
due: ""
depends: ["[[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]"]
blocks: ["[[TASK-0016-Style-Row]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0003-Line-Styles-On-Device]]"]
---

# A sixth pattern, Layered: crossed hatching built in layers

The Pattern row gets a sixth choice, "Layered". It is crossed hatching built up in layers: the lightest tone has one set of lines at the chosen angle, and darker tone adds a second set that crosses it, then a third and a fourth at other angles. Tone gets lighter by losing whole directions of lines, not by thinning each set.

Edwin's words are in `source`; the approved answer is on [[FEAT-0002-Line-Styles]]. This task starts when [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]] is done, because both change the same files and Layered uses its Hand and "Toward the light".

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts` (only if needed), the tests, the README, [[TST-0003-Line-Styles-On-Device]], [[FEAT-0001-Tone-Fill-First-Version]] (its Pattern list).

Constraints (from [[FEAT-0002-Line-Styles]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; the Supernote's straight-line feature is "Smart Straight Line". Artist names stay out of the code, its comments, the screen texts and the README. Nothing of build 0.1.8 has run on the Supernote, and polygons are unproven there ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end; nothing here makes lines swell or taper.

## The design
- **Layers.** Up to four sets of straight lines. Set 1 is at the chosen angle. Set 2 crosses it. Sets 3 and 4 lie at other angles. The implementer chooses the angles (for example the chosen angle, +90°, +45°, −45°) and shows them in the picture.
- **With a fade.** The number of sets at a place follows the tone there. Each set has a threshold: where the tone is darker than it, that set is drawn. A set ends where the tone drops below its threshold, with the rule Lines use today for a line that ends ("Toward the light" decides whether it stops or breaks up). The implementer chooses the thresholds and shows them in the picture.
- **Without a fade.** Density decides how many sets there are everywhere, by the same thresholds.
- **Spacing within a set.** Each set keeps its own spacing from Size and Density, as the implementer decides; the picture shows the result at 30 %, 60 % and 90 %.
- **Hand and "Toward the light" apply** to every set, as to Lines.
- **Old tone: Replace** needs no new rule: the sets are tagged straight lines (or tagged polygons, for Loose).

### On the screen
- Pattern has six choices: Lines, Crossed, Dots, Solid, Along, Layered, in two rows of three (the rule from [[TASK-0012-Fades-That-Follow-The-Outline]]).
- `toneRowApplies` for Layered: every row applies, as for Crossed.
- The sample draws Layered on its rectangle.
- The Pattern text names Layered within 85 characters.

## Definition of Done
- [x] `src/tone.ts` makes the Layered marks with and without a fade; the angles and thresholds are named constants.
- [x] Unit tests in `__tests__/tone.test.ts`: with no fade, a low density gives one direction of lines and a high density four; with a Straight fade, the dark end has more directions than the light end, and each set's line spacing is the same at both ends; Hand and "Toward the light" change Layered as they change Lines; no mark leaves the area.
- [x] Unit tests in `__tests__/plan.test.ts`: six pattern choices, `toneRowApplies` for Layered, the Pattern text within 85 characters.
- [x] A picture made with the real code, `docs/images/layered.png`: Layered at 30 %, 60 % and 90 % with no fade, and with a Straight fade and an Outline fade, with the angles and thresholds written beside it. Looked at before reporting.
- [x] Works with `BENT_LINE_AS` set to `'pieces'` (a unit test with Hand Loose).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes the pattern. [[TST-0003-Line-Styles-On-Device]] steps 6 to 8 match what was built. FEAT-0001's Pattern list names Layered with a link to this task.
- [x] [[RISK-0001-A-Fill-May-Take-Too-Long]] gives the number of marks of Layered at 90 % against Crossed at 90 % on the same area.
- [x] A change note, written at close-out: [[CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each]].
- [x] A build made with `npm run build:plugin` at close-out and copied with `npm run install:device`; Edwin is told the version. Build 0.1.9 (versionCode 9) was made with `npm run build:plugin` on 2026-12-13 and holds this task. The copy with `npm run install:device` failed ("adb: error: failed to get feature set: no devices/emulators found"), so 0.1.9 is not on the Supernote; Edwin is told the version, 0.1.9.

## Outcome
2026-12-13, implementer. Pattern has a sixth choice, Layered, and the six choices sit in two rows of three as before, so the Tone page is no taller. Nothing has run on the Supernote yet.

- **Angles** (`LAYER_TURNS` in `src/tone.ts`): set 1 at the chosen angle, set 2 at +90°, set 3 at +45°, set 4 at −45° (written +135°, the same line).
- **Thresholds** (`LAYER_FROM`): a set is drawn where the tone asks for at least 5 %, 40 %, 65 % and 85 % ink. Without a fade, 10 to 30 % gives one set, 40 to 60 % two, 70 and 80 % three, 90 and 100 % four. Set 1 starts at 5 %, not 10 %, so that a fade from 10 % still draws half its length.
- **Spacing within a set**: the sets the darkest tone gets cover the darkest density together, so with n sets each covers 1 − (1 − darkest)^(1/n) of the area. That gives one distance between the lines of a set, the same everywhere in the fill. At Medium 90 % the lines of each set are 4.6 px apart; at 30 % 6.7 px, as for Lines.
- **With a fade** each set ends where the tone falls under its threshold, through the code Lines uses for a line that ends: `walkLines` for Even and Stops, `walkStyledLines` for Hand and Breaks up.
- **Ragged borders with Steady and Loose** (asked for by the coordinator after the first picture): each line of a set gets a threshold of its own, the set's threshold moved at random by up to `layerEnd` of ink either way, never under half the threshold. `layerEnd` sits in `HAND_AMOUNTS`: 0.06 for Steady and 0.1 for Loose. On a Straight fade over 300 px at 90 %, 0.06 of ink is about 20 px, so the ends of one set spread over about 40 px, while the zones between thresholds are 70 to 115 px wide. The random numbers come from the same seed as the rest of Hand, so the same outline gives the same marks. With Even every line of a set still ends at the same tone, and the fill of build 0.1.8 is unchanged. A unit test checks both.
- **On the screen**: `toneRowApplies` needed no change: every row applies to Layered, "Toward the light" only with a fade. The Pattern text is "Lines, Crossed, Dots, Solid, Along the walls, or Layered: darker adds line angles." (82 characters). `App.tsx` needed no change: the sample and the fill take the pattern from `toneOptionsOf`.
- **The picture** is `docs/images/layered.png`. Its third row shows Etching as the Style row sets it (Layered, Hand Steady, Stops) on a square with a Straight fade, on the ball lit from the top left and on the bent pipe with an Outline fade: the sets end along ragged borders and overlap a little, and the one, two, three and four directions still read as zones. At the same ink, Steady's shifted lines bunch in pairs and leave larger white gaps than Even, so Etching looks a little lighter and more open than Even at a glance. Two more things to look at on the device: with an Outline fade the edges between the zones of a ball are eight-sided, not round, because they follow the Outline fade's own measure of the ball's width; and with Hand Loose at 90 % the lines of a set are 4.6 px apart, so Loose's shift of up to 0.35 of that gap lets neighbours nearly touch, and the dark part reads as a tangle.
- **Marks**: on [[RISK-0001-A-Fill-May-Take-Too-Long]], Layered at 90 % draws 1.1 to 1.3 times as many marks as Crossed at 90 % on the same five shapes.

Close-out, 2026-12-13: the status stays `doing`. The task links [[TST-0003-Line-Styles-On-Device]], an acceptance check that has not been run, and the verification gate does not allow `done` until it is settled on the Supernote.

## Device steps
[[TST-0003-Line-Styles-On-Device]], steps 6 to 8. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path, permission or device call. More marks at high density than Crossed (a runtime increase), on [[RISK-0001-A-Fill-May-Take-Too-Long]].
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. The Pattern row of [[FEAT-0001-Tone-Fill-First-Version]] grows to six choices; it already lays them out in rows of three.
