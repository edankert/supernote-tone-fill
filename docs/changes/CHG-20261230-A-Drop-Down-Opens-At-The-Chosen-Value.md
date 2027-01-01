---
type: "[[change]]"
id: CHG-20261230-A-Drop-Down-Opens-At-The-Chosen-Value
title: "A drop-down list opens at the chosen value"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["The Comic Panels session, 2026-12-30"]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0119-The-Drop-Down-Opens-At-The-Chosen-Value]]"]
---

# A drop-down list opens at the chosen value

## Summary
An open drop-down list always shows the value that is chosen, and closes when the tablet is turned. Before, a chosen Layered or Strokes could be out of sight on a Nomad held sideways, and a list that was open during a turn could land outside the screen. It is in the code, and in no build yet.

## What a user sees
- A list that is longer than its space shows "▼ More below" while a choice is hidden.
- Where the whole list fits, nothing changes.

## Verification
- [[TST-0001-Unit-Tests]]: 1289 tests, 0 failed.
- Not seen on the tablet yet.

## Impact
`src/DropDown.tsx` is a copy shared with the owner's other plugins, and now also needs `src/geometry.ts`.
