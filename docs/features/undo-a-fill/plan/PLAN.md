---
type: "[[plan]]"
title: "Undo a fill with one tap: delivery plan"
status: active
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
implements: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
related: ["[[FEAT-0008-Tone-Fill-1-0-1]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# Undo a fill with one tap: delivery plan

## Delivery sequence
The order across all of 1.0.1 is in FEAT-0008's `plan/PLAN.md`, "Implementation order". This feature's part of it:
1. [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]: a fill goes on the page as one sticker, with the old way as the fallback.
2. [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]: Replace takes old tone away with a lasso first.
3. [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]: the tablet run, in the 1.0.1 sitting of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]].
4. Close-out: a change note, the independent review, and [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]] updated with what the tablet showed.

## Dependencies
- **Hard:** [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]] (the tag the lasso check reads) and [[TASK-0059-No-New-Layer-On-A-Full-Page]] (the layer rule) before step 1. Step 1 before step 2. Both before step 3.
- **Soft:** [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] changes the screen's work, not `drawTone`, so it does not meet this feature in the code.

## Open questions
- The one in [[FEAT-0009-Undo-A-Fill-With-One-Tap]], "Open questions". It is asked only if the tablet refuses a large sticker.
