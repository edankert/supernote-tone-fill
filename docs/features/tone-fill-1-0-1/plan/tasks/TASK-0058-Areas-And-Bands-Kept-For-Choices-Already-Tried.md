---
type: "[[task]]"
id: TASK-0058
title: "Areas and bands already worked out in this opening are kept, so going back to a choice already tried answers at once"
status: backlog
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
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
- [ ] For the area and the band, the store keeps up to four entries by key, and drops the oldest first. The other pieces may keep more or fewer; Notes says how many and why. A new opening of the screen (`opening`) starts empty.
- [ ] `bringUpToDate` uses a kept entry when its key matches, and the device log says so with a line of its own, for example "TFTIME screen: area kept", so the tablet run can tell a kept answer from a new one.
- [ ] jest tests: Close gaps Small, Off, Small works the area out twice, not three times. Edge tone Width Narrow, Wide, Narrow works the band out twice. A fifth key drops the first.
- [ ] Fill and the cost line still use only work for the settings on the screen (`fillStateOf`). The "tap to result" line of [[TASK-0028-A-Tap-Answers-At-Once]] still measures from the first tap to the screen's answer, also when the answer is a kept one.
- [ ] **Memory.** The size of one kept band for the page-long line (1594 points, about 600,000 cells) is estimated from its arrays and written in Notes. If four bands would take more than about 100 MB, keep fewer bands and say so.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] comes later. With the native module, a kept band holds the module's id for its grids, and going back to it asks the module only for the band's share. This task does not need to know about the module.
- Files: `src/plan.ts` (`bringUpToDate`, `currentWork`, `latestWork`), `App.tsx` (`work.current`), `__tests__/plan.test.ts`.
