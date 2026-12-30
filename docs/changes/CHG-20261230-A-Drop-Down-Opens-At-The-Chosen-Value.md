---
type: "[[change]]"
id: CHG-20261230-A-Drop-Down-Opens-At-The-Chosen-Value
title: "A drop-down list opens at the chosen value"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session and passed on by it: \"Let's not change the screen layout (for the other plugins) if we don't really have to for now but create a separate feature in the different plugins to look at that for later releases. (but can you make sure the scrolling works correctly ... scrolls to the right location for all the pages, not just the plugin main pages.\""]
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
`src/DropDown.tsx` is a copy shared with Edwin's other plugins, and now also needs `src/geometry.ts`.
