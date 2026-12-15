---
type: "[[task]]"
id: TASK-0042
title: "Make sure GitHub CI runs npm test"
status: backlog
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
- [ ] `validate-docs.yml` was read: it sets up Node 20 and runs `npm ci` before `tools/scripts/run-tests.py --ci`, which runs [[TST-0001-Unit-Tests]] (`npm test`). This note says whether the repository declares a `ci.suite_command` and what CI will therefore run.
- [ ] The same steps pass on the Mac from a clean install: `npm ci && npm test`, then `python3 tools/scripts/run-tests.py --ci`.
- [ ] `.github/workflows/link-check.yml` was read, and this note says what it checks and whether a link in the README or the notes would fail it on the first push.
- [ ] After the first push ([[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]), `python3 tools/scripts/ci-status.py --wait` reports green on `main`. If it is red, the cause is fixed here.

## Steps
- [ ] Read both workflows and `tools/scripts/run-tests.py` (`--ci`).
- [ ] Run the local equivalent.
- [ ] Tick the last box after the push.
