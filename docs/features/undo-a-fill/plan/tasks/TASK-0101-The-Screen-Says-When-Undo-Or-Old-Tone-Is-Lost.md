---
type: "[[task]]"
id: TASK-0101
title: "The screen says when a fill cost you undo or the old tone"
status: done
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0009 and FEAT-0013, round 1, 2026-12-28, on 2465940", "Edwin, 2026-12-28: \"yes, start the final reviews\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---
# The screen says when a fill cost you undo or the old tone

When the Supernote refuses a step of a fill, the screen can close as if all went well while undo is gone, or stay silent about old tone that was removed. Two independent reviewers found three such cases by making the stand-in Supernote refuse a step. None was seen on a tablet.

## The cases
1. **The selection does not close after the sticker is placed.** Closing it is what adds the undo step. `placeSticker` in `src/supernote.ts` only writes to the log and answers `works`, so the screen closes.
2. **The outline is on the tone's layer, there is no old tone, and the sticker is refused.** `closesAfterFill` in `src/plan.ts` closes the screen because the page warned beforehand. The warning was only about replacing tone, and nothing was replaced.
3. **Replace removed the old tone through the note's file, and the new marks then fail.** The message says only "The tone was not drawn." When no mark can be made at all, `drawThroughFile` throws, so the note is not reloaded either and the page may still show the old tone.

4. **Nearby tone went with the old tone and cannot be put back.** The implementer noticed this one. The message says "Could not remove the old tone, so the new tone was added to it.", though the old tone was removed and it is the nearby tone that is gone.

## Decided afterwards
Edwin, 2026-12-28, on hearing of these cases: "I don't want the screen to stay open in any case […] having no undo is not such a big deal either." So [[TASK-0104-The-Screen-Always-Closes-After-Fill]] replaces what this task says about the screen staying open and about the sentence on undo. What stays from this task: the second try at closing the selection, the report instead of a throw once old tone is gone, and the undo steps in the stand-in. The reasons for lost old tone and nearby tone go to the device log only.

## The change
1. After placing, closing the selection is tried once more after `LASSO_WAIT_MS`. When it is refused again, the fill reports a new undo way, `unsure`: the marks are on the page and in their place. It is handled as `works` is everywhere else (save, layer back, no reload), but the screen stays open and adds "Undo may not take this fill away."
2. `closesAfterFill` closes after a warned fill only when old tone was removed (`removed > 0`).
3. Once old tone is gone, a failure to make or insert the new marks ends in a report and not in a throw, so the note is reloaded and the user's layer opened again. The message is then "The old tone was removed, but the new tone was not drawn. Undo can't bring it back." and the reason. When the reload failed or the user is left on the tone's layer, the existing sentences for that are added.
4. The stand-in Supernote in `__tests__/draw.test.ts` counts opening another layer as an undo step, as the tablet does. The undo tests then show the real number of taps.
5. When nearby tone cannot be put back, the message says "Nearby tone could not be put back" with the reason.
6. The comments on `UndoWay` and `closesAfterFill` say what is true now.

A fill where nothing is refused makes the same device calls, in the same order, as before.

## Definition of Done
- [x] The first three cases behave as described, each with a stand-in test that fails on the code from before. Evidence: the six tests under "a fill that costs undo or the old tone says so (TASK-0101)" in `__tests__/draw.test.ts` that test a refusal failed on the code from before. A seventh, for the lasso path, was written later and fails with the new message taken out.
- [x] The fourth case: the test "says nearby tone is gone, and not that the old tone stayed, when it cannot be put back" failed on the code from before and passes now.
- [x] The stand-in counts a change of layer as an undo step, and the undo tests expect the taps the tablet needs. Evidence: opening another layer in the stand-in now adds an undo step. The undo tests expect 4 taps where they expected 2, and 5 where they expected 3.
- [x] A fill without a refusal makes the same device calls as before. Evidence: the new calls sit only in the branches that follow a refusal. The existing tests of the call order pass unchanged.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: on 2026-12-28 the full run had 22 suites and 1077 tests, all passing (`npx jest --maxWorkers=2`, which is what `npm test` runs). `npx tsc --noEmit` and `npm run lint` reported nothing.

## Outcome
This is what was built first, before [[TASK-0104-The-Screen-Always-Closes-After-Fill]] took the sentences and the open screen out again. The tests named below that read a sentence now check the report or the device log. Nothing was tried on a tablet.

- A selection that does not close is closed once more. When that fails too, the screen says "Undo may not take this fill away."
- A warned fill that removed no old tone keeps the screen open.
- When the old tone is gone and no new mark went in, the screen says so, gives the reason, reloads the note and opens the user's layer again.

What each new test in `__tests__/draw.test.ts` did on the code from before:

- "closes the selection once more when the first close is refused, and keeps undo": failed, because the close was not repeated.
- "says undo may not take the fill away when the selection does not close": failed, because the fill answered `works`.
- "stays open after a warned fill that removed no old tone": failed, because the screen closed.
- "says the old tone is gone, reloads and opens the user's layer", with no mark made or with the insert refused: both failed.
- "adds that the note was not reloaded and that the tone's layer is still open": failed.
- "says the same when the lasso took the old tone and no new mark goes in after it": fails with the new message switched off in `fillMessage`.
- "is one tap on undo when the tone goes on the layer that is open": passes both before and after. It only fixes the tap count in place.

Three tests were added to `__tests__/plan.test.ts`. All three fail with the three new rules taken out of `src/plan.ts`. Two older tests there now set `removed: 0` in their failed report, because a report with removed tone and no new mark now has the new message.

Choices made where the note allowed two readings:

- When the neighbouring tone could not be put back, that reason follows the lost-tone message too.
- The lost-tone message applies however the old tone was removed, by the lasso or through the note's file.
- Any refused second close gives `unsure`, whatever the reason for the refusal.