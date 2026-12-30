---
type: "[[task]]"
id: TASK-0119
title: "A drop-down list opens at the chosen value, and closes when the tablet is turned"
status: backlog
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session and passed on by it: \"Let's not change the screen layout (for the other plugins) if we don't really have to for now but create a separate feature in the different plugins to look at that for later releases. (but can you make sure the scrolling works correctly ... scrolls to the right location for all the pages, not just the plugin main pages.\""]
parent: "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"
effort: "S"
due: ""
depends: ["[[TASK-0118-Every-List-Stands-At-The-Right-Place]]"]
blocks: []
related: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A drop-down list opens at the chosen value, and closes when the tablet is turned

## What
Two faults of an open drop-down list, both in the shared file `src/DropDown.tsx`:
- On a Nomad held sideways the Pattern list shows 5 of its 6 choices in Shape tone, and 5 of 7 in Edge tone. A chosen Layered or Strokes is out of sight until the user scrolls. Found in [[TASK-0118-Every-List-Stands-At-The-Right-Place]].
- A list that is open while the tablet is turned can be drawn outside the screen. Found in [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]].

## How
Drawing Guides writes this file first and has mended both in its working copy on 2026-12-30 (its TASK-0176, TASK-0178 and TASK-0179), not committed yet. Copy `src/DropDown.tsx` and `__tests__/dropDown.test.tsx` when that session says they are done, and write the new hashes in `__tests__/shared-files.test.ts`. The new file also imports `geometry.ts`, which Tone Fill has.

## Definition of Done
- [ ] Both files are the same as in Drawing Guides, and their hashes are in `__tests__/shared-files.test.ts`.
- [ ] In all six windows every drop-down shows its chosen value when it opens. The two exceptions in `__tests__/smaller-screens.test.tsx` are gone.
- [ ] An open list closes when the tablet is turned.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
