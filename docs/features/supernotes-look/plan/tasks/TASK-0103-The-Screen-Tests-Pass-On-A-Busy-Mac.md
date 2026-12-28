---
type: "[[task]]"
id: TASK-0103
title: "The screen tests pass on a busy Mac too"
status: done
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0009 and FEAT-0013, round 1, 2026-12-28, on 2465940", "Edwin, 2026-12-28: \"yes, start the final reviews\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0001-Unit-Tests]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---
# The screen tests pass on a busy Mac too

`__tests__/screens.test.tsx` can fail on a slow or busy Mac and pass on the next run. Three of four reviewers saw it on 2026-12-28, running in macOS background mode: once at least 16 tests failed, once all 25, and later runs passed. The first error was "Exceeded timeout of 5000 ms", on a run without a warm cache.

## Definition of Done
- [x] The cause is known and written here: whether only the time limit is too short, or one slow test also makes the next ones fail. Evidence: see the Outcome.
- [x] The suite passes three times in a row with `--no-cache` in background mode, and a real failure of one test does not make the others fail. Evidence: three runs with `--no-cache` in background mode each passed 25 of 25. A forced failure in one test failed only that test, for both screens where the test runs for both.
- [x] No test expects less than before. Evidence: no expectation was changed or removed.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: on 2026-12-28 the full run had 22 suites and 1077 tests, all passing (`npx jest --maxWorkers=2`, which is what `npm test` runs). `npx tsc --noEmit` and `npm run lint` reported nothing.

## Outcome
The screen tests no longer pull each other down, and three runs without a cache passed.

The cause had two parts:

- The time limit was too short for the first test. On a run without a cache it takes 4.6 to 5.3 seconds on this Mac in background mode, against a limit of 5 seconds.
- One timed-out test then made all the later ones fail. A test that runs out of time goes on running. Its wait inside React's `act()` then overlaps the next test's `act()`, and React warns about "overlapping act() calls". After that the screen stops updating, so every later test times out. A limit of 20, 80 or 200 ms on one test made all 25 fail.

The change is in `__tests__/screens.test.tsx` only:

- The time limit is 60 seconds for every test in the file. It replaces three separate limits of 30 seconds.
- A test that is over stops at its next wait. The next test starts only after that wait has ended.

With the change, the same 20, 80 and 200 ms limits failed only the limited test (2 failed, 23 passed). Forced errors in the middle of three other tests also failed only those tests.
