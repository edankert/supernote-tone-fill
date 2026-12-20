---
type: "[[task]]"
id: TASK-0069
title: "The screen draws the real sample, and a drag moves it"
status: doing
phase:
owner: unassigned
created: 2026-12-20
updated: 2026-12-20
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "M"
due: ""
depends: ["[[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]"]
blocks: ["[[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]"]
related: ["[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# The screen draws the real sample, and a drag moves it

The Sample row in `App.tsx` shows the user's own drawing, cut to the window by the functions of [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]], in place of the made-up scene. A drag on the sample moves the window; a double tap puts it back. `App.tsx` only wires these: every decision about where the window goes and what is in it is made in `src/plan.ts`.

Constraints: other plugins are named only in notes under `docs/`: never in the code, its comments, the README or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No new package. Only the main session builds, with `npm run build:plugin`.

## What the code does today (checked 2026-12-20)
- `sampleRow` (`App.tsx` about line 899) is a `SettingRow` with `SAMPLE_NAME` and `SAMPLE_DESCRIPTION` and a `ToneSample`. It is shown on the main screen and on the Tone, Shading and Shadow pages (about lines 959, 997, 1036 and 1108).
- `ToneSample` (about line 276) is a `React.memo` component. It draws each mark as one absolutely positioned `View` (`markStyle`, about line 253, with `styles.sampleMark`), then the outlines (rings, frames, and pieces in `SAMPLE_INK`) and the sun. `styles.sample` (about line 1242) has `overflow: 'hidden'` and is `SAMPLE_BOX` times `PAGE_PX` plus the frame.
- `sampleShown` (about line 648) is `latestWork(work.current, 'sample', kind, opening)`, or `TONE_SAMPLE_EMPTY` / `EDGE_SAMPLE_EMPTY` before the first one. `latestWork` returns the latest answer of a piece in this opening, so the sample never goes blank after a tap.
- The user's lassoed strokes are `outline.strokes` (`outline` is a `LassoOutline` state, about line 441; `src/supernote.ts` line 235), in page pixels. The screen passes them to the work as `selection.strokes` (about lines 580 and 594).
- The found area or band is `foundShown` (about line 647): `latestWork(…, 'area', …)` for Shape tone and `latestWork(…, 'bandShare', …)` for Edge tone. The whole fill's marks are `latestWork(work.current, 'marks', kind, opening)`.
- `opening` (about line 463) counts the openings of the screen; a new lasso is a new opening.
- The screen draws again after a piece in `WORK_SHOWN` is worked out (`'sample'`, `'area'`, `'bandShare'`, `'count'`). `'count'` comes right after `'marks'`, so a new real sample shows when the count does.

## Definition of Done
- [x] **The real sample.** When the latest `'marks'` of this opening holds marks, `sampleShown` is the real sample from [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]] (`realSample` or its final name) for the window's corner. Otherwise it is the made-up sample as today. Make it with `useMemo` on the marks, the strokes, the corner and the settings, so a redraw for an unrelated reason does not cut again.
- [x] **The row's text** comes from `sampleDescription(kind, real)`: the real sample's text when the real sample shows, else `SAMPLE_DESCRIPTION`.
- [x] **The window's place** is held in one state, the corner in page pixels or null. Null means the starting place (`sampleStart`). It goes back to null when `opening` changes, and on a double tap. After a settings change the corner is moved back inside the new limits with `moveSample(at, 0, 0, limits, box)`; it is not reset (open question 3 of [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]).
- [x] **The drag.** A `PanResponder` (React Native's own; no new package) on the sample's `View`. It claims the touch at the start and refuses to hand it over (`onPanResponderTerminationRequest` false), so the page's list does not scroll during the drag. The finger's movement in layout units is turned into page pixels (times `PixelRatio.get()`, the inverse of `PAGE_PX`). During the drag the movement is kept in a ref, not in state. The corner is set in state when the finger lifts, and while it moves only when `redrawDuringDrag` says so (`SAMPLE_DRAG_REDRAW_MS`, 250 ms). Never once per move event.
- [x] **The double tap.** A touch that ends with less than about 8 layout units of movement counts as a tap; two taps that `isDoubleTap` accepts put the window back at its start. A single tap does nothing.
- [ ] **A drop-down list open over the page** still closes when the sample is tapped ([[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]], step 4). Check that the list's backdrop takes that tap before the sample's `PanResponder` sees it.
- [x] Taps on settings still show at once ([[TASK-0028-A-Tap-Answers-At-Once]]): the extra work on the Tone, Shading and Shadow pages runs after the tap is drawn, as on the main screen.
- [x] The device log gets one line when a drag ends, for example `sample: at 412, 830, moved 2 times`, so the tablet check can read how often the sample was drawn during a drag.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Record the test count here. Done, 2026-12-20: 749 tests in 11 suites pass; `npx tsc --noEmit` and `npm run lint` are clean.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]: every line that describes the Sample row as a ball, a rectangle or a bent line. [[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]] rewrites them.
- [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] step 4: a tap on the sample with a list open.

## Notes
- If the real sample makes `ToneSample` redraw slowly (many marks in a crowded window, such as Solid), say so in the hand-over rather than thinning the marks: the sample must show what Fill draws.
- A drag on the main screen's sample sits in the same scrolling list as the other rows; the refusal to hand the touch over is what keeps the list still.

## Outcome
Done in `App.tsx`. `sampleShown` is the real sample (`realSample`) when the latest marks of this opening hold marks, else the made-up one; the Sample row's text comes from `sampleDescription`. The window's place is one state (`dragged`: the opening and the corner); it counts only for the opening it was set in, so a new lasso starts at the middle. The drag is a `PanResponder` on a `View` round the sample: it claims the touch, refuses to give it up, keeps the corner in a ref while the finger moves, draws again at most every `SAMPLE_DRAG_REDRAW_MS`, and sets the corner when the finger lifts. A touch under 8 layout units is a tap; two taps that `isDoubleTap` accepts clear the corner. A drag's end writes `sample: at x, y, moved n times` to the device log. The row's footer comment and the work comments were updated.

Not checked here: the box about a drop-down list open over the page. `src/DropDown.tsx` draws its backdrop as a full-size `Pressable` in the host, so it should take the tap before the sample does, but only the tablet shows it (TST-0009 step 4, and TST-0010). Nothing about the drag, the redraw rate or the list staying still can be checked off the tablet.
