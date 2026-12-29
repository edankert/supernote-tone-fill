---
type: "[[task]]"
id: TASK-0113
title: "Check and mend Tone Fill's pages on a smaller Supernote"
status: done
phase:
owner: agent:claude
created: 2026-12-29
updated: 2026-12-29
source: ["Edwin, 2026-12-29, 19:01, said in the Comic Panels session and passed on by it: \"Can you make sure none of the other plugins would have issues when running them on the nomad (or A5X)?\""]
parent: "[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]", "[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Check and mend Tone Fill's pages on a smaller Supernote

## What
Every page of Tone Fill is checked for a Nomad and an A5X, and what is wrong is mended. The checklist is in `../supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md`, "Check a plugin for a Nomad and an A5X".

The windows to check, upright, in React Native units:

| Supernote | Window | Page pixels in one unit |
|---|---|---|
| Nomad (A6 X2) | 749 × 998 | 1.875 |
| A5X | 994 × 1325 | 1.4125 |
| A5 X2 | 1024 × 1365 | 1.875 |

## What to check
1. **Every page at the three windows, with its layout measured in a test:** Shape tone, Edge tone, Tone, Shading, Shadow, Layer and Help. Every row can be reached. Nothing passes the right edge, no control lies over another, and names that wrap can be read. The main pages also with the warning about undo and a long message, and with the sleep notice during a fill. The sample row stands above the list and does not scroll, so look at how much room the list has left.
2. **Dragging on the sample and on the overview.** Both use `PanResponder`, and they lie outside the list.
3. **Remembered places.** The overview uses `locationX` and `locationY`, the sample uses `pageX` minus the start. The drop-downs measure their control when they open.
4. **The keyboard.** The name of a new layer is typed on the Layer page, below the list of layers. Comic Panels has `src/KeyboardRoom.tsx` for this.
5. **Pages of 1404 × 1872 pixels.** Is any size or distance that is drawn worked out from 1920 × 2560? On an A5X one page pixel is a third larger than on the other two, so sizes fixed in page pixels come out larger there. Say which ones, and whether it matters.
6. **The model** is used for the sticker calls only.

The size of the sample boxes is worked out once, when `App.tsx` loads. Check that it is right at all three windows and densities.

## Limits
- The shared files `src/Look.tsx`, `ListWindow.tsx`, `HelpPage.tsx`, `DropDown.tsx` and `geometry.ts` are copies and are not edited here. A fault in one is reported.
- On the A5 X2 nothing may change, except a fault that is named here.
- The tablet is not used, and its screen size is not changed (Edwin, 2026-12-28: "no").
- The rows below the sample may scroll. Text and buttons keep their size.

## Definition of Done
- [x] The outcome of each of the six points is written below, with how it was checked: measured in a test, or read in the code.
- [x] Each fault has a test that failed before it was mended. (No fault was found, so there was no such test to write and no app code changed.)
- [x] The tests measure every page at the three windows.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] What only a real Nomad or A5X can show is listed below.

## Outcome

No fault was found on a Nomad (749 × 998) or an A5X (994 × 1325), so no app code changed. The one new file is `__tests__/smaller-screens.test.tsx`, 21 tests that lay out the real screens at the three windows. "Measured" below means measured by that test. Jest has no layout engine, so the test works the places out itself and counts a letter as 0.55 of its font size. It was tried against a window 200 units narrower than the one the app was told about, and it then reported cut words and pages that no longer fit.

1. **Every page (measured).** Shape tone, Edge tone, Tone, Shading, Shadow, both Layer pages (with the name box, and a full note page) and Help: nothing is cut, no word breaks, nothing passes a side, no control lies over another, and the list reaches the bottom of the window. Also measured: the warning about undo over a message about unread lines, and the sleep notice during a fill.
2. **Dragging (read in the code).** The sample and the overview stand above the list, not in it, and both take the touch with `PanResponder`, which keeps Android's list from taking it.
3. **Remembered places (read in the code).** The overview reads `locationX` and `locationY` at each touch, the sample uses how far the finger moved from where it went down, and a drop-down measures its control when it is tapped. None of the three keeps a screen place that a scroll would make wrong.
4. **The keyboard (measured, and not proven).** The name box ends about 442 units from the top at all three windows, with the most layer rows that still leave room for a new layer. A keyboard would have to be more than 556 units high (of 998) on a Nomad to lie over it, so no room for a keyboard was added. The height of the keyboard on a Nomad or an A5X is not known.
5. **Pages of 1404 × 1872 pixels (searched in the code).** Nothing that is drawn is worked out from 1920 × 2560: `App.tsx`, `src/` and the Kotlin module hold no such number, and the page size comes from `getPageSize`. The sizes that are fixed in page pixels are a third larger in millimetres on an A5X than on the other two: tone lines 1, 2 and 4 px wide, dots 10, 16 and 24 px apart, the solid tone's lines, strokes 50 to 120 px long, Edge tone's widths 30, 60 and 120 px (6.7 mm for Medium instead of 5.1 mm), the gaps that are closed (4 and 10 px), and in the two boxes the ball, the sun and the overview's frame. The sample shows the tone at actual size, so the user sees the coarser tone before the fill. Nothing was changed for this.
6. **The model (searched in the code).** `getDeviceType` is called in one place, `writeSticker` in `src/supernote.ts`.

**The two boxes (measured).** Their size is right at all three windows and densities. The list room is the height of the scrolling list on the main page of Shape tone or Edge tone: with the usual one-line message, with the warning about undo over a message about unread lines, and during a fill with the sleep notice.

| Window | Side of each box | Name and text | List room under the sample | With the warning | During a fill |
|---|---|---|---|---|---|
| Nomad | 396 px, 211 units | 230 units | 607 units | 503 | 482 |
| A5X | 470 px, 333 units | 233 units | 812 units | 760 | 713 |
| A5 X2 | 532 px, 284 units | 361 units | 901 units | 849 | 802 |

Rows below the list's lower edge are reached by scrolling, on the A5 X2 too for the Tone and Shading pages and Help, as before.

## Evidence

2026-12-29, the estimate against Edwin's A5 X2:
- **Places.** In the screenshot of 1.1.0 (`docs/images/shape-tone-screen.png`) the sample row ends about 438 units from the top, under a band of one line. The band of two lines adds 26, so 464. The test puts the list at 464 (1365 less 901).
- **Letters.** Sentences in that screenshot take about 0.37 to 0.39 of the font size for each letter, and the bold word "Medium" 0.53. The test counts 0.55, so real text takes less room than the test gives it.
- **The keyboard.** On the A5 X2 it is about 435 units high (screenshot of 2026-12-28, in InkHub's form). If it is as high on a Nomad, 563 units stay free above it, and the name box ends at 442.

2026-12-29: `npm test` 1142 of 1142 in 23 files (84 s). `npx tsc --noEmit` and `npm run lint` report nothing.

## Only a real Nomad or A5X can show

- Whether the window is 749 × 998 or 994 × 1325 units, and whether the real font fits where the estimate says it does.
- How high the keyboard is, whether it lies over the name box, and whether the plugin's window shrinks for it.
- That dragging on the sample and the overview does not scroll the page, and that an open drop-down appears at its control after a scroll.
- Whether the coarser tone on an A5X looks right.
- What "actual size" looks like for a note made on a model with other page pixels than the tablet's screen.
