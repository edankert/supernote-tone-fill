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
- [x] **Shared files.** These are copied from supernote-perspective-guides (its working tree of 2026-12-23): `src/Look.tsx`, `src/DropDown.tsx`, `src/geometry.ts`, `src/ListWindow.tsx`, `__tests__/look.test.tsx`, `__tests__/dropDown.test.tsx`. A test holds the hash of each copy, so an edit here fails. Two differ on purpose, and the test says why: the opening comment of `ListWindow.tsx` names no other plugin, and `look.test.tsx` leaves out the check that reads `PanelPicker.tsx`. Evidence: `__tests__/shared-files.test.ts` passes; all copies matched the source hashes when copied.
- [x] **One copy of each thing.** `App.tsx` has no `TitleBar`, `Tick` or `ListWindow` of its own any more. `showsMoreBelow` and `MORE_BELOW_HEIGHT` come from `src/geometry.ts`, not `src/plan.ts`. The log line of a list that stops (`listLine`) may go when the shared list has none. Evidence: the three local components are gone from `App.tsx`, `listLine` is gone, and `tsc` passes.
- [x] **The main title bar:** "Cancel", the title "Shape Tone" or "Edge Tone", and "Fill". "Fill" is grey and takes no tap whenever a fill can't start, as the button was. While a fill runs the title is "Filling…" and both words are grey. Evidence: `__tests__/screens.test.tsx`, before and during a fill, on both screens.
- [x] After a fill that left the screen open, the left word is "Close" until the screen is opened again. Evidence: `screens.test.tsx`, after a failed fill and after a fill whose undo was refused.
- [x] **The pages behind a row** (Tone, Shading, Shadow, Layer) have the white bar with ‹. Tone, Shading and Shadow have the band too, with what the fill costs or "Working out the tone…", and nothing at the bottom. Layer has no band; "no room for a new layer" stays at its row. Evidence: `screens.test.tsx`, "the pages behind the rows".
- [x] **The band on the main screen** shows one thing at a time, chosen by a tested function in `src/plan.ts` (see "What the band says"). Evidence: `mainBand` in `src/plan.ts`, every case in `__tests__/band.test.ts`.
- [x] **Supernote's sizes** from `Look.tsx` everywhere: margins 30, lines and borders 1, names and values 21, sentences 19, frame of a chosen square 4. A row's name with a sentence under it is bold. Titles have a capital on every word; row names and values only on the first. Nothing to tap is lower than 46; a row that opens something is at least 70. Set in the styles of `App.tsx` and checked by reading them; only the margin and the bold names have a test. Seen on the tablet on 1.0.23 (2026-12-23): screenshots of both main pages and the help page. Edwin the same day: "I like the bold row names and yes, I can see the help info no problem, looks good as well."
- [x] The two preview boxes keep their size in pixels on a screen 1024 units wide. A test proves it. Evidence: the `sampleSide` test in `__tests__/plan.test.ts` passes unchanged (532 px on 1024 units).
- [x] Texts elsewhere that name ✕, the button at the bottom or "the line above Fill" are right again: `README.md`, code comments, and the steps of TST-0002, TST-0004, TST-0005, TST-0007 to TST-0012. What was recorded in earlier runs is history and stays. Evidence: README, comments and the Steps and Expect of TST-0002, 0004, 0005, 0007, 0008, 0010, 0011, 0012 reworded. TST-0009 needed no change.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 22 suites, 1042 tests, 0 failed; the other three are clean.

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

## Decisions where this note said nothing
- While the layers are still being read, the band says "Reading the selection…", as for the lasso.
- A note without layers gives that reason also when nothing was found yet, and it wins over the reason from the lines.
- After a gap, the old reason stays in the band until the new result is worked out, so a change of "Close gaps" does not blank it.
- "Close" also shows when the fill threw an error, not only when it reported one.
- The band of a page behind a row gives the reason, or "Reading the selection…", when there is no cost to show.
- `ROW_MARGIN` is 30 and `SAMPLE_FRAME` is 1, so the outer sample box is 2 px narrower and shorter; the picture inside is unchanged.
- The log line at opening still says "Shape tone" or "Edge tone" (`LASSO_NAMES`), so earlier log checks still match.
- Layer names and "+ New layer" are regular, and bold only with a sentence under them. The rows that open a page are bold, as they have one.
- The small names under "Change ›" and the word on the None square are 16. The values there stay 18, the size of an indented sentence: at 21 more of them would go on to a second line and make the page longer.
- The "▼ More below" log line went with the shared list, which has none. Step 53 of TST-0002 no longer reads it.
- Step 55 of TST-0002 compared ‹ with ✕; it now compares ‹ with the Supernote's own back icon.

## Outcome
"Cancel" and "Fill" are in the title bar of both screens, and every message stands in one band under it. Checked by tests on the Mac only. How it looks on the tablet, and whether the values in size 21 fit their column, waits for TST-0013.
