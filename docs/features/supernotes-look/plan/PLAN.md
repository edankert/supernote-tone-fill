---
type: "[[plan]]"
title: "Supernote's look and the help page: delivery plan"
status: active
owner: user:edwin
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
implements: ["[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"]
related: ["[[FEAT-0008-Tone-Fill-1-0-1]]"]
---

# Supernote's look and the help page: delivery plan

## Delivery sequence
1. **The title bar and the message band** ([[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]). The shared files come first, then `App.tsx` uses them.
2. **The "?" and the help page** ([[TASK-0093-The-Question-Mark-And-The-Help-Page]]). The "?" stands in the band of step 1.
3. **One build with both** ([[TASK-0094-The-New-Look-Runs-On-The-Tablet]]), so Edwin looks once.

## Risk scan (2026-12-23)
No new package, permission, native code or setting. The help page adds pictures made of many small views; they are made only when the page opens.
