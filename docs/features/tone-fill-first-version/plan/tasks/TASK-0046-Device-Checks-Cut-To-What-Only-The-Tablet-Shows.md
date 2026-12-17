---
type: "[[task]]"
id: TASK-0046
title: "The device checks keep only the steps the tablet alone can show"
status: doing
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
- [ ] Each of TST-0002 to TST-0005 has the `command:` that runs the unit tests (as TST-0001 does) and a `hand_steps` list holding only its device steps, in the form `TESTING.md` gives.
- [ ] Every step not in `hand_steps` says on its own line why: "Same as step N" for a duplicate, "Covered by the unit test '<title>'" (the title as it is in `__tests__/`), or "Retired: Repeat tone was removed (TASK-0026)". Each cited test was opened, and its assertions check what the step looks at; a step whose test does not is kept in `hand_steps`.
- [ ] A unit test checks that a second fill with Old tone on Keep leaves the first fill's marks and adds the new ones (TST-0002 step 11), using a fake of `src/supernote.ts` or the pure functions behind it.
- [ ] `python3 tools/scripts/run-tests.py --filter TST-0002` (and 0003, 0004, 0005) runs the command and reports it passing.
- [ ] `npx jest --runInBand`, `npx tsc --noEmit` and eslint pass; `bash tools/scripts/validate-docs.sh` passes.

## Steps
- [ ] Verify each step's verdict from the survey of 2026-12-17 against the tests themselves.
- [ ] Rewrite the four notes; add the Keep test.
- [ ] Run the commands above.

## Notes
- The survey's verdicts (step by step) are in the session of 2026-12-17; the device steps it found with nothing on record are TST-0002 steps 10, 12, 20 (with 28), 22, 26, 32 and 47, TST-0004 step 7 (Along in a band) and TST-0005 step 16 (Edge tone pages fit).
