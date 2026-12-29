---
type: "[[task]]"
id: TASK-0114
title: "Tests notice a wrong page size, and lay out the pages with other settings"
status: doing
phase:
owner: agent:claude
created: 2026-12-29
updated: 2026-12-29
source: ["Review round 1 of FEAT-0017, 2026-12-29"]
parent: "[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]"
effort: "S"
due: ""
depends: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]"]
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tests notice a wrong page size, and lay out the pages with other settings

## What
The plugin works out a fill from the page's own size, but no test fails when it stops doing so. Both reviewers put 1920 × 2560 in its place, and every test they ran still passed. The layout test also leaves out some states of the pages. This task adds the missing tests. The plugin's code changes only if a new test finds a fault.

## Definition of Done
- [ ] A test fails when `readCurrentPage` in `src/supernote.ts` returns another size than `getPageSize` gave.
- [ ] A test on the real screen fails when `App.tsx` works out the fill or the sample from another size than the page's. The page is 1404 × 1872 pixels, with an outline for which the size matters.
- [ ] In `__tests__/smaller-screens.test.tsx` the Nomad and the A5X have a page of 1404 × 1872 pixels.
- [ ] The layout test also lays out the pages with every pattern, Solid too, and with every choice of Shading. One reviewer's own run failed with Solid at all three windows and could not say why; the reason is written here.
- [ ] Each drop-down is opened at the three windows, and its list stays inside the window.
- [ ] The overlap check also reports a text that lies over a control it does not belong to.
- [ ] Each new test was seen to fail with the fault it is for, and that is written here.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
