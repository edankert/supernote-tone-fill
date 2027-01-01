---
type: "[[plan]]"
title: "The sample from your own drawing: delivery plan"
status: done
owner: user:edwin
created: 2026-12-20
updated: 2026-12-28
source: ["Chat, 2026-12-20"]
implements: ["[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"]
related: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# The sample from your own drawing: delivery plan

## Delivery sequence
1. [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]: the parts with no screen in them, in `src/plan.ts` with unit tests. Where the window starts, how a drag moves it and keeps it inside the area, how the marks and the user's strokes are cut to it, the sample's texts, and the change to `workOnPage` so the Tone, Shading and Shadow pages work out the whole fill.
2. [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]: `App.tsx` draws the real sample from those parts, falls back to the made-up scene, and handles the drag and the double tap with React Native's `PanResponder`.
3. [[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]: the README's sample paragraphs and the lines of the tablet checks that describe the made-up scenes. It can be written beside step 2, and lands with it.
4. The main session builds the next version with all three tasks in it, and the owner walks [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] in that build's tablet sitting. Its step on drawing during the drag decides whether `SAMPLE_DRAG_REDRAW_MS` stays at 250 or goes to 0.
5. Added on 2026-12-22, when the request was made clear: [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]], then [[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]. They edit the same files, so they are done one after the other, each with its own commit. One build follows after both.
6. Close-out: a change note (the sample changes on both screens), the independent review.

## Dependencies
- **Hard:** [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]] needs [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]. [[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]] describes what [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]] draws.
- **Soft:** [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]] and [[TASK-0060-A-Back-Button-As-Big-As-Close]] also edit `App.tsx`, in other places. Commit each task on its own so a conflict stays small.

## Open questions
- The six in [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]], "Open questions". Each has a default; none blocks the code.
