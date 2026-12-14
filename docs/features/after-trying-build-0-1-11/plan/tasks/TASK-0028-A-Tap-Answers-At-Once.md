---
type: "[[task]]"
id: TASK-0028
title: "A tap answers at once: the slow work runs after the screen shows the tap, and every step is timed in the device log"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, on Edge tone: \"it takes significant amounts of time changing an option. (probably because it needs to redraw the sample?)\"", "Edwin, 2026-12-14, on Tone fill: \"quite slow\"", "Edwin, 2026-12-14, on Edge tone: \"I don't think the shadow options are saved between opening of the page\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "L"
due: ""
depends: ["[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]"]
blocks: ["[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# A tap answers at once: the slow work runs after the screen shows the tap, and every step is timed in the device log

A tapped choice shows as chosen at once. The tone maths runs after the screen has shown it, and taps made meanwhile are worked out together. The Tone, Fade and Shadow pages work out only their sample; the whole fill's marks are worked out on the main screen. Every step writes a timing line to the device log, so the next device run shows where the time goes and whether the Supernote loads the plugin's code again between openings. The fill time estimate takes the figures measured on 2026-12-14.

Edwin's words are in `source`. Today every tap runs, in the same render, the `useMemo` blocks of `App.tsx` that find the area or band and make all of its marks, on every page, before the tapped button can turn black. The screen's own timing lines were not in the device log of 2026-12-14, so which step is slowest on the device is not known. This task starts when [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]] is done.

Files: `App.tsx`, `src/plan.ts`, `__tests__/plan.test.ts`, `index.js`, `src/supernote.ts` (only for `logLine`), `src/tone.ts` and `__tests__/tone.test.ts` only for step 7, [[RISK-0001-A-Fill-May-Take-Too-Long]] (the estimate), [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] (new steps).

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies it with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
- `App.tsx` keeps the choices in `settings` and `edge` state. `change` and `changeEdge` set them and remember them.
- `inside`, `edgeRead`, `marks`, `elementCount` and `sampleMarks` are `useMemo` blocks that run whenever a choice they read changes, whatever page is shown. `timedSync` writes "TFTIME screen: <step> <ms> ms" for `findInside`, `findEdgeBand`, `toneLines`, `edgeLines` and the samples.
- `cost` (the line above Fill) comes from `costLine` or `edgeCostLine`; `subPageFooter` shows it on the sub-pages through `subPageCost`.
- `src/supernote.ts` has `LOG_PREFIX` ('TFTIME'), `logLine` and `timed` for the device calls.
- `src/plan.ts`: `MAKE_SECONDS_PER_MARK` 0.004, `DRAW_SECONDS_PER_MARK` 0.062, `FILL_FIXED_SECONDS` 3, from the fills of 2026-12-12; `fillSeconds`, `costLine` and `drawShareAfter` use them.
- `findEdgeBand` in `src/tone.ts` finds the band's cells and their share in one pass. With Soft and Core on, the band reaches 1.25 × the Width (`CORE_SOFT_END`), so Core changes which cells are in the band.

## The behaviour
1. **A tap shows at once.** A tap on any choice, on any page, changes the settings state and the screen shows the choice as chosen in that render. No tone maths runs in that render.
2. **The maths runs after the screen has shown the tap.** It is started from a timer or `InteractionManager.runAfterInteractions` after the render, not from `useMemo`. While it runs, the JavaScript thread is busy, so further taps wait; when it ends, the waiting taps are applied together and the maths runs once more for the settings they leave, not once per tap. A result made for settings that have since changed is thrown away, never shown.
3. **Each page works out only what it shows.** On the Tone, Fade and Shadow pages only the sample is worked out. On the main screen the area or band and all of its marks are worked out (Fill's marks, the cost line and the count), after the main screen shows: on opening, on coming back from a sub-page, and after a tap on Close gaps or Inner shapes. Old tone and Layer do not change the marks, so a tap on them works out nothing. Work whose settings have not changed since it was last done is not done again.
4. **While the marks are being worked out**, the line above Fill reads "Working out the tone…" (21 characters) and Fill is off. When they are done the cost line shows as today (planner's assumption: "Fill waits for it" read as Fill being off until then).
5. **The sub-pages' footer** shows the cost line when the marks were worked out for the current settings. After a change on a sub-page it reads "The size of this fill is worked out when you go back to the main screen." (72 characters) (planner's assumption: the brief keeps the marks off the sub-pages, and the cost line needs them).
6. **The logic sits in `src/plan.ts`** where it can be unit-tested; `App.tsx` has no automated test. At least: which work each page does (step 3); for each piece of work, the settings it depends on, so an unchanged piece is skipped (Old tone and Layer change nothing; the Tone page's rows do not change the area or band); the footer and cost line text for "being worked out", "worked out" and "changed since" (steps 4 and 5); and the rule that a result for older settings is thrown away (step 2). How the timer is driven may be a small helper with the timer passed in, so a test can drive it.
7. **Boundary and Core without finding the band again, if the code allows it.** If `findEdgeBand` can be split into finding the cells and their distances once for the light, Shadow, Width, Close gaps and shade (at the widest reach, 1.25 × the Width), and a cheap step that gives the band and its share for Boundary and Core, do it. The marks must stay the same, mark for mark: a test in `__tests__/tone.test.ts` compares the split with `findEdgeBand` on several outlines for each Boundary and Core. If the split is not safe, leave `findEdgeBand` whole and say why in the Outcome.
8. **Timing lines in the device log**, each starting with `TFTIME`, as `timedSync` and `logLine` write them:
    - "TFTIME load: plugin code loaded, id <id>" once when the plugin's code loads, from `index.js`. The id is the load time in milliseconds, so two loads are told apart.
    - "TFTIME open: <Tone fill or Edge tone>, code id <id>, loaded <n> s ago, settings <every setting of both screens, short>" at each opening. If the id changes between two openings, the Supernote loaded the code again, which would explain Edwin's "I don't think the shadow options are saved between opening of the page".
    - "TFTIME screen: <step> <ms> ms" for every piece of work of steps 3 and 7 (area, band, band's share, marks, element count, sample), as today.
    - "TFTIME screen: tap to result <ms> ms, <n> taps" from a tap to its worked-out result being shown, with the number of taps taken together.
9. **The fill time estimate follows the device.** `MAKE_SECONDS_PER_MARK` becomes 0.0057 and `DRAW_SECONDS_PER_MARK` 0.0727, from the fill of 2026-12-14 (316 straight lines: made in 1,791 ms, inserted in 22,978 ms). `FILL_FIXED_SECONDS` becomes 11: reading the page took 7.3 s, removing the old marks 2.9 s and reloading 1.0 s (planner's assumption; the brief named only the two per-mark figures, but without this the estimate for that fill would still be 8 s short). The comment above them says this is one fill on a page of 5,931 elements, that the 2026-12-12 fills on smaller pages took 2.9 s for the fixed part and 62 to 64 ms a mark, and that reading and removing grow with what is on the page.

## Definition of Done
- [ ] Unit tests in `__tests__/plan.test.ts`, in a describe block named for this task, for every rule of step 6, and for the two new texts within `ROW_DESCRIPTION_MAX`.
- [ ] Unit tests for the new estimate: `fillSeconds` for 316 marks is 11 + 316 × 0.0784 s, about 35.8 s, within 1 s of the measured 36.2 s. Existing `costLine` and `drawShareAfter` tests that depend on the old figures are rewritten, each named in the Outcome.
- [ ] Step 7 is done with the comparison test, or the Outcome says why not.
- [ ] `App.tsx` does steps 1 to 5 and writes the lines of step 8; `index.js` writes the load line.
- [ ] Mac timings in the Outcome, from a script outside the repo: for a large outline (about a third of the page, and a whole page of 1,404 × 1,872 px), the time of each piece of work before and after this task, and of a sample.
- [ ] [[RISK-0001-A-Fill-May-Take-Too-Long]] names the new figures under "Measured" and says they rest on one fill.
- [ ] [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] each get a step: on a drawing a third of the page wide, tap through the choices of each page; each choice turns black at once; the main screen shows "Working out the tone…" and then the cost line. Then close the screen, open it again, and read `adb logcat -d -s ReactNativeJS | grep TFTIME`: a load line, an open line per opening, and screen lines with their times. The Expect says what the lines must contain and that the times are written into the Evidence.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [ ] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
