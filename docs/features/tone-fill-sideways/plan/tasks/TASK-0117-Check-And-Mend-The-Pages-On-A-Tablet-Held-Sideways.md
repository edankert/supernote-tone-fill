---
type: "[[task]]"
id: TASK-0117
title: "Check every page on a tablet held sideways, and mend what is wrong"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session, read in REF-0009 of supernote-plugins-common: \"We need to support both orientations\" and \"Also the settings pages all need to support landscape as well. (which means that more will need to support the more below message)\""]
parent: "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"
effort: "M"
due: ""
depends: ["[[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
blocks: []
related: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Check every page on a tablet held sideways, and mend what is wrong

## What
Lay out every page of Tone Fill in the windows of the three tablets turned sideways: 1365 × 1024 (Manta), 1325 × 994 (A5X) and 998 × 749 units (Nomad). Mend what cannot be reached or used. The checklist is in REF-0009 of supernote-plugins-common, "The check for every page and function, on all three models".

## What is likely wrong
- `SAMPLE_SIDE` in `App.tsx` is worked out once, when the plugin is loaded, from the width of the window. Loaded sideways and then turned upright, the two sample boxes can be too wide for the window. Working it out from the shorter side of the window would give the same boxes both ways round.
- The title bar, the message band and the Sample row stand above the list and do not scroll. On a Nomad they left 482 to 607 of 998 units upright. Sideways the window is only 749 high.

## Definition of Done
- [x] `__tests__/smaller-screens.test.tsx` lays out every page in the three windows turned sideways, with the same checks as upright. One check differs: where the name box ends on a Nomad sideways (choice 2).
- [x] A test loads the app in one direction and lays it out in the other, both ways round.
- [x] Tests show that a fill on a page of 2560 × 1920 and of 1872 × 1404 pixels is worked out from that size.
- [x] The height that is left for the rows is written here for every page and every window, with how many rows show at once.
- [x] What was wrong is mended with the smallest change, or is named here as a choice for Edwin.
- [x] Upright, the pages are laid out as before.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Outcome

One thing was wrong and is mended. Someone who opened Tone Fill with a Nomad or an A5X sideways and then turned it upright got two sample boxes too large for the window: the word "Sample" and its sentence had no room, and the boxes were not the size the page gives them. The boxes are now worked out from the window's shorter side (`SAMPLE_SIDE` in `App.tsx`), so they are the same size however the tablet is held. Upright nothing changes, because there the shorter side is the width.

The same change makes the sideways pages roomier on a Nomad. Before it, the warning and the running fill left the list 233 units of 749. The list now has 306 with the warning and 259 during a fill.

Every page passes the other layout checks sideways: nothing is cut, nothing passes a side or lies over something else, every list reaches the bottom, and every drop-down list opens inside the window. A fill on a note page of 1872 x 1404 and of 2560 x 1920 pixels is worked out from that size; the code needed no change for this. All of this comes from Jest's own layout sums. Nothing was tried on a tablet.

One check is not the same sideways. On a Nomad sideways the name box of a new layer ends below the middle of the window (choice 2 below), and the test states that height (442 of 749) in place of "upper half".

### The room for the rows

Each cell is the height of the list in units, then the rows that show whole when the page is opened, of all its rows. Where not all rows show, the "More below" bar takes 40 units of the list and is counted. A Help "row" is one topic.

| Page | Nomad sideways | A5X sideways | Manta sideways | Nomad upright | A5X upright | Manta upright |
|---|---|---|---|---|---|---|
| Shape tone | 358: 2/6 | 481: 3/6 | 560: 4/6 | 607: 3/6 | 812: 6/6 | 901: 6/6 |
| Shape tone, Tone | 384: 2/9 | 507: 5/9 | 586: 6/9 | 633: 4/9 | 838: 6/9 | 927: 7/9 |
| Shape tone, Shading | 384: 2/8 | 507: 3/8 | 586: 4/8 | 633: 3/8 | 838: 5/8 | 927: 6/8 |
| Edge tone | 358: 2/5 | 481: 3/5 | 560: 5/5 | 607: 3/5 | 812: 5/5 | 901: 5/5 |
| Edge tone, Tone | 384: 2/9 | 507: 4/9 | 586: 6/9 | 633: 4/9 | 838: 6/9 | 927: 7/9 |
| Edge tone, Shadow | 384: 2/5 | 507: 3/5 | 586: 5/5 | 633: 3/5 | 838: 5/5 | 927: 5/5 |
| Layer (also with the name box) | 677: 5/5 | 922: 5/5 | 952: 5/5 | 926: 5/5 | 1253: 5/5 | 1293: 5/5 |
| Shape tone, Help | 677: 1/7 | 922: 2/7 | 952: 3/7 | 926: 2/7 | 1253: 3/7 | 1293: 4/7 |
| Edge tone, Help | 677: 1/7 | 922: 2/7 | 952: 3/7 | 926: 2/7 | 1253: 3/7 | 1293: 4/7 |
| Main page with a warning | 306: 1/6 | 455: 3/6 | 534: 4/6 | 503: 3/6 | 760: 6/6 | 849: 6/6 |
| Main page during a fill | 259: 1/6 | 408: 3/6 | 487: 3/6 | 482: 3/6 | 713: 5/6 | 802: 6/6 |
| Layer of a full note page | 677: 6/6 | 922: 6/6 | 952: 6/6 | 926: 6/6 | 1253: 6/6 | 1293: 6/6 |

### Choices for Edwin

1. **The sample on a Nomad sideways leaves little room.** The Sample row does not scroll and takes 246 of 749 units. Two rows show whole on the main page and on the pages behind its rows, and one while a warning or a running fill shows. Everything is reached by scrolling. The choices: (a) leave it; (b) on a low window, put the Sample row inside the scrolling list, which gives the list 246 units more but lets the sample scroll away while a setting is changed; (c) smaller boxes sideways, which no longer show the tone in the same piece as upright; (d) the sample beside the rows, a new arrangement of the page. Advice: (a), and look again after trying the Manta sideways, where 4 of 6 and 6 of 9 rows show.
2. **The name box of a new layer on a Nomad sideways.** With two layers of the user's own, the box ends at 442 of 749 units, so a keyboard may cover it. With one layer of one's own it ends above the middle. What the tablet's keyboard does to the plugin's window is not known. The choices: (a) leave it until it is seen on a tablet; (b) put the name box above the list of layers, which changes the page upright too. Advice: (a).

### A fault in a shared file, not mended here

`src/DropDown.tsx` keeps the place of a control from the moment its list was opened. A tablet turned while a list is open would draw the list at the old place, and `listPlace` can then put it wholly below the screen: a control at 1200 units down, then a window 749 high, gives `bottom: -451`. A tap anywhere closes the list, and opening it again places it right. This comes from reading the code and working the numbers; whether the plugin's view stays open while the tablet is turned has not been seen.

### Evidence

- New tests: `__tests__/smaller-screens.test.tsx` runs every window sideways too, and loads each of the six windows the other way round before turning it; `__tests__/screens.test.tsx` runs the note-page tests at 1872 x 1404 and 2560 x 1920 pixels.
- Before the change in `App.tsx`, 7 tests failed, among them the box test of a Nomad and of an A5X loaded sideways and turned upright, and the two sideways Nomad tests of the warning and the running fill.
- The new page-size tests were seen to fail (4 of 4, the upright ones passing) with the page's width and height swapped back to upright in `App.tsx` for the run.
- `npm test`: 1227 passed, 0 failed, 23 suites. `npx tsc --noEmit` and `npm run lint`: no errors.
