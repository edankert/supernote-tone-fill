---
type: "[[task]]"
id: TASK-0104
title: "The screen always closes after Fill"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"I don't want the screen to stay open in any case, this looks extremely strange, either close with a warning that needs to be okayed ... or just close because there is nothing that can be done to fix this on the screen where you are and you don't know what it looks like, having no undo is not such a big deal either. The outline on the tone layer should be identified when bringing up the screen that is when the user can go back and change it!\"", "Edwin, 2026-12-28: \"In reality we always want to close after a fill, I don't expect we need to use that dialog.\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]", "[[TASK-0101-The-Screen-Says-When-Undo-Or-Old-Tone-Is-Lost]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# The screen always closes after Fill

After Fill the plugin's screen always closes, so the user sees their page. Until now it stayed open after some fills, with a sentence about what happened. Edwin finds that strange: nothing on that screen can mend it, and it hides the page.

Edwin's words are in `source`. The warning about an outline on the tone's layer stays where it is: on the screen when it opens, before Fill ([[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]).

## The rule
1. **The screen closes after every fill,** also when the fill fails or draws only a part.
2. **Nothing is said after a fill,** neither on the screen nor in a dialog. What went wrong goes to the device log, with its reason.
3. What stops a fill before "Fill" is pressed stays on the screen as it is now.

A first version of this note had a box with "OK" for a fill that went wrong. Edwin, 2026-12-28: "In reality we always want to close after a fill, I don't expect we need to use that dialog."

## What changes in the code
- `App.tsx`: closes the screen when the fill ends, however it ends. The word "Close" in place of "Cancel" goes.
- `src/plan.ts`: `closesAfterFill` goes, and so do `fillMessage` and the sentences that only a screen after a fill used, unless the device log needs one. The undo way `unsure` goes. Closing the selection a second time stays.
- `src/supernote.ts`: every ending of a fill that is not as asked leaves a line in the device log with the reason.
- The README, the help page and the notes say what happens now.

## Definition of Done
- [x] The screen closes after every ending of a fill, each ending with a test in `__tests__/screens.test.tsx` or `__tests__/draw.test.ts`. Evidence: 'closes when %s (TASK-0104)' runs eleven endings, and two more tests cover a fill that throws and a screen that cannot be closed.
- [x] Every fill that did not go as asked leaves its reason in the device log, with tests. Evidence: the endings in `__tests__/draw.test.ts` check the log lines, and 'closes after a fill that failed, logs why and says nothing on the screen' checks the screen's own line.
- [x] No text or code says any more that the screen stays open after a fill. Evidence: a search of the README, `App.tsx`, `src`, the acceptance tests and the feature notes. Past task notes, test evidence and one replaced decision in FEAT-0015 still record the old behaviour.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: 2026-12-28, 22 suites and 1088 tests, all passing at normal speed; `npx tsc --noEmit` and `npm run lint` reported nothing.
- [ ] On the tablet: the screen closes after a fill with handwriting on the tone's layer inside the shape (ISS-0006).

## Outcome
The screen now closes after every fill, also after one that throws, and says nothing. Nothing was tried on a tablet.

- `App.tsx` waits for the close, then frees the Fill button. A close that fails is logged.
- What went wrong is in the device log: the last "fill:" line of a fill, the "stopped by an error" line, or the line "screen: the fill failed".
- A selection that does not close is closed once more. A second refusal is logged, and the fill counts as drawn.
- The sentences after a fill are removed, with the undo way `unsure`, the word "Close" and the sentence on how long the tablet slept.

On 2026-12-28 the full `npm test` passed: 22 suites, 1088 tests, `tone.test.ts` included.

## Handoff
- **Done, 2026-12-28:** code, tests and texts, in build 1.0.30.
- **Next:** Edwin tries a Replace on 1.0.30 with a handwritten word on the tone's layer inside the shape; the screen must close by itself. Then ISS-0006 is fixed, a change note is written, and review round two of FEAT-0009 and FEAT-0013 follows.
- **Set aside:** a dialog with "OK" after a fill that went wrong. Edwin's words are under "The rule".
