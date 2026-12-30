---
type: "[[change]]"
id: CHG-20261230-Going-Back-Keeps-Your-Place
title: "Going back shows the main page where you left it"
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
Edwin's other plugins copy `src/ListWindow.tsx` from this repo. `src/KeyboardRoom.tsx` is a new copy from Comic Panels.
