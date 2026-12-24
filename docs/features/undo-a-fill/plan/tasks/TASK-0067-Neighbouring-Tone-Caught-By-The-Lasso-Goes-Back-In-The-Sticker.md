---
type: "[[task]]"
id: TASK-0067
title: "Tone of a neighbouring fill caught by the lasso goes back in the new sticker, so Replace keeps undo"
status: done
phase: 
owner: unassigned
created: 2026-12-20
updated: 2026-12-24
source: ["Edwin, 2026-12-20: \"The undo functionality is not working, check against the other implementations.\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "M"
due: ""
depends: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]"]
blocks: ["[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]"]
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Tone of a neighbouring fill caught by the lasso goes back in the new sticker, so Replace keeps undo

On 1.0.3 a Replace fill could not be undone. The tablet's log of 2026-12-20 09:47 shows why. The lasso round the area held 1845 items, all with Tone Fill's tag, but the old tone in the area was 1793 marks. The other 52 were tone of a neighbouring fill that reaches into the lasso's rectangle. The check of [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]] then deleted nothing, and the fill took the old way: no undo, and 107 s instead of a few seconds (`insertElements` at 66 ms a mark).

The other plugins use the same rule: delete with the lasso only when it holds exactly the old drawing (supernote-composition-guides and supernote-perspective-guides, `src/supernote.ts`). Their guides rarely lie inside another guide's rectangle. Tone areas lie side by side and inside each other all the time, so the rule fails far more often here.

## The change
When the lasso holds every old mark Replace removes, and everything else it holds is Tone Fill's own tone on the same layer, the fill still goes the sticker way:
1. `deleteLassoElements` takes away all the lasso holds: the old tone and the neighbour's marks.
2. The new sticker holds the new tone and a copy of each neighbour's mark: the same points, pen, colour, width and tag.
3. Undo: the first tap takes the sticker away, so the new tone and the neighbour's copies go. The second tap brings back the old tone and the neighbour's original marks.

Anything else in the lasso keeps today's fallback: a stroke of the user's, another plugin's line, a mark on another layer, an item that is not a straight line or polygon, or an old mark missing from the lasso.

## Definition of Done
- [x] `lassoVerdict` (src/plan.ts) tells three cases apart: exactly the old tone; the old tone plus Tone Fill's own marks from elsewhere (it names them); anything else. Unit tests for each, and for a held item of the user, of another plugin (`fg1|…`), on another layer, and an old mark missing.
- [x] `drawToneTimed` (src/supernote.ts) adds a copy of each extra mark to the sticker's elements, made from what `getLassoElements` gave, with layerNum 0 like every sticker mark (STICKER_LAYER). The copy keeps the mark's points, pen, colour, width and `userData` tag, so a later Replace still knows it.
- [x] The device log's lasso line says how many extra marks went back in the sticker.
- [x] Stand-in tests in `__tests__/draw.test.ts`: a Replace with a neighbour's marks in the rectangle goes the sticker way, the neighbour's marks are on the page afterwards with the same points and tags, and two undos bring back the page as it was. A user's stroke in the rectangle still takes the old way.
- [x] The README's lines on undo with Replace say that the first tap also takes away nearby tone until the second tap.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- If `getLassoElements` does not hand over enough to copy a mark (points, pen, colour, width, `userData`), the change cannot be made safely; then this task reports what is missing and stops.
- A larger sticker may be refused; the fill then takes the old way as today (RISK-0005).

- **What `getLassoElements` hands over.** The tablet log of 2026-12-20 09:47 shows `numInPage` and the tag are there. The SDK's `Geometry` type lists `type`, `points`, `penColor`, `penType` and `penWidth`, and `Element` lists `userData`; that is enough to copy a mark. The tablet has not yet shown that `getLassoElements` fills `penColor`, `penType` and `penWidth` on a held mark. When any of them (or the points or the tag) is missing, the mark counts as one that cannot be copied, the verdict is 'other', and the fill takes the old way with nothing deleted. The log then reads "not exactly the old tone, so nothing is deleted (it holds a mark that cannot be drawn again)".
- Files: `src/plan.ts` (`markCopyOf`, `lassoVerdict` with `kind` and `extras`), `src/supernote.ts` (`makeCopies`, `takeOldToneAway`, `boundsWithCopies`), `__tests__/plan.test.ts`, `__tests__/draw.test.ts`, `README.md`.

## Outcome
Every Definition of Done line is met on the Mac. What only the tablet can show stays for [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]: whether a held mark carries its pen, colour and width, whether the sticker with the copies is accepted at 1845 marks, and whether two taps bring the old tone and the neighbour's marks back.

- `lassoVerdict` now gives `kind`: 'exact', 'with-neighbours' (the old tone plus Tone Fill's own marks on the same layer, `extras` naming their places in the held list) or 'other'. `ok` is true for the first two. Neighbours are told apart by page number only; held items without page numbers give 'exact' or 'other'.
- `drawToneTimed`: after the verdict, and before `deleteLassoElements`, the sticker file is written again with a copy of each neighbouring mark (same points, pen, colour, width and tag, layerNum 0). When that write fails, the lasso is closed and the fill takes the old way with nothing deleted. The sticker's selection box is placed from the new marks and the copies together. The copies are read from the held elements before `recycleAll`.
- The device log's lasso line says how many nearby marks go back in the sticker, and the line after the delete repeats it.
- Tests: 4 new in `__tests__/plan.test.ts` for the three cases, a copy, a mark that cannot be copied, another layer, a held item that is not a line and a missing old mark; 5 new in `__tests__/draw.test.ts` (two undos bring the page back as it was, the log line, a mark that cannot be copied, a neighbour together with a stroke of the user's, the rewrite of the sticker refused, the sticker refused after the lasso took the neighbours).

Readings chosen:
- **Sticker refused after the lasso took the neighbours' marks.** The note does not say. The neighbours' copies are inserted through the note's file on the tone layer before the fill is drawn the old way, so the lasso does not lose them; this empties the undo list like any old-way fill.
- **Extras need page numbers.** Without `numInPage` on every held item the old tone cannot be told from a neighbour, so such a lasso stays 'exact' or 'other'.

## Handoff
- 2026-12-20 11:35: built into 1.0.4 (versionCode 23), in MyStyle on the tablet; pushed, CI green (66ef486). Stays `doing` until the tablet shows it. Next: Edwin tries a Replace next to another fill and a fill with no old tone, then undo; read `adb logcat -d -v time | rg TFTIME` right after each. Look for "go back in the sticker" (worked), "cannot be drawn again" (the lasso gives no pen, colour or width) or a refused sticker. Set aside: keeping the strict "exactly the old tone" rule the other plugins use, because tone areas lie side by side far more often than guides. Open with Edwin: the real-sample proposal for the screen (a 1:1 crop of the area, or the crop beside the made-up scene); nothing filed until he picks.

## Close-out, 2026-12-24
On 1.0.18 the nearby marks went back in the sticker with "undo works" ([[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]], Notes), and [[TST-0008-Undo-A-Fill-On-Device]] step 9 held on the walk on build 1.0.27, 2026-12-24.
