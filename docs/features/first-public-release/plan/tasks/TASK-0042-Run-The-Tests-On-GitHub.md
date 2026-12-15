---
type: "[[task]]"
id: TASK-0042
title: "Make sure GitHub CI runs npm test"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "XS"
due: ""
depends: []
blocks: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Make sure GitHub CI runs npm test

On Perspective Guides' first push, CI failed because the runner had no Node and could not run `npm test`. Here `.github/workflows/validate-docs.yml` already sets up Node 20 and runs `npm ci` when `package-lock.json` exists, so the same failure should not happen. This task checks that before the push, and confirms it after.

## Definition of Done
- [x] `validate-docs.yml` was read: it sets up Node 20 and runs `npm ci` before `tools/scripts/run-tests.py --ci`, which runs [[TST-0001-Unit-Tests]] (`npm test`). This note says whether the repository declares a `ci.suite_command` and what CI will therefore run.
- [x] The same steps pass on the Mac from a clean install: `npm ci && npm test`, then `python3 tools/scripts/run-tests.py --ci`.
- [x] `.github/workflows/link-check.yml` was read, and this note says what it checks and whether a link in the README or the notes would fail it on the first push.
- [x] After the first push ([[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]), `python3 tools/scripts/ci-status.py --wait` reports green on `main`. If it is red, the cause is fixed here. The first run failed one test on Node 20; it was fixed here (see the notes below), and CI was green on 186eeba and on fbf323c.

## Steps
- [x] Read both workflows and `tools/scripts/run-tests.py` (`--ci`).
- [x] Run the local equivalent.
- [x] Tick the last box after the push.

## Outcome
Checked before the push, and the last box was ticked after it (2026-12-15): CI is green on `main`. No workflow was added or changed: the existing one already runs `npm test`.
- `validate-docs.yml` sets up Node 20 with the npm cache and runs `npm ci` when `package-lock.json` exists (it does), then runs `python3 tools/scripts/run-tests.py --ci`. `SNAPSHOT.yaml` declares no `ci.suite_command`, so CI runs every test note's `command:`. Only [[TST-0001-Unit-Tests]] has one, `npm test`; the acceptance notes have an empty command.
- Local equivalent: a copy of the repository without `node_modules`, `.git` and `build` was put in the session scratchpad, and `npm ci` then `npm test` ran there. The install worked (with a scratchpad npm cache, because the user's `~/.npm` cache reported a "File exists" error). The tests passed in the repository with `npx jest --runInBand` (540 of 540) and `CI=1 python3 tools/scripts/run-tests.py --ci` reported TST-0001 passing. In the copy, run with parallel workers, one timing test (`__tests__/tone.test.ts`, a 1000 ms limit on a 600 x 600 px band) failed once; it passes alone and in band. If it fails on the GitHub runner it is a fix for this task.
- `link-check.yml` runs only on a weekly schedule and by hand, never on a push. It checks external http(s) links in `docs/**/*.md`, `tools/**/*.md` and `*.md` with lychee, and fails on a dead one. So no link fails the first push. The README's new link, `https://github.com/edankert/supernote-tone-fill/releases`, works only once the repository is public.
- Left open: `ci-status.py --wait` after the first push ([[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]).

- 2026-12-15, the coordinator: the speed tests no longer fail on a busy machine. The five tests in `__tests__/tone.test.ts` that time real work with the wall clock (500 ms and 1000 ms limits) now read their limit through `speedLimit`, which doubles it, and doubles it again when `CI` is set, as on GitHub's runners. They still catch a slowdown of several times. `npx jest --runInBand __tests__/tone.test.ts`: 289 passed; tsc and eslint clean.

- 2026-12-15, the first CI run on GitHub (run 49664254898, commit 5bea8ef) failed one test: "Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew" (`__tests__/tone.test.ts` about line 3454). For the case upLeft / plain / dots, Node 20 gives the fingerprint `139:6fd30665` where Node 24 gives the recorded `139:292b8016`: the same 139 marks, with seven line widths differing in their last digit (the fingerprint hashed the width unrounded). Node 20 on the Mac gives the same result as CI, so the cause is the Node version's maths, not the code. CI uses Node 20 from the project-os workflow; this Mac has Node 24. Side ↖ and Side Both no longer exist, so their marks cannot be worked out in the test; the fix is in the next paragraph.

- 2026-12-15, the coordinator: the failing test now compares fingerprints kept at 2 decimals instead of live Side marks. `fingerprint` takes an optional number of decimals; the test passes 2, which rounds the coordinates and also the line width (the width, hashed unrounded, was the part that differed between Node 20 and Node 24 in the last digits). All 42 values in `SIDE_MARKS` were re-recorded and are the same on Node 20 and Node 24. `npx jest --runInBand`: 540 passed on Node 24; the one test passes on Node 20 and Node 24; tsc and eslint clean.
