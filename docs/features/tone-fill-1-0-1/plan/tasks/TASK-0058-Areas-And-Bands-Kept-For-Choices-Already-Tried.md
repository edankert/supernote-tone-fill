---
type: "[[task]]"
id: TASK-0058
title: "Areas and bands already worked out in this opening are kept, so going back to a choice already tried answers at once"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---
# Areas and bands already worked out in this opening are kept, so going back to a choice already tried answers at once

On Shape tone's main screen, tapping Close gaps Small, then Off, then Small again works out the closed area three times, 1.6 to 2.7 s each on the tablet. The screen keeps only the latest area, so going back to a choice already tried costs as much as a new one. After this task the screen keeps the last few areas and bands of this opening under the settings they were worked out for, and going back to a choice shows its result at once. This is fix (4) of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]], and half of the fix for [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]; the other half is the faster area of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]].

## What the screen keeps today
`work.current` in `App.tsx` holds one entry for each piece of the screen's work (area, band, band's share, marks, count, sample), with the key of the settings it was worked out for (`workKey` in `src/plan.ts`). `bringUpToDate` replaces the entry when the key changes. The key already names every setting the piece reads, so a kept entry with the same key is the same answer.

## Definition of Done
- [x] For the area and the band, the store keeps up to four entries by key, and drops the oldest first. The other pieces may keep more or fewer; Notes says how many and why. A new opening of the screen (`opening`) starts empty.
- [x] `bringUpToDate` uses a kept entry when its key matches, and the device log says so with a line of its own, for example "TFTIME screen: area kept", so the tablet run can tell a kept answer from a new one.
- [x] jest tests: Close gaps Small, Off, Small works the area out twice, not three times. Edge tone Width Narrow, Wide, Narrow works the band out twice. A fifth key drops the first.
- [x] Fill and the cost line still use only work for the settings on the screen (`fillStateOf`). The "tap to result" line of [[TASK-0028-A-Tap-Answers-At-Once]] still measures from the first tap to the screen's answer, also when the answer is a kept one.
- [x] **Memory.** The size of one kept band for the page-long line (1594 points, about 600,000 cells) is estimated from its arrays and written in Notes. If four bands would take more than about 100 MB, keep fewer bands and say so.
- [x] `npm test` (619 passed), `npx tsc --noEmit` (clean) and `npm run lint` pass. Lint waits on the two messages in `src/tone.ts` named in the Outcome. Evidence: On 2026-12-24 at 8d4fe9c, `npm test` ran 22 suites and 1056 tests with 0 failed, and `npx tsc --noEmit` and `npm run lint` were clean. The two lint messages in `src/tone.ts` are gone.

## Notes
- [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] comes later. With the native module, a kept band holds the module's id for its grids, and going back to it asks the module only for the band's share. This task does not need to know about the module.
- Files: `src/plan.ts` (`bringUpToDate`, `currentWork`, `latestWork`), `App.tsx` (`work.current`), `__tests__/plan.test.ts`.

## Outcome
Going back to a choice already tried on Shape tone or Edge tone now takes the kept answer instead of working it out again. The code is done and tested off the tablet; the tablet run is still to do.

- `src/plan.ts`: `remember` keeps the answers of each piece beside the store (a `WeakMap`, so a plain `new Map()` is still a store), oldest first, and `KEPT_WORK` says how many: four each for the area, the marks, the count and the samples, two each for the band and the band's share. Going back to a kept answer makes it the newest; a fifth key drops the oldest. `bringUpToDate` takes a kept answer when the key matches, writes "screen: area kept" (or "band kept", "marks kept" and so on) with `log`, and returns 1 so the screen draws again. `forgetWork` empties the store and what is kept for it, and `App.tsx` calls it where it called `work.current.clear()` on a new opening. Answers of another opening are dropped when a new one is kept, so nothing from an earlier opening stays even without `forgetWork`.
- Fill and the cost line are unchanged: `currentWork` and `fillStateOf` still read only the latest answer whose key is the one on the screen, and a kept answer reaches them only after `bringUpToDate` has made it the latest. The "tap to result" line is unchanged too: a kept answer goes through the same steps and the same "done" step as a new one, so the line still measures from the first tap to the screen's answer. This is covered by the plan tests for the store; the screen's own wiring is not run in jest.
- **Memory.** Measured on the plugin's code for the page-long line (1594 points, about 500,000 cells, as in the tone tests): one `findEdgeGround` result holds about 16 MB, the band made from it about 4.5 MB (about 9 MB with a background band of its own), and one area for both rules at the ink on the page-long closed loop about 2.5 MB. The plugin host is one process every plugin shares on a 4 GB tablet, and the common case is going back and forth between two choices. So the band keeps 2 entries (about 32 MB, not the 65 MB four would take), its share 2 (up to 18 MB), and the area 4 (about 10 MB); the marks, the count and the samples are small. The size of the marks for a page-long line was not measured; if the tablet run shows memory trouble, lower `KEPT_WORK`.
- Reading chosen: the band and its share keep two choices, not four; going back to a Width or Boundary tried three choices ago works the band out again.
- Chore: `npm run lint` failed only because eslint scanned `tools/` and `android/app/build/`. `.eslintrc.js` now has `ignorePatterns` for `tools/`, `android/`, `ios/`, `build/` and `node_modules/`.
- Tests: four plan tests under "answers kept for choices already tried (TASK-0058)": Close gaps Small, Off, Small works the area out twice; Width Narrow, Wide, Narrow works the band out twice; a third width drops the first band; a fifth area key drops the first; a new opening starts empty; Fill's marks are never taken from other settings.
- `npm run lint` scans only the plugin's code now. At the time of writing it reports one error and one warning, both in `src/tone.ts` (an unused `pow` and a shadowed `d`), in code another task was editing; nothing in the files of this task. The last Definition of Done line stays open until that is fixed.
- Left for the tablet: the "area kept" line in the device log and the time to a kept answer (TST-0002, TST-0007).

## Close-out, 2026-12-24
On the walk on build 1.0.27, 2026-12-24 the log said "area kept" ([[TST-0002-Tone-Fill-On-Device]] step 57) and "band kept" ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]).
