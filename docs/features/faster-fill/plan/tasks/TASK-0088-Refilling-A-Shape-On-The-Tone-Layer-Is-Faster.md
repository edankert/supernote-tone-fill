---
type: "[[task]]"
id: TASK-0088
title: "Refilling a shape on the tone layer no longer reads the whole page"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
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
- [ ] A Replace whose lasso holds old tone and something of the user's does not call `getElements` and does not select the area a second time. The old tone goes with one `deleteElements` call.
- [ ] The rule that names old tone (`toneElementsToRemove`, `replaceRule`) is unchanged. Nothing else is ever in the list of numbers: a jest test has the user's pen stroke, another plugin's line, nearby tone outside the area and a mark on another layer in the lasso, under both rules.
- [ ] The first and last number of every run are checked in the file before the delete, as in step 3. When the check does not agree, nothing has been deleted yet and today's way runs from the page reading on, with today's checks and messages. Jest tests: a number that points at the user's stroke, a refused call, too many runs.
- [ ] Taking the check out of the code makes a test fail. Tried once, put back, and written in Notes.
- [ ] Every other reason for 'unsure' still reads the page: no page number, no layer, the same mark twice, points that cannot be read, a refused lasso.
- [ ] The elements `getElement` hands out are released after use.
- [ ] The log has one line that says the page was not read and why, how many old marks and runs there are, and how long the checks took.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: the same refill, with its time in Notes, the outline still there and the old tone gone.

## Notes
- **What cannot be known on the Mac:** how long one `getElement` call takes on a page of 3,600 items. If it is slow, the log line shows it.
- **Why the numbers can be trusted at all:** in every Replace logged so far, the numbers of the held items matched the numbers of the page listing (`compared by numInPage`). The check covers the case where they do not.
- **Times of the refill, 1.0.16, 09:55:** making and sticker 0.6 s, first lasso 1.0 s, `getElements` 6.0 s, points 3.4 s, second lasso 1.1 s, `deleteElements` 2.7 s, making again 1.2 s, `insertElements` 2.6 s, reload 0.7 s.
