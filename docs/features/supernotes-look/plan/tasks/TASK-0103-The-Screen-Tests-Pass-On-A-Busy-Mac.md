---
type: "[[task]]"
id: TASK-0103
title: "The screen tests pass on a busy Mac too"
status: doing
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
- [ ] The cause is known and written here: whether only the time limit is too short, or one slow test also makes the next ones fail.
- [ ] The suite passes three times in a row with `--no-cache` in background mode, and a real failure of one test does not make the others fail.
- [ ] No test expects less than before.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
