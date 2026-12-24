---
type: "[[task]]"
id: TASK-0099
title: "A new shape fills without reading the whole page first"
status: doing
phase:
owner: unassigned
created: 2026-12-24
updated: 2026-12-24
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
- [ ] On the tablet: a fill of a new shape on a page with tone elsewhere logs "from the lasso, 0 items held" and no `getElements`.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 2026-12-24, 22 suites, 1,056 tests, 0 failed.

## Notes
- **Handoff, 2026-12-24.** Done: the fix and its test, committed in ff578d0; build 1.0.28 (versionCode 47), md5 `1c1b1843706644c464dd0b902f8831e5`, is in `MyStyle`; pushed, CI green on 8d4fe9c. Waiting for Edwin: install 1.0.28, connect USB, and on a page that already has tone fill a new shape elsewhere with Old tone on Replace. Next: read the log for "from the lasso, 0 items held" and no `getElements`, tick the tablet box, set this task done and clear the focus. The log recording of the walk has ended, so start a new one, or read `adb logcat -d -v time | rg TFTIME` within a minute or two of the fill. Set aside: closing the screen after a fill that empties undo, which Edwin wants kept for later: "a future version we might want to fix that the page stays open" ([[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]). The tasks the walk covered are closed in cb1f763, checked and pushed, CI green. In the same sitting Edwin is asked to compare the tone with the two preview boxes (TASK-0078) and to tap on the sample while the Pattern list is open (TASK-0069). Open questions to Edwin: is there still a note with tone from 1.0.0 or from 1.0.6 or earlier (TASK-0045, TASK-0074); may the tablet be set to the Nomad's screen size for a few minutes (TASK-0065); is 0.7 s for the first area after loading fine, so TASK-0056 can be dropped (TASK-0055).
- **Seen five times on 1.0.27, 2026-12-24** (13:42:59, 13:44:40, 13:47:00, 13:54:37, 14:13:00). Each time the page was read and held no old tone in the area. 18 strokes took 8.3 s, of which `getElements` 1.7 s and the points of 1,964 strokes elsewhere on the page 1.8 s. The screen had said about 5 s.
- **What is assumed:** `false` means that nothing lies in the rectangle. The SDK's text says only "update failed". Straight after it the Supernote answers that there is no selection (code 904), which fits. Replace only removes marks that lie wholly inside the lasso's rectangle (`toneElementsToRemove`, `lassoRectForArea`), so a long stroke that merely crosses it is left alone on both routes. If `false` ever came with old tone in the area, the old tone would stay under the new. Nothing would be lost, and undo would take the new tone away.
