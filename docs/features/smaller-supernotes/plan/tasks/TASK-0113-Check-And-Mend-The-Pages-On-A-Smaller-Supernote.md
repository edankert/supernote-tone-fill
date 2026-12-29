---
type: "[[task]]"
id: TASK-0113
title: "Check and mend Tone Fill's pages on a smaller Supernote"
status: doing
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
- [ ] The outcome of each of the six points is written below, with how it was checked: measured in a test, or read in the code.
- [ ] Each fault has a test that failed before it was mended.
- [ ] The tests measure every page at the three windows.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] What only a real Nomad or A5X can show is listed below.
