---
type: "[[task]]"
id: TASK-0108
title: "The review of the drop-downs, and what it finds"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, reword the source line and start the reviews\""]
parent: "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The review of the drop-downs, and what it finds

## What
Two reviewers who did not write the code check [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]] against its notes and its code. What they find in the code of the drop-downs is fixed here, before the feature closes.

## Done when
- [x] Round one is recorded in the feature's note.
- [x] `__tests__/screens.test.tsx` picks from the list of Preset, Pattern, Angle and Reach on the real pages, on each screen that has the row, and checks what each pick sets. It also checks a greyed-out row, a tap outside, the empty Preset box after a change by hand, and Strokes in Edge tone's list only. Each test fails when its row in `App.tsx` is wired wrongly. Evidence: the four tests in "the drop-downs on the real pages" pass, and each row broken in `App.tsx` (no pick, a fixed value, never greyed) failed at least one of them.
- [x] The same file checks the "▼ More below" bar: it shows while part of a row is hidden, has its line along the top across the whole width, and is gone at the end of the list, with empty room of its height under the last row. Evidence: the "▼ More below" test passes on the main screen and the Tone page, and failed with the top line, the full width, the room under the last row, the bar itself, the drag-end reading or the hiding at the end broken in `src/ListWindow.tsx`.
- [x] The text of the Preset row no longer says that one tap sets the three choices, since a pick takes two. Evidence: it now reads "A preset sets Pattern, Hand and Toward the light. Plain keeps the pattern.", and `__tests__/plan.test.ts` passes with it; the README did not repeat the old words.
- [x] The comment above `choiceGroup` in `App.tsx` says which rows are drop-downs as they are: Preset, Angle and Reach have four choices, not more than four. Evidence: it now says that Preset, Pattern, Angle and Reach, with four choices or more, are drop-downs.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run, when code was changed. Evidence: 1106 tests in 22 suites, 0 failed, on 2026-12-28.

## Outcome

A test now fails when one of the four drop-down rows, or the "▼ More below" bar, breaks on the real pages. The Preset row's text no longer says "one tap".