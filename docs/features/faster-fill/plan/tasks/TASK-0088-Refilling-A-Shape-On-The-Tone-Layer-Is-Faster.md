---
type: "[[task]]"
id: TASK-0088
title: "Refilling a shape on the tone layer no longer reads the whole page"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin's second fill on 1.0.16, 2026-12-23, 09:55: 20.4 s for 52 lines, of which about 11 s went into reading the page and selecting the area again", "Edwin, 2026-12-23: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\"", "Edwin, 2026-12-23, on a shape on the same layer as the tone: \"there might be times when this is a legitimate solution, in that case you create shade shapes to fill in\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: ["[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]"]
blocks: []
related: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Refilling a shape on the tone layer no longer reads the whole page

When a shape and its old tone are on the same layer, filling it again took 20.4 s for 52 lines. The first lasso already names the old lines, but the plugin then reads the whole page (6.0 s), reads the points of every line of tone on it (3.4 s) and selects the area a second time (1.1 s). After this task it deletes the old lines by the numbers the first lasso gave. The same fill should then take about 9 s (estimate).

## How it works
1. The lasso holds old tone and something that is not Tone Fill's, for example the outline. Today `heldVerdict` in `src/plan.ts` answers 'unsure' then, and the page is read. It gets an answer of its own: old tone among the user's things, with the page numbers of the old tone.
2. That old tone can only go through the note's file (`deleteElements`), which empties the undo list. The page already tells the user ([[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]).
3. **The numbers are checked against the file before the delete.** The old numbers are sorted into runs without a gap, such as 3522 to 3579. For the first and the last number of each run, `PluginFileAPI.getElement(notePath, page, num)` is asked. The answer has to be the same mark: same page number, same layer, same tag, same kind, and the same first and last point. Page numbers go in order, so when both ends of a run are the same marks, everything between them is too.
4. When one check fails, a call is refused, or there are more runs than a small limit, the page is read as it is today.

## Definition of Done
- [x] A Replace whose lasso holds old tone and something of the user's does not call `getElements` and does not select the area a second time. The old tone goes with one `deleteElements` call.
- [x] The rule that names old tone (`toneElementsToRemove`, `replaceRule`) is unchanged. Nothing else is ever in the list of numbers: a jest test has the user's pen stroke, another plugin's line, nearby tone outside the area and a mark on another layer in the lasso, under both rules.
- [x] The first and last number of every run are checked in the file before the delete, as in step 3. When the check does not agree, nothing has been deleted yet and today's way runs from the page reading on, with today's checks and messages. Jest tests: a number that points at the user's stroke, a refused call, too many runs.
- [x] Taking the check out of the code makes a test fail. Tried once, put back, and written in Notes.
- [x] Every other reason for 'unsure' still reads the page: no page number, no layer, the same mark twice, points that cannot be read, a refused lasso.
- [x] The elements `getElement` hands out are released after use.
- [x] The log has one line that says the page was not read and why, how many old marks and runs there are, and how long the checks took.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.
- [x] On the tablet: the same refill, with its time in Notes, the outline still there and the old tone gone.

## Notes
- **What cannot be known on the Mac:** how long one `getElement` call takes on a page of 3,600 items. If it is slow, the log line shows it.
- **Why the numbers can be trusted at all:** in every Replace logged so far, the numbers of the held items matched the numbers of the page listing (`compared by numInPage`). The check covers the case where they do not.
- **Times of the refill, 1.0.16, 09:55:** making and sticker 0.6 s, first lasso 1.0 s, `getElements` 6.0 s, points 3.4 s, second lasso 1.1 s, `deleteElements` 2.7 s, making again 1.2 s, `insertElements` 2.6 s, reload 0.7 s.

### On the tablet, 1.0.17, 2026-12-23, 10:18
- **The same shape filled again, 58 new lines for 52 old ones, took 12.8 s** in place of 20.4 s. The old tone is gone and the outline is still there (screenshot of the page after the test).
- **The page was not read.** The log: `the page is not read, because the lasso named the old tone among other marks […]: 52 old marks in 1 runs, checked in 502 ms`.
- **The estimate of 9 s was too low.** `deleteElements` took 3.6 s and `insertElements` 3.7 s, against 2.7 s and 2.6 s the time before. The rest: making and sticker 0.7 s, lasso and its points 0.9 s, closing the selection 0.8 s, the check 0.5 s, making again 1.2 s, reload 0.8 s.
- **What is left is mostly the Supernote's own time.** About 8 s of the 12.8 s are `deleteElements`, `insertElements` and `reloadFile`.

### Built and checked on the Mac, 2026-12-23
- `npx jest --silent` ran 15 suites and 936 tests, 0 failed. `npx tsc --noEmit`, `npm run lint` and `bash tools/scripts/validate-docs.sh` are clean.
- **The evidence for the boxes** is in the describe block "Refilling a shape on the layer of its tone does not read the page (TASK-0088)" in `__tests__/draw.test.ts`, and in the `heldVerdict` tests in `__tests__/plan.test.ts`. They cover the single `deleteElements` call, the numbers it gets, a number that points at the user's stroke, each field of the check, a refused call, too many runs, the released elements and the log line.
- **Tried once and put back:** with the call to `checkOldNumbers` taken out, 12 tests failed. Among them was "reads the page, and keeps the user's stroke, when a number of the lasso points at it in the note's file".
- **Every other reason for 'unsure'** still reads the page. The tests of [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] for them pass unchanged.
- **Two older tests were changed.** The `heldVerdict` test that expected 'unsure' for old tone held with the user's things now expects the new answer. The test of the device log line for the lasso held a stroke of the user's, so it now refuses the first lasso to reach the line it checks.

### Decisions where this note said nothing
- **The limit of runs is 8,** which is at most 16 `getElement` calls.
- **When the closed selection does not go away,** no mark is asked for and the page is read, as for a failed check.
- **The new answer is given only when something held is not Tone Fill's tone on the tone's layer.** A nearby mark of Tone Fill's that cannot be copied, with nothing of the user's in the lasso, still reads the page.
- **The points are compared within 1 px,** because the device may round a point to a whole pixel between the two readings.

## Outcome

When the lasso holds old tone among the user's things, the plugin checks the old numbers with `getElement` and deletes them with one `deleteElements` call, without reading the page. On the tablet the same refill takes 12.8 s in place of 20.4 s (1.0.17, 2026-12-23).

## Handoff

**2026-12-23, 10:20. Everything in the Definition of Done is met.** The task stays `doing` only because [[TST-0012-Faster-Fill-On-Device]], the tablet check of the whole feature, has not been walked.

## Close-out, 2026-12-24
[[TST-0012-Faster-Fill-On-Device]] was walked on 2026-12-24 (step 6 on 128 lines, not about 2,000).
