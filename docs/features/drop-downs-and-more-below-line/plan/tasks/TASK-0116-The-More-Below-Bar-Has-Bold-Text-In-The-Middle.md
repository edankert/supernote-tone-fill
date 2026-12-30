---
type: "[[task]]"
id: TASK-0116
title: "The More below bar has bold text in the middle, under a thicker line"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, 10:13, said in the Comic Panels session about a drawing and passed on by it: \"this more below option is better than what we used so far can we update all plugins to use this new More below option?\""]
parent: "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The More below bar has bold text in the middle, under a thicker line

## What
The bar "▼ More below" shows at the foot of a list while a row is hidden under it. Its text now stands in the middle of the bar and is bold. The line above the bar is twice as thick as the lines between rows. The size of the text (20), the height of the bar (40) and the moments when it shows stay the same.

The rule for every plugin is in REF-0009 of supernote-plugins-common, "The rule: on a smaller screen a page may scroll".

## How
Only the styles in `src/ListWindow.tsx` change. The other plugins copy that file from here, so it is changed here first and its new hash goes into `__tests__/shared-files.test.ts`.

## Definition of Done
- [x] The text is in the middle and bold, and the line is twice as thick. A test on the real screen checks this and failed before the change.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Outcome
Every list of Tone Fill has the new bar, the help page too, because they all use `src/ListWindow.tsx`. It is in no build yet, so nobody has seen it on a tablet. The published 1.1.0 has the old bar.

## Evidence
- The test 'the "▼ More below" bar shows while part of a row is hidden' in `__tests__/screens.test.tsx` now checks the middle, the bold text and the line of 2. Before the change it failed, with a line of 1 and no `alignItems`.
- `src/ListWindow.tsx` has sha256 48e3ed9f31940f5288df4034b93307e9d29804c2bac6f3fa42b620699de444c2.
- 2026-12-30: `npm test` 23 suites, 1165 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
