---
type: "[[change]]"
id: CHG-20261230-A-Dialog-Says-When-A-Fill-Went-Wrong
title: "A dialog says when a fill went wrong"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, card ddeca4ee14db on ISS-0007: \"Yes, show the dialog when a fill fails or draws only a part\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0120-A-Dialog-Says-When-A-Fill-Went-Wrong]]", "[[ISS-0007-Nothing-Is-Said-When-A-Fill-Fails]]"]
---

# A dialog says when a fill went wrong

## Summary
When a fill fails, draws only a part or leaves something undone, the Supernote's own dialog now says so over the note. Before, the screen closed and nothing was said. The published 1.1.0 still says nothing.

## What a user sees
- The screen closes after every fill, as before. After a fill that worked there is no dialog, also when undo was lost.
- The dialog has one sentence or two, such as "Only part of the tone was drawn.", with "Close" and "Open again".
- "Open again" brings the screen back with the same outline and choices, so Fill can be tapped again.
- When the dialog cannot be shown, its text stands as a warning on the screen the next time Tone Fill opens.

## Verification
- [[TST-0001-Unit-Tests]]: 1340 tests, 0 failed.
- Not seen on the tablet yet. What "Open again" does there after a close is not measured.

## Impact
The README says it in step 5 of the steps for use.
