---
type: "[[task]]"
id: TASK-0106
title: "Tapping back to a choice while it is still being worked out shows that choice's own area"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0010, round 1, 2026-12-28"]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tapping back to a choice while it is still being worked out shows that choice's own area

Tap one choice, then another, then the first again, all while the plugin is still working out the first. The answer for the first choice is then kept, but the screen does not take it as the current one, because the second was started later. The review of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] found this by reading the code (`bringUpToDateLater` in `src/plan.ts`). What the user would see of it is checked first, with a test.

## Definition of Done
- [ ] A test taps A, B and A again while A is being worked out, for the closed area and for the band, and says what is current afterwards.
- [ ] When an answer arrives for the settings on the screen, it is the current one, whatever was started in between. The test fails on the old code.
- [ ] The words in [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] and [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] allow for a choice already tried, which logs "kept" and no new "area native" line.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.
