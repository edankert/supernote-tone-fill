---
type: "[[task]]"
id: TASK-0046
title: "The device checks keep only the steps the tablet alone can show"
status: done
phase:
owner: agent
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"I am quite confident we tested all the different scenarios, how come we have now over 90 steps to validate, do they test the same scenarios but with different styles? Can you check to see which ones are duplicates? Also, why do I need to do these tests, can you check which ones can be automated?\"", "Edwin, 2026-12-17, on the proposal to give the four checks the unit tests' command and a list of hand steps: \"yes, go ahead with the rewrite\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The device checks keep only the steps the tablet alone can show

The four device checks, TST-0002 to TST-0005, have 95 steps between them. Read against the unit tests on 2026-12-17, 29 steps repeat another step with only another pattern, angle or light, 2 test Repeat tone, which is gone, and 45 check maths or screen texts a unit test already checks. Only 18 need the tablet, and Edwin has already confirmed 10 of them. After this task each check runs the unit tests as its `command:` and lists in `hand_steps` only the steps a person must do on the tablet, as `tools/instructions/TESTING.md` ("Unit test replacement", "When to remove") allows. No step is deleted.

## Definition of Done
- [x] Each of TST-0002 to TST-0005 has the `command:` that runs the unit tests (as TST-0001 does) and a `hand_steps` list holding only its device steps, in the form `TESTING.md` gives.
- [x] Every step not in `hand_steps` says on its own line why: "Same as step N" for a duplicate, "Covered by the unit test '<title>'" (the title as it is in `__tests__/`), or "Retired: Repeat tone was removed (TASK-0026)". Each cited test was opened, and its assertions check what the step looks at; a step whose test does not is kept in `hand_steps`.
- [x] A unit test checks that a second fill with Old tone on Keep leaves the first fill's marks and adds the new ones (TST-0002 step 11), using a fake of `src/supernote.ts` or the pure functions behind it.
- [x] `python3 tools/scripts/run-tests.py --filter TST-0002` (and 0003, 0004, 0005) runs the command and reports it passing.
- [x] `npx jest --runInBand`, `npx tsc --noEmit` and eslint pass; `bash tools/scripts/validate-docs.sh` passes.

## Steps
- [x] Verify each step's verdict from the survey of 2026-12-17 against the tests themselves.
- [x] Rewrite the four notes; add the Keep test.
- [x] Run the commands above.

## Notes
- The survey's verdicts (step by step) are in the session of 2026-12-17; the device steps it found with nothing on record are TST-0002 steps 10, 12, 20 (with 28), 22, 26, 32 and 47, TST-0004 step 7 (Along in a band) and TST-0005 step 16 (Edge tone pages fit).

## Outcome
- TST-0002 to TST-0005 now run `npm test` as their `command:`. `hand_steps` holds 16 steps of TST-0002 (1, 3, 10, 12, 13, 20, 22, 26, 32, 46, 47, 49 to 53), none of TST-0003, step 7 of TST-0004 and step 16 of TST-0005: 18 of 95 steps, 77 moved off the hand list. TST-0003 has no hand step, so its `hand_steps:` is left out (the validator wants a non-empty list).
- Every step off the list has one line under it: "Same as step N", "Covered by the unit test '...'" or the Repeat tone retirement. Each cited test was opened or its title found in `__tests__/`; no step was deleted and no Evidence line was touched.
- Survey verdicts I changed: TST-0003 step 4 cites the Breaks up test the survey missed ('%s, Breaks up: the full lines of Stops, then dashes and dots toward the light'); TST-0003 step 10 cites the remembered-preset test, not "same as step 9"; TST-0004 step 10 cites the two Strokes tests, because the survey's 'is not a pattern of Shape tone' only checks a list that cannot contain Strokes; TST-0002 steps 16 and 17 cite the Outline fade tests as well as step 39. No step was moved back onto the hand list.
- 2026-12-17, after the review of [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]: steps 19 and 35 of TST-0002 are back in its `hand_steps`, which now holds 18 steps (1, 3, 10, 12, 13, 19, 20, 22, 26, 32, 35, 46, 47, 49 to 53). Both had been moved off because unit tests cover their rules, but the reviewers found that no document records the samples, a tap or the load, open and screen TFTIME lines being read on the tablet, and FEAT-0005's criteria cite those steps for exactly that. The unit tests still cover the rules; the hand steps cover the tablet. So 20 of the 95 steps need the tablet, not 18.
- New test: `__tests__/supernote.test.ts`, "Keep: a second fill of the same outline leaves the first fill's marks and adds the new ones", with its Replace counterpart. It fakes `sn-plugin-lib` (a page of elements, getLayers, getElements, deleteElements, insertElements) and runs the real `drawTone`.
- Results: `run-tests.py --filter` passing for TST-0002, 0003, 0004 and 0005; `npx jest --runInBand` 542 passed in 5 suites; `npx tsc --noEmit` clean; `npx eslint __tests__` clean.
