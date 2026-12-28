---
type: "[[task]]"
id: TASK-0107
title: "The review of the sample from your own drawing, and what it finds"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, reword the source line and start the reviews\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The review of the sample from your own drawing, and what it finds

## What
Two reviewers who did not write the code check [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] against its notes and its code. What they find in the code of the sample is fixed here, before the feature closes.

## Done when
- [ ] Round one is recorded in the feature's note.
- [ ] Each defect found in the sample's code is fixed with a test that fails on the old code, or the note says why it stays.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run, when code was changed.
