---
type: "[[task]]"
id: TASK-0038
title: "The Covers row moves to the Shading page as \"Background covers\", and a list scrolls to its end"
status: doing
phase: 
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-14, after trying build 0.1.17: \"The covers option is not enabled on the Tone page until you enable shading so, should this not be part of the shading page instead? Also I cannot scroll down fully when covers is on that page.\"", "Edwin, 2026-12-14, a moment later: \"But it should have a different title then because covers on its own doesn't mean much\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]", "[[TASK-0031-The-Shading-Page]]"]
blocks: []
related: ["[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# The Covers row moves to the Shading page as "Background covers", and a list scrolls to its end

Two things change on the screen. The row that puts the background under the shaded part only leaves Shape tone's Tone page and becomes the last row of the Shading page, under the name "Background covers". And a list that is longer than its window can be scrolled until its last row is wholly in view.

Edwin asked for both after trying build 0.1.17; his words are in `source`. The row was built in [[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]. What "Shade only" draws does not change here.

## What was found

**The row.** It is greyed out until Shading is Flat or Form, and Shading is chosen on another page. So a person on the Tone page meets a row that does nothing and has to leave the page to wake it.

**The scrolling.** The cause below was read from the code. It was not proven on the tablet.
1. Every list on the screen is the `ListWindow` in `App.tsx`. While more rows lie below, it lays a white band "▼ More below" over the bottom edge of the list.
2. It decides that from the scroll position, which it asks for at most every 100 ms (`scrollEventThrottle={100}`).
3. React Native on Android drops a position that comes inside that time, and sends no last one when the scroll stops (`ReactScrollViewHelper.kt`, line 112: "Scroll events are throttled").
4. So after a short scroll the screen can hold an old position. The band then stays over the bottom of the list and hides the lower part of the last row, though the list has reached its end.
5. On Shape tone's Tone page the list was about 100 px taller than its window, measured on a screenshot of the tablet (1920 × 2560). A scroll that short is over within one or two of those 100 ms.

## The behaviour

1. **Where the row is.** The last row of Shape tone's Shading page, under Core. The Tone page no longer has it, so the Tone page has the same rows in Shape tone and Edge tone again. Edge tone has no such row anywhere.
2. **Its name and choices.** "Background covers", with "Whole shape" and "Shade only". It starts on "Whole shape". The remembered setting keeps its key `covers`, so a choice saved by build 0.1.17 is read back.
3. **When it is greyed out.** When Shading is None, like every other row of that page; and when no background is drawn (Background is None, or Pattern is Solid).
4. **Its texts**, each within 85 characters. Usual, also when Shading is None: "Whole shape: a base colour everywhere. Shade only: just under the shaded part." When no background is drawn: "Needs a Background colour. Choose one on the Tone page."
5. **The main screen.** The Shading row's summary names it when "Shade only" will be drawn: "Background covers: Shade only", after the other values. The Tone row no longer adds ", shade only" after the background's colour.
6. **The sample.** The Shading page's sample shows the background as the fill will draw it, as the Tone page's sample did.
7. **A list scrolls to its end.** `ListWindow` also reads the position when the finger lifts and when the glide stops (`onScrollEndDrag`, `onMomentumScrollEnd`), so the last position always counts.
8. **The band covers no row.** The list has empty room under its last row, as high as the band. The band shows only while part of a row lies below the window's bottom edge. At the end of the list the last row therefore sits wholly above the place of the band, and a band that stayed by mistake would cover only the empty room. The rule is a function in `src/plan.ts` with tests; the band's height is one number used for the band and for the room.
9. **A line in the log.** When a drag or a glide ends, one line: `TFTIME list: content 1234, window 1100, at 134, more below no`. With it the next read of the tablet's log shows whether a list reached its end.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx`, the README's lines on the row, FEAT-0001's row table, [[TST-0002-Tone-Fill-On-Device]] (steps 51 and 52 reworded for the new place and name; a new step for scrolling a long list to its end), and one dated line in TASK-0037's Outcome that the row moved.

Constraints: only the coordinator builds and commits. No adb. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice. What a fill draws does not change: the fingerprint tests pass untouched.

## Risk scan for this task
No new dependency, permission, setting or path, and no longer run. The Shading page gets one more row and may now scroll; behaviour steps 7 and 8 cover that. The log line is one line for each scroll, read by nobody on the tablet.

## Definition of Done
- [ ] The row is on the Shading page and off the Tone page, with the name, choices, greying and texts of steps 1 to 4, with unit tests.
- [ ] The main screen's Shading row names "Shade only" and the Tone row no longer does (step 5), with unit tests.
- [ ] The list reads its position at the end of a drag and of a glide, the band's rule and the room under the last row are as in steps 7 and 8, with unit tests for the rule, and the log line of step 9 is written.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] On the Supernote: the Shading page shows "Background covers" as its last row, and the page scrolls until that row is wholly in view with "▼ More below" gone. [[TST-0002-Tone-Fill-On-Device]] has the steps.

## Outcome

Not built yet.
