---
type: "[[change]]"
id: CHG-20261230-Going-Back-Keeps-Your-Place
title: "Going back shows the main page where you left it"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Comic Panels session, 2026-12-30, passed on by it: on the screen layout and on scrolling"]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0118-Every-List-Stands-At-The-Right-Place]]"]
---

# Going back shows the main page where you left it

## Summary
Someone who scrolls down the main page, opens a page from a row and goes back finds the main page where they left it. Before, it stood at its top again. It is in the code, and in no build yet: the published 1.1.0 goes back to the top.

## What a user sees
- Tone, Shading, Shadow, Layer and Help still open at their top.
- Shape tone and Edge tone start at the top each time they are opened from the note.
- On the Layer page the box for a new layer's name can be scrolled above the keyboard, if the tablet tells plugins that its keyboard is open. Nobody knows yet whether it does.

## Verification
- [[TST-0001-Unit-Tests]]: 1253 tests, 0 failed.
- Not seen on the tablet yet.

## Impact
The owner's other plugins copy `src/ListWindow.tsx` from this repo. `src/KeyboardRoom.tsx` is a new copy from Comic Panels.
