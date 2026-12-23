---
type: "[[task]]"
id: TASK-0092
title: "Cancel and Fill are in the title bar, and all messages stand right under it"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "L"
due: ""
depends: []
blocks: []
related: ["[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]", "[[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]"]
---

# Cancel and Fill are in the title bar, and all messages stand right under it

On Shape tone and Edge tone, "Cancel" is at the left of the black title bar and "Fill" at its right. The messages and the progress squares stand in one white band under the bar. The ✕, the wide Fill button and everything else at the bottom are gone. The rules are in REF-0008 of supernote-plugins-common ("Matching Supernote's own plugin").

## Definition of Done
- [ ] **Shared files.** These are copied from supernote-perspective-guides (its working tree of 2026-12-23): `src/Look.tsx`, `src/DropDown.tsx`, `src/geometry.ts`, `src/ListWindow.tsx`, `__tests__/look.test.tsx`, `__tests__/dropDown.test.tsx`. A test holds the hash of each copy, so an edit here fails. Two differ on purpose, and the test says why: the opening comment of `ListWindow.tsx` names no other plugin, and `look.test.tsx` leaves out the check that reads `PanelPicker.tsx`.
- [ ] **One copy of each thing.** `App.tsx` has no `TitleBar`, `Tick` or `ListWindow` of its own any more. `showsMoreBelow` and `MORE_BELOW_HEIGHT` come from `src/geometry.ts`, not `src/plan.ts`. The log line of a list that stops (`listLine`) may go when the shared list has none.
- [ ] **The main title bar:** "Cancel", the title "Shape Tone" or "Edge Tone", and "Fill". "Fill" is grey and takes no tap whenever a fill can't start, as the button was. While a fill runs the title is "Filling…" and both words are grey.
- [ ] After a fill that left the screen open, the left word is "Close" until the screen is opened again.
- [ ] **The pages behind a row** (Tone, Shading, Shadow, Layer) have the white bar with ‹. Tone, Shading and Shadow have the band too, with what the fill costs or "Working out the tone…", and nothing at the bottom. Layer has no band; "no room for a new layer" stays at its row.
- [ ] **The band on the main screen** shows one thing at a time, chosen by a tested function in `src/plan.ts` (see "What the band says").
- [ ] **Supernote's sizes** from `Look.tsx` everywhere: margins 30, lines and borders 1, names and values 21, sentences 19, frame of a chosen square 4. A row's name with a sentence under it is bold. Titles have a capital on every word; row names and values only on the first. Nothing to tap is lower than 46; a row that opens something is at least 70.
- [ ] The two preview boxes keep their size in pixels on a screen 1024 units wide. A test proves it.
- [ ] Texts elsewhere that name ✕, the button at the bottom or "the line above Fill" are right again: `README.md`, code comments, and the steps of TST-0002, TST-0004, TST-0005, TST-0007 to TST-0012. What was recorded in earlier runs is history and stays.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run.

## What the band says
The first of these that applies is shown:
1. **A fill runs:** the step in words at the left and the squares at the right, on one line. When the tablet may fall asleep (`sleepNoticeShown`), `SLEEP_NOTICE` stands in a second band under it, because the shared band keeps the step to one line.
2. **The last fill left the screen open, or reading failed:** what went wrong. The text goes away when a setting is changed, and what follows below shows again.
3. **The lasso is still being read:** "Reading the selection…".
4. **Nothing can be filled** (nothing found, a gap, no layers): the reason, and nothing about the cost.
5. **Else** what was found and what the fill costs, on one line: "Found 1 closed area, 420 × 300 px. 1119 lines, about 20 seconds." While the tone is worked out the second half is "Working out the tone…". When no mark fits or there are too many, that reason stands there.

With 4 and 5, each notice gets a line of its own under it: lines that could not be read, handwriting that could not be read, and the outline on the tone's layer (`undoNotice`). Those texts do not change.

## Not changed
- What a fill does, how long it takes, and when the screen closes by itself.
- The rows, their order, their texts and the choices.
- The preview boxes, the progress squares and "▼ More below".
