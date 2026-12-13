---
type: "[[change]]"
id: CHG-20261213-Line-Styles-Hand-Style-Layered-And-Each
title: "The Tone page gets a Style row, a Hand row, a Toward the light row, a Layered pattern and Each for inner shapes"
status: merged
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-12: \"Looking at this, it looks like it might be possible to become even more expressive and try to potentially fill in a whole drawing using a certain line style (moebius, rembrandt, kley, etc ...), what do you think would this be possible?\"", "Edwin, 2026-12-13: \"Go for it, make it so.\""]
commit: "c8b0fad8305446b22d5be82f53cb48e97690eed1"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0002-Line-Styles]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]", "[[TASK-0015-Layered-Pattern]]", "[[TASK-0016-Style-Row]]", "[[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]", "[[CHG-20261212-Lines-That-Run-Along-The-Walls]]", "[[TST-0003-Line-Styles-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# The Tone page gets a Style row, a Hand row, a Toward the light row, a Layered pattern and Each for inner shapes

## Summary
The Tone page now has four things it did not have: a Style row, a Hand row, a "Toward the light" row and a sixth pattern, Layered. The Inner shapes row has a third choice, Each. Build 0.1.9 (versionCode 9) holds all of it, made on 2026-12-13 with `npm run build:plugin`. The commit field names the last of the five code commits (a75080b, a8535f8, 995a255, f0c9992 and c8b0fad). Nothing here has run on the Supernote.

- **Style row** ([[TASK-0016-Style-Row]]). Four buttons at the top of the Tone page, under the Sample: Plain, Clean lines, Etching and Loose pen. One tap sets three rows at once, and Density, Size, Shade and the fade stay as they were. Plain sets Hand to Even and "Toward the light" to Stops and keeps the pattern. Clean lines sets Lines, Steady, Breaks up. Etching sets Layered, Steady, Stops. Loose pen sets Along, Loose, Breaks up. The row shows the style the three rows match, or none after you change one of them by hand. "Repeat tone" repeats what a style set. The main screen has no Style row.
- **Hand row** ([[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]). Even is the default and draws exactly what build 0.1.8 draws. Steady moves each line a little off its place and angle and stops it a little short of the wall; dots shift and vary in size. Loose does more of that, and draws a long line as several straight strokes with small gaps or overlaps. The row is greyed with Solid. The unevenness is seeded from the area, so the Sample, the count on the screen and the fill agree, and a second fill of the same area gives the same marks.
- **Toward the light row** (the same task). Stops cuts a line where a fade makes the tone too light for it, as before. Breaks up turns the end of the line into dashes and then dots. The row is greyed with Dots, with Solid, and with no fade.
- **Layered pattern** ([[TASK-0015-Layered-Pattern]]). The Pattern row has a sixth choice. Darker tone adds sets of parallel lines at other angles: one set at the chosen angle, then +90°, then +45°, then −45°. With no fade, 10 to 30 % gives one set, 40 to 60 % two, 70 and 80 % three, 90 and 100 % four. With a fade each set ends where the tone falls under its threshold. With Steady or Loose the ends of one set are ragged, so the zones do not end on a hard border.
- **Inner shapes: Each** ([[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]). Fill and Skip behave as before. Each finds every enclosed area inside the outline and shades it as its own form: the fade, the light middle line, Lit's dark walls and Along's lines are worked out for each area by itself. A line between two areas is a wall for both.

Pictures made with the real code: `docs/images/hand-and-light.png`, `docs/images/layered.png` and `docs/images/each-area.png`.

## Impact
- The Tone page of the Tone fill screen: three new rows (Style, Hand, Toward the light), a sixth Pattern choice and a third Inner shapes choice. The plugin has no `SUR-*` surface notes.
- The cost line and the count on the screen follow the elements really drawn; Loose and Breaks up draw more elements than Even and Stops, and a drawing of many areas can pass the limit of 3000 marks, which the screen then refuses.
- No new device call. Bent strokes of Along still use polygons, with the fallback to straight pieces by `BENT_LINE_AS` in `src/plan.ts`.
- Risk scan: no new dependency, setting, path or permission. The runtime increase is on [[RISK-0001-A-Fill-May-Take-Too-Long]]; polygons stay unproven on [[RISK-0002-Device-Calls-Not-Yet-Run]].

## Known limits
- **Hand.** Loose strokes of Lines, Crossed and Layered are straight. A bow was tried and dropped: one small enough to stay clear of the next line could not be seen, and a visible one touched the neighbour. Only Along draws bent lines. At 45° with a Lit fade from the top left, the lines run along the lines of equal tone, so each line is all dark or all light, and Breaks up turns whole light lines into dashes and dots instead of breaking up their ends.
- **Layered.** At the same ink, Steady's shifted lines bunch in pairs, so Etching looks a little lighter and more open than Even. With Hand Loose at 90 % the lines of a set are 4.6 px apart and Loose can shift one by up to 0.35 of that, so neighbours nearly touch and the dark part can read as a tangle. With an Outline fade the zones of a ball look eight-sided; see [[CHG-20261213-Outline-Fade-Spots-Beside-Slanted-Walls]].
- **Style.** The row's place on the Tone page is by sum of sizes: about 1,286 of 1,365 layout units. "Clean lines" and "Loose pen" may wrap to two lines inside their buttons. This is not measured on the device.
- **Each.** The tone reaches one cell under the line between two areas, but not under a loose line inside one area (a fold): there it stops at the edge of the line, and a sliver of paper up to about 3 px wide can show beside the fold. With Lit, the side of a fold that faces away from the light gets the dark wall tone and the other side the light one, so a fold looks like a wall. Some large dots next to a shared wall sit half over the line, as with Fill. Along's innermost loops in small areas can be small rectangles with uneven gaps. The plugin does not decide which areas are in shadow. A drawing of many areas draws more marks with Each than with Fill (a 600 × 600 px square cut into nine draws 3285 fine dots at 60 % and is refused above 3000).
- The limit of 3000 marks is unchanged; changing it is Edwin's decision.

## Verification
- After all five tasks (TASK-0014 to TASK-0018): `npm test` 4 suites, 343 tests, 0 failed; `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0, no output. The count after TASK-0014 was 303, after TASK-0015 317 and then 326, after TASK-0016 325 (before the second TASK-0015 commit), after TASK-0017 339. Recorded on [[TST-0001-Unit-Tests]].
- Even with Stops draws mark for mark what build 0.1.8 drew: a unit test compares fingerprints recorded from 0.1.8's code.
- Time, on the Mac, under Jest: a 600 × 600 px square with ten circles inside takes 81 ms to find its areas with Each against 69 ms with Fill, and 9 ms for the two measures of all eleven parts.
- The four pictures above were made with the real code and looked at.
- Build 0.1.9 was made. `npm run install:device` failed: "adb: error: failed to get feature set: no devices/emulators found". So 0.1.9 is not on the Supernote. Build 0.1.8 is the one copied to `MyStyle` there (md5 52c9c1596f7db1fb8565c93f2258adbd); whether it was installed or tried is not known.

## Not proven
Nothing of builds 0.1.8 or 0.1.9 has run on the Supernote. Open on the device: whether polygons draw cleanly and how fast (Along, and Along with Hand Loose, which draws 5.5 to 12 times as many polygons as Even); whether the Tone page fits without scrolling; whether Hand Steady is visible at the real pen size; and the whole of Each on a real drawing. The checks are [[TST-0002-Tone-Fill-On-Device]] steps 29 to 34 and [[TST-0003-Line-Styles-On-Device]], both still draft. Set aside: lines that swell and taper (a geometry line has one width), a smoother Lit fade (thought of, not built).
