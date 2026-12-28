---
type: "[[change]]"
id: CHG-20261228-The-Screen-Closes-After-Every-Fill
title: "The screen closes after every fill and says nothing"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"In reality we always want to close after a fill, I don't expect we need to use that dialog.\""]
commit: "5725529"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]"]
features: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0104-The-Screen-Always-Closes-After-Fill]]", "[[TASK-0101-The-Screen-Says-When-Undo-Or-Old-Tone-Is-Lost]]"]
---

# The screen closes after every fill and says nothing

## Summary
Since build 1.0.30 the plugin's screen closes after every fill, also after one that fails. Before, it stayed open with a sentence when undo was gone, when the tablet had slept, or when something went wrong.

## What a user sees
- **After "Fill"** the page is always back, without a message. A fill that failed shows only on the page.
- **Before "Fill"** nothing changes. The band still says when the outline is on the tone's layer and Replace can't be undone.
- **The word "Close"** no longer takes the place of "Cancel".

## What changes behind it
- What went wrong is in the device log, with its reason.
- Closing the selection, which adds the undo step, is tried a second time when the Supernote refuses it.
- When Replace has removed the old tone and the new tone cannot be drawn, the note is still reloaded and the user's own layer opened again.

## Verification
- `npm test`: 22 suites, 1088 passed; `npx tsc --noEmit` and `npm run lint` clean ([[TST-0001-Unit-Tests]]).
- On the tablet, 2026-12-28: a Replace with a handwritten word in the shape ([[TST-0008-Undo-A-Fill-On-Device]], Evidence).

## Impact
Risk scan: no new dependency, environment variable, path or long step.
