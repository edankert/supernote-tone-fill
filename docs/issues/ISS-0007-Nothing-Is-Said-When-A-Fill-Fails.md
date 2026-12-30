---
type: "[[issue]]"
id: ISS-0007
title: "When a fill fails or draws only a part, the screen closes and nothing says so"
status: fixed
phase:
owner: unassigned
created: 2026-12-28
updated: "2026-12-30"
source: ["The Comic Panels session, 2026-12-28, passing on Edwin's words: \"make sure the dialog is communicated to the other plugins too\"; the rule is in supernote-plugins-common, docs/reference/REF-0008"]
reported_by: "agent"
question: ""
severity: low
component: "App.tsx, src/supernote.ts"
related: ["[[TASK-0104-The-Screen-Always-Closes-After-Fill]]", "[[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
tasks: ["[[TASK-0120]]"]
---

# When a fill fails or draws only a part, the screen closes and nothing says so

## Problem
Tone Fill's screen closes after every fill. When the fill failed or drew only a part of the marks, the user sees the page and no reason. The reason is only in the device log.

## The rule for every plugin
The shared design rules (REF-0008 in `supernote-plugins-common`) say since 2026-12-28: the screen closes after every run, and the Supernote's own dialog says over the note when the run did not do what the screen promised. That means nothing was changed, only a part was done, or it failed. After a run that worked there is no dialog, also when undo cannot take it back.

The call is `PluginManager.closePluginView()` first, then `NativeUIUtils.showRattaDialog(text, 'Close', 'Open again', false)`.

## What was open
1. **Edwin's word for Tone Fill.** On 2026-12-28 Edwin said here: "In reality we always want to close after a fill, I don't expect we need to use that dialog." [[TASK-0104-The-Screen-Always-Closes-After-Fill]] follows that. The rule for every plugin says otherwise for a run that failed.
2. **Whether the dialog shows right after the screen has closed: yes.** Comic Panels 0.0.47 called it 1 ms after the close on an A5 X2, 2026-12-29, and its left button answered `false` (REF-0008 in `supernote-plugins-common`). What the right button, "Open again", does after a close is not measured.

Edwin said yes on 2026-12-30 (see "Decision record"). [[TASK-0120-A-Dialog-Says-When-A-Fill-Went-Wrong]] built it on 2026-12-30, with tests for every ending. The dialog has not been seen in Tone Fill on a tablet yet. Version 1.1.0 does not change.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> Should Tone Fill show the Supernote dialog when a fill fails or draws only a part?
> → Accept — option 1: Yes, show the dialog when a fill fails or draws only a part (proposed)
