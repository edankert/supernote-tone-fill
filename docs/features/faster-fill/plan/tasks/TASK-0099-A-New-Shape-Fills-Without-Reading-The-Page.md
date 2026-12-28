---
type: "[[task]]"
id: TASK-0099
title: "A new shape fills without reading the whole page first"
status: done
phase:
owner: unassigned
created: 2026-12-24
updated: 2026-12-28
source: ["Found in the tablet's log of Edwin's walk on 1.0.27, 2026-12-24", "Edwin, 2026-12-23: \"yes, Fill itself should be faster too\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: ["[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]"]
blocks: []
related: ["[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A new shape fills without reading the whole page first

Filling a new shape on a page that has tone elsewhere takes about 2 to 4 seconds longer than needed. With Old tone on Replace the plugin lassos the area on the tone's layer to look for old tone. When nothing lies there, the Supernote answers `lassoElements` with `false`. The plugin took that as a refused call and read the whole page to be sure. After this task it takes it as "nothing there".

## Definition of Done
- [x] `lassoElements` answering `{success: true, result: false}` counts as a lasso that holds nothing. The page is not read, nothing is removed, and the fill goes in as a sticker.
- [x] Any other refusal (an error, no answer, another result) still makes the plugin read the page.
- [x] A test on the stand-in Supernote shows it, and fails on the old code.
- [x] On the tablet: a fill of a new shape on a page with tone elsewhere logs "from the lasso, 0 items held" and no `getElements`. Evidence: Edwin's fill on 1.0.29 (versionCode 48), 2026-12-28, 10:38:35 to 10:38:40, on the layer "Tone" the page already had. `lassoElements` answered `false`, the next line is "replace: from the lasso, 0 items held, 0 tagged, 0 to remove", and there is no `getElements` in the fill.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 2026-12-24, 22 suites, 1,056 tests, 0 failed.

## Notes
- **On the tablet, 2026-12-28:** 120 lines took 5.6 s, "undo works". The formula the screen uses gives 5.5 s. On 1.0.27 fills of 18 and 41 strokes took 8.3 and 8.2 s. The build was 1.0.29, which holds this fix and [[TASK-0100-A-New-Layer-Is-Open-Before-The-Sticker]]. That there was tone elsewhere on the page rests on Edwin doing the step as asked; the log cannot show it, because the page is no longer read.
- Not answered by the log, still asked of Edwin: whether the tone on the page equals the two preview boxes (TASK-0078), and whether a tap on the sample closes the open Pattern list (TASK-0069).
- **Seen five times on 1.0.27, 2026-12-24** (13:42:59, 13:44:40, 13:47:00, 13:54:37, 14:13:00). Each time the page was read and held no old tone in the area. 18 strokes took 8.3 s, of which `getElements` 1.7 s and the points of 1,964 strokes elsewhere on the page 1.8 s. The screen had said about 5 s.
- **What is assumed:** `false` means that nothing lies in the rectangle. The SDK's text says only "update failed". Straight after it the Supernote answers that there is no selection (code 904), which fits. Replace only removes marks that lie wholly inside the lasso's rectangle (`toneElementsToRemove`, `lassoRectForArea`), so a long stroke that merely crosses it is left alone on both routes. If `false` ever came with old tone in the area, the old tone would stay under the new. Nothing would be lost, and undo would take the new tone away.
