---
type: "[[task]]"
id: TASK-0108
title: "The review of the drop-downs, and what it finds"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, reword the source line and start the reviews\""]
parent: "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The review of the drop-downs, and what it finds

## What
Two reviewers who did not write the code check [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]] against its notes and its code. What they find in the code of the drop-downs is fixed here, before the feature closes.

## Done when
- [ ] Round one is recorded in the feature's note.
- [ ] Each defect found in this feature's code is fixed with a test that fails on the old code, or the note says why it stays.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run, when code was changed.
