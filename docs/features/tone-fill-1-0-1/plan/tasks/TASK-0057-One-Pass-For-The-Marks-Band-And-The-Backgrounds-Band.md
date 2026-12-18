---
type: "[[task]]"
id: TASK-0057
title: "The band for the marks and the band for the background are found in one pass"
status: backlog
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]"]
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---
# The band for the marks and the band for the background are found in one pass

With Shade White and Background Dark grey, Edge tone works out the band beside the line twice: once for the marks and once for the background. On a page-long line that took 58.7 s on the tablet instead of 29.5 s. After this task the band is worked out once, and both bands come out of that one pass. This is fix (2) of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]].

Nothing on the page changes: the marks and the background are the same as in 1.0.0, cell for cell.

## Why there are two bands today
The marks and the background can follow different rules at the ink, the drawn line itself. White marks stay off the ink, and a Dark grey background goes under it (`backgroundUnderInk` in `src/plan.ts`, [[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]). So the 'band' piece in `workOutAny` (`src/plan.ts`) calls `edgeGroundOf` twice, once with `underInk` true and once false. Everything else is the same in both calls: the grid, the sweeps that find each cell's nearest piece of line, the free ends, the enclosed areas and the share at each cell. Only the cells at the ink differ.

## Definition of Done
- [ ] `findEdgeGround` in `src/tone.ts` (through `edgeGroundOf` in `src/plan.ts`) can give the ground for `underInk` true and for false from one run of the sweeps. The 'band' piece uses that call when the background has a band of its own (`backgroundUnderInk` is not null), and the single call otherwise.
- [ ] A jest test shows both grounds from the one pass are the same as two separate calls give: the same band cells, the same nearest piece at each cell, and shares equal to 1e-9. It runs for Form and Cast, Width Narrow and Wide, and an open and a closed line.
- [ ] The one pass on the page-long test line (1594 points) takes well under twice the time of one band on the Mac. The two times are written in Notes.
- [ ] **The area too, if the same holds.** The 'area' piece also calls `insideOf` twice when Shape tone's background has an area of its own. If those two areas also differ only at the ink, they come from one pass in the same way, with the same kind of test. If they differ in more than that, Notes says how, and the area keeps its two calls.
- [ ] Breaking the one pass once (for example giving the background the marks' ink rule) makes a test fail. This is tried once, put back, and written in Notes.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [ ] Read `findEdgeGround` and find where `underInk` is first read. Everything before that point runs once.
- [ ] Give the function a way to return both grounds, and use it in `workOutAny`, case 'band'.
- [ ] Write the equality test first, against today's two calls, then change the code.

## Notes
- **This lands before [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]].** That task copies the band into Kotlin. If this task lands first, the Kotlin copies the one-pass version and the rule is written once ([[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], "How this feature relates to FEAT-0008").
- Files: `src/tone.ts` (`findEdgeGround`, maybe `findInside`), `src/plan.ts` (`edgeGroundOf`, `workOutAny`), `__tests__/tone.test.ts`, `__tests__/plan.test.ts`.
