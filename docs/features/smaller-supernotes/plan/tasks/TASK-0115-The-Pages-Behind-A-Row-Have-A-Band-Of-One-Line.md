---
type: "[[task]]"
id: TASK-0115
title: "The pages behind a row have a message band of one line"
status: backlog
phase:
owner: agent:claude
created: 2026-12-29
updated: 2026-12-29
source: ["Edwin, 2026-12-29, 19:23, said about Comic Panels 0.0.53 and passed on by its session: \"There is no need to make the status section at the top 2 lines for these secundary pages, only the main page should have the 2 lines at the top.\""]
parent: "[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]"
effort: "S"
due: ""
depends: ["[[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]]"]
blocks: []
related: ["[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The pages behind a row have a message band of one line

## What
On the Tone, Shading and Shadow pages the white band under the title bar goes back to one line. Only the main pages, Shape tone and Edge tone, keep room for two lines ([[TASK-0112-The-Band-Has-Room-For-Two-Lines]]). It gives the rows on those pages 26 more in height, which helps most on a Nomad.

Edwin said it about Comic Panels. That session wrote it in REF-0008 of supernote-plugins-common as the rule for every plugin.

## How
`subPageBand` in `App.tsx` passes `lines={1}` to `StatusBand`. The shared file `src/Look.tsx` does not change. This waits for [[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]], which is changing the tests of the same pages.

## Definition of Done
- [ ] The Tone, Shading and Shadow pages have a band of at least 47 high, and both main pages one of at least 73. A test on the real screens checks this and failed before the change.
- [ ] A longer text on those pages still makes the band higher.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
