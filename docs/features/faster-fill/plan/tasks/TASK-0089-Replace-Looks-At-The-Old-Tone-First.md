---
type: "[[task]]"
id: TASK-0089
title: "Replace looks at the old tone before it makes the new tone"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\"", "The tablet's log of 1.0.18, 2026-12-23, 10:41 to 10:43"]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "M"
due: ""
depends: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0088-Refilling-A-Shape-On-The-Tone-Layer-Is-Faster]]"]
blocks: []
related: ["[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Replace looks at the old tone before it makes the new tone

A fill with Replace writes the sticker file (the file the new tone goes onto the page with) twice when nearby tone lies in the selection. On 1.0.18 the second write took 4.4 s of a fill of 26.0 s, and 2.4 s of one of 20.2 s. The plugin makes the new tone first and looks at the old tone afterwards. After this task it looks first, and writes the file once.

It also saves work when the outline lies on the tone's layer. Today the plugin makes the strokes and writes the sticker, finds the outline in the lasso, throws both away and makes the strokes again for the way through the note's file.

## How it works
For a fill with Old tone on Replace on a layer that exists, the order becomes:
1. Open the tone's layer, select the area, read what the lasso holds, and judge it. The rules are the same as now (`heldVerdict`, and `lassoVerdict` after the page was read).
2. **The outline or anything else of the user's is in it:** close the selection, check the numbers and take the way through the note's file, as now. No stroke has been made and no sticker written yet.
3. **Only Tone Fill's own tone is in it, or nothing:** make the strokes and write the sticker once, with the copies of nearby tone when there are any.
4. Delete the old tone with the lasso, and place the sticker.

A fill without Replace, or on a new layer, keeps its order.

## Definition of Done
- [x] **Nothing is deleted before the sticker file is written.** This is the rule the present order stands for, and it stays. A jest test for each case: with nearby tone, without it, and after the page was read.
- [x] A Replace writes the sticker file once, also with nearby tone in the lasso. Tested in jest.
- [x] A Replace with the user's own marks in the lasso makes no strokes for a sticker and writes none. Tested in jest.
- [x] When the strokes or the sticker are refused, the fall-backs are the same as now: from Kotlin to JavaScript, then shapes, then the way through the note's file. The selection is closed before the note's file is used, and nothing has been deleted. Tested in jest.
- [x] **The selection is still the same one when it is deleted.** It now stays open while the strokes are made, up to about 10 s. Right before the delete the plugin asks for the selection's box and compares it with the box right after selecting. When it is gone or differs, nothing is deleted and the fill goes through the note's file. Tested in jest. Taking the check out makes a test fail; tried once and put back.
- [x] The rules that name old tone and nearby tone are unchanged, and the tests of [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] and [[TASK-0088-Refilling-A-Shape-On-The-Tone-Layer-Is-Faster]] about what is deleted pass unchanged.
- [x] The user's layer is opened again after every ending, a failure included.
- [x] The progress bar never goes back, and the step names on the screen fit the new order.
- [x] The code that writes the sticker a second time is gone.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.
- [x] On the tablet: a large Replace with nearby tone, with its time in Notes, the nearby tone still there, and undo bringing the old tone back. Evidence: 20.3 s and 25.9 s on 1.0.19 (Notes), with the nearby tone still there; on 1.0.22 Edwin was asked to look at the nearby tone and to tap undo and answered "Done, all looks good" ([[TASK-0091-Nearby-Tone-Goes-Back-Without-Being-Copied]], "On the tablet"); [[TST-0008-Undo-A-Fill-On-Device]] step 9 held on the walk on build 1.0.27, 2026-12-24.

## Notes
- **What it should save (estimate):** the fill of 26.0 s would take about 21.6 s, and the one of 20.2 s about 17.8 s.
- **Nearby tone in the lasso is common.** The lasso takes a rectangle, so the tone of a shape beside or inside the curve of another one is in it.
- **Working while the selection is open is not new.** The second write did so, with the copies of nearby tone being made, and the delete after it worked (1.0.18, twice).

### Decisions where this note said nothing
- **The selection's box is read right after `lassoElements`**, before `getLassoElements`, so a change during the reading of the held items shows too. When it does not come at once, it is asked for up to 10 times, 0.2 s apart. Right before the delete it is asked once.
- **A selection that gives no box** cannot be checked, so the lasso does not take the old tone. No stroke is made for a sticker, and the fill goes through the note's file.
- **The layer of the tone is refused** in a Replace: no sticker is made. The fill goes through the note's file at once.
- **The sticker with nearby tone now falls back like any other sticker.** Before, a refused second write went from Kotlin to JavaScript and then to the note's file. Now it also tries shapes before the note's file.
- **The step names on the screen did not change.** "Removing the old tone" now shows while the plugin looks at the old tone, before "Making". The shares of the bar follow the new order: looking 5 to 20 percent, making 20 to 50 percent.
- **The bar is held where it was** when a failed step makes the fill go back to an earlier one (`barShare` in `src/plan.ts`, used by `App.tsx`). Before this task it moved back there.

### Checked on the Mac, 2026-12-23
- `npx jest --silent` ran 15 suites and 956 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. No Kotlin changed.
- **Tried once and put back:** taking the comparison of the two boxes out of `deleteOld` made 2 tests fail (`deletes nothing with the lasso when the selection is gone / changed before the delete`).
- **Tests changed because the order changed:** in `__tests__/draw.test.ts`, the lasso now comes before the sticker write (two tests); the sticker with nearby tone is written once, not twice (four tests); a refused write is now the first write, not the second (two tests); a failed sticker write now comes after a lasso that only looked (one test); the step order is save, remove, make, draw (one test); a fill through the note's file has no sticker to compare (one test). In `__tests__/plan.test.ts`, the shares of the bar.

## Outcome
A Replace now looks at the old tone first and writes the sticker file once. When the user's own marks are in the lasso, no sticker is made. All in `drawToneTimed` (`src/supernote.ts`): `lookForOldTone` judges the selection, `writeNext` makes and writes, `deleteOld` checks the box and deletes. The code that wrote the sticker a second time is gone. The tablet line stays open.

### On the tablet, 1.0.19, 2026-12-23, 12:51 to 12:54
| Fill with Replace | Held by the lasso | New strokes | 1.0.18 | 1.0.19 |
| --- | --- | --- | --- | --- |
| Shape tone, Along, big shape | 1,680 to remove, 18 nearby | 2,190 (9,149 points) | 26.0 s | 20.3 s |
| Edge tone, Crossed, the same shape | 832 to remove, 1,318 nearby | 1,157 (2,314 points) | not comparable: 853 strokes with 811 nearby took 19.0 s | 25.9 s |

- **The sticker is written once** in both fills, and both say `undo works`.
- **The selection's box works:** no line says `gave no box`, `is gone` or `changed`, after 9.9 s and 13.5 s of work with the selection open.
- **The nearby tone is still there:** the screenshot of 12:54 shows the misplaced lines beside the shape, and the lines of Along outside the edge band.
- **The log does not show whether undo was tried** after the first fill. That is for Edwin to say.
- **Copies of nearby tone are slow:** 1,318 of them took 3.3 s before the sticker was written, because JavaScript makes them (2.5 ms each). Kotlin makes a stroke for the sticker in about 1.8 ms, over fewer calls. A possible next step, not planned yet.
- **A large edge fill on a shape with fine Along lines is slow by its size:** the sticker holds 2,475 strokes, so its writing took 7.4 s.

### Handoff
**2026-12-23, 11:05. The code is finished and 1.0.19 (versionCode 38) is on the tablet, not yet tried.** Only the tablet box of the Definition of Done is open.
- **Next:** Edwin installs 1.0.19 and does a large Replace, or an Edge tone with Replace on a filled shape. Then read the log: one `convertElement2Sticker` for the fill, `undo works`, and the total. Compare with 26.0 s (2,190 strokes), 20.2 s (1,551 strokes) and 19.0 s (853 strokes of Edge tone) on 1.0.18.
- **A sign that the selection's box is not usable:** the log says `the selection gave no box`, `the selection is gone` or `the selection changed`, and undo is emptied. On 1.0.18 the device did report a selection made by `lassoElements` (10:45:43, still there on the first two asks after it was closed), so a box is expected.
- **Decided by Edwin:** Replace in Edge tone keeps clearing only the band ("okay I am happy with that answer").
- **Still to hear from Edwin:** whether the tone looks right, and whether the two preview boxes are big enough ([[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]).
- **Never commit with this task:** FEAT-0015 and its lines in `SNAPSHOT.yaml`, which another session filed, and the changed files under `.claude/` and `tools/`.

### What only the tablet can show
- Whether `getLassoRect` gives a box right after `lassoElements`, and the same box after up to 10 s of work. When it does not, the log says `the selection is gone` or `the selection changed before the delete`, or the screen's fill goes the old way with `the selection gave no box`.
- Whether the delete still works on a selection that stayed open that long, and undo brings the old tone back.
- The times.
