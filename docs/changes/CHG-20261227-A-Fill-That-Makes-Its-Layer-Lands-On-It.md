---
type: "[[change]]"
id: CHG-20261227-A-Fill-That-Makes-Its-Layer-Lands-On-It
title: "A fill that makes the layer \"Tone\" puts its lines on that layer, not on Main Layer"
status: merged
owner: user:edwin
created: 2026-12-27
updated: 2026-12-27
source: ["Edwin, 2026-12-27: \"Make that change (the first way + the check) in all the other plugins including the drawing guides plugin. And document this in the common plugin project.\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0100-A-New-Layer-Is-Open-Before-The-Sticker]]"]
---

# A fill that makes the layer "Tone" puts its lines on that layer, not on Main Layer

## Summary
On a page without the layer "Tone", the first fill could put its lines on Main Layer, among your own ink. Since build 1.0.29 they land on the new layer.

## What a user sees
- The lines are on "Tone", and your own layer is the open one after the fill.
- When the new layer does not open, the fill draws nothing and says so. The empty layer stays on the page.
- Undo is as before: with your outline on another layer than the tone it takes two taps.

## Verification
- `npm test`: 1065 of 1065 passed; `npx tsc --noEmit` and `npm run lint` clean ([[TST-0001-Unit-Tests]]).
- On an A5 X2, 2026-12-27, build 1.0.29: 126 lines on a new "Tone", undo and redo tried by hand ([[TST-0008-Undo-A-Fill-On-Device]], step 13).

## Impact
Risk scan: no new dependency, environment variable or path. The 1 s wait is not new; it moved to right after the layer is made.
